#(注释) backend/main.py
#(注释) 核心入口：集成 SQLite 数据库、算法引擎和所有 API 接口

from fastapi import FastAPI, Body, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified # 用于通知 SQLAlchemy JSON 字段已修改
from typing import List
import datetime

# 引入本地模块
import models, crud, schemas
import algorithm  # 确保导入了 algorithm
from database import SessionLocal, engine, get_db
from algorithm import Recommender, WeightCalculator

# 1. 数据库初始化：创建所有表结构
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# 配置 CORS，允许前端跨域访问
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 允许所有来源，彻底解决开发环境的跨域限制
    allow_credentials=True,
    allow_methods=["*"],  # 允许所有方法 (POST, GET, PUT, DELETE...)
    allow_headers=["*"],  # 允许所有请求头
)

# 2. 启动事件：注入 Mock 种子数据 (防止数据库为空)
@app.on_event("startup")
def on_startup():
    db = SessionLocal()
    crud.init_db(db) # 如果是第一次运行，这里会写入初始数据
    db.close()

# =======================
# 笔记系统接口 (Files)
# =======================

@app.get("/api/notes/view")
async def get_notes_view(id: str, db: Session = Depends(get_db)):
    """获取指定文件夹/文件的详情"""
    node = crud.get_file_by_id(db, id)
    if not node: # 根目录容错
        if id == "root": 
            return {
                "info": {"id": "root", "type": "folder", "name": "Library"}, 
                "items": db.query(models.FileItem).filter(models.FileItem.parent_id == "root").all(), 
                "breadcrumbs": []
            }
        raise HTTPException(status_code=404, detail="Node not found")
    
    items = []
    if node.type == 'folder':
        items = db.query(models.FileItem).filter(models.FileItem.parent_id == id).all()
        
    # ✅ 修复：构建面包屑导航 (手动处理 root 父级)
    breadcrumbs = [{"id": node.id, "name": node.name}]
    
    current = node
    # 简单的向上查找（只查一级，或者如果父级是 root 直接补全）
    if current.parent_id:
        if current.parent_id == "root":
            # 如果父级是 root，直接插入 Library，不查库
            breadcrumbs.insert(0, {"id": "root", "name": "Library"})
        else:
            # 查库获取父级
            parent = crud.get_file_by_id(db, current.parent_id)
            if parent:
                breadcrumbs.insert(0, {"id": parent.id, "name": parent.name})
                # 如果爷爷是 root，再补一级
                if parent.parent_id == "root":
                    breadcrumbs.insert(0, {"id": "root", "name": "Library"})
            
    return {"info": node, "items": items, "breadcrumbs": breadcrumbs}

@app.post("/api/notes/create")
async def create_note(data: dict = Body(...), db: Session = Depends(get_db)):
    """创建新文件或文件夹"""
    return {"success": True, "item": crud.create_file(db, data)}

@app.post("/api/notes/save")
async def save_note(data: dict = Body(...), db: Session = Depends(get_db)):
    """保存笔记内容"""
    # ✅ 传递 parent_id 参数，支持重命名、移动和保存内容
    crud.update_file(
        db,
        data['id'],
        content=data.get('content'),
        name=data.get('name'),
        parent_id=data.get('parent_id')  # 新增
    )
    return {"success": True}

@app.post("/api/notes/delete")
async def delete_note(data: dict = Body(...), db: Session = Depends(get_db)):
    """删除文件"""
    return {"success": crud.delete_file(db, data['id'])}

# =======================
# 🐞 错题本接口 (Mistakes)
# =======================

@app.get("/api/mistakes")
async def get_mistakes_api(db: Session = Depends(get_db)):
    """获取错题列表（已拼装好题目快照和诊断信息）"""
    return crud.get_mistakes(db)

# =======================
# 🧠 智能刷题接口 (Quiz)
# =======================

@app.get("/api/quiz/recommend", response_model=List[schemas.FullQuestion])
async def get_quiz_recommendation(db: Session = Depends(get_db)):
    """
    核心算法：基于用户画像权重，推荐 Top 5 最需要复习的题目
    """
    # 1. 获取用户画像
    user_profile_obj = db.query(models.UserProfile).filter_by(user_id="u_alex").first()
    if not user_profile_obj:
        # 容错：如果没有用户，创建一个默认的
        user_profile = {"tag_weights": {}, "level": 1}
    else:
        user_profile = {"tag_weights": user_profile_obj.tag_weights, "level": user_profile_obj.level}
    
    # 2. 获取题库
    questions_db = db.query(models.Question).all()
    
    # 3. 转换为算法引擎需要的对象格式
    questions_objs = []
    for q in questions_db:
        # 使用 Pydantic 模型验证和转换数据
        questions_objs.append(schemas.FullQuestion(
            meta={"id": q.id},
            base_info=schemas.QuestionBase(
                subject=q.subject, 
                type=q.type, 
                difficulty=q.difficulty, 
                macro_tags=q.macro_tags
            ),
            content=schemas.QuestionContent(**q.content),
            steps=[schemas.Step(**s) for s in q.steps],
            summary=q.summary
        ))

    # 4. 运行推荐算法
    engine = Recommender(user_profile, questions_objs)
    recommendations = engine.get_recommendations(limit=5)
    
    return recommendations

@app.post("/api/quiz/submit")
async def submit_quiz_answer(data: schemas.AnswerSubmit, db: Session = Depends(get_db)):
    """
    提交答案处理：
    1. 判断对错
    2. 实时更新用户权重 (Knowledge Tracing)
    3. 如果做错，自动存入错题本
    """
    # 1. 查找题目
    q = db.query(models.Question).filter(models.Question.id == data.question_id).first()
    if not q: return {"error": "Question not found"}
    
    # 2. 查找对应的步骤和选项
    # 注意：q.steps 是 JSON 列表，需要遍历查找
    step = next((s for s in q.steps if s['step_id'] == data.step_id), None)
    if not step: return {"error": "Step not found"}
    
    selected_opt = next((o for o in step['options'] if o['key'] == data.selected_key), None)
    if not selected_opt: return {"error": "Option not found"}
    
    # 3. 获取并更新用户权重
    user = db.query(models.UserProfile).filter_by(user_id=data.user_id).first()
    # 必须拷贝一份字典，否则 SQLAlchemy 无法检测 JSON 内部变化
    current_weights = dict(user.tag_weights) 
    
    updates = {}
    is_correct = selected_opt['is_correct']

    if is_correct:
        # A. 做对了：奖励（降低权重）
        for tag in selected_opt.get('gain_micro_tags', []):
            curr = current_weights.get(tag, 20.0) # 默认 20 分
            new_w = WeightCalculator.update_weight(curr, True, is_hesitant=data.is_hesitant)
            current_weights[tag] = new_w
            updates[tag] = new_w
    else:
        # B. 做错了：惩罚（增加权重）并入库
        
        # --- 错题入库逻辑 ---
        # 检查这道题的这个步骤是否已经在错题本里
        existing_mistake = db.query(models.Mistake).filter_by(
            user_id=data.user_id, 
            question_id=q.id, 
            wrong_step_index=step['step_index']-1
        ).first()

        if existing_mistake:
            # 如果已存在，增加错误次数，更新历史
            existing_mistake.error_count += 1
            existing_mistake.user_choice = data.selected_key
            existing_mistake.last_error_time = datetime.date.today().strftime("%Y-%m-%d")
            
            # 更新 history JSON
            hist = list(existing_mistake.history) if existing_mistake.history else []
            hist.append({"opt": data.selected_key, "date": "now"})
            existing_mistake.history = hist
            
            # 显式标记 JSON 变更
            flag_modified(existing_mistake, "history")
        else:
            # 如果是新错题，创建记录
            new_mistake = models.Mistake(
                user_id=data.user_id,
                question_id=q.id,
                wrong_step_index=step['step_index']-1,
                user_choice=data.selected_key,
                last_error_time=datetime.date.today().strftime("%Y-%m-%d"),
                history=[{"opt": data.selected_key, "count": 1}],
                mastery=0.0
            )
            db.add(new_mistake)

        # --- 权重更新逻辑 ---
        diag = selected_opt.get('diagnosis')
        if diag:
            # 1. 知识盲区 (Knowledge Gap)
            for tag in diag.get('knowledge_gap', []):
                curr = current_weights.get(tag, 0.0)
                new_w = WeightCalculator.update_weight(curr, False, tag_type='knowledge')
                current_weights[tag] = new_w
                updates[tag] = new_w
            
            # 2. 思维缺陷 (Cognitive Flaw)
            c_tag = diag.get('cognitive_flaw')
            if c_tag:
                curr = current_weights.get(c_tag, 0.0)
                new_w = WeightCalculator.update_weight(curr, False, tag_type='cognitive')
                current_weights[c_tag] = new_w
                updates[c_tag] = new_w
            
    # 保存权重更新
    user.tag_weights = current_weights
    flag_modified(user, "tag_weights") # 关键：通知 SQLAlchemy JSON 已变
    
    db.commit()
    
    return {
        "status": "success", 
        "correct": is_correct,
        "weight_updates": updates # 返回给前端（仅用于调试或展示）
    }

# =======================
# 错题本专用接口 (Mistake Operations)
# =======================

@app.post("/api/mistakes/review")
async def review_mistake(data: dict = Body(...), db: Session = Depends(get_db)):
    """
    在错题本中重做题目：
    1. 验证答案
    2. 更新熟练度 (Mastery)
    3. 如果熟练度满，可选择归档
    """
    mistake = db.query(models.Mistake).filter(models.Mistake.id == data['mistake_id']).first()
    if not mistake: return {"success": False}
    
    # 获取题目正确答案
    q = db.query(models.Question).filter(models.Question.id == mistake.question_id).first()
    step = next((s for s in q.steps if s['step_id'] == data.get('step_id') or s['step_index'] == mistake.wrong_step_index + 1), q.steps[0])
    
    correct_opt = next((o for o in step['options'] if o['is_correct']), None)
    is_correct = (data.get('selected_key') == correct_opt['key'])
    
    # 使用算法模块更新熟练度
    mistake.mastery = algorithm.WeightCalculator.update_weight(
        mistake.mastery, 
        is_correct, 
        is_hesitant=data.get('is_hesitant', False)
    )
    
    db.commit()
    return {"success": True, "is_correct": is_correct}

@app.post("/api/mistakes/link_note")
async def link_note_to_mistake(data: dict = Body(...), db: Session = Depends(get_db)):
    """核心功能：在错题本右侧写笔记，保存时自动关联"""
    note_id = data.get("note_id")
    if not note_id: # 如果没有ID，先创建新笔记
        new_note = crud.create_file(db, {
            "parent_id": "root", 
            "name": data.get("name"), 
            "type": "file", 
            "content": data.get("content")
        })
        note_id = new_note.id
    else: # 有ID，更新内容
        crud.update_file(db, note_id, content=data.get("content"))
    
    crud.link_note_to_mistake(db, data.get("mistake_id"), note_id)
    return {"success": True, "note_id": note_id}

# =======================
# �📊 Dashboard 接口
# =======================

@app.get("/api/dashboard")
async def get_dashboard_stats(db: Session = Depends(get_db)):
    """获取首页统计数据"""
    mistakes_count = db.query(models.Mistake).count()
    notes_count = db.query(models.FileItem).filter(models.FileItem.type == 'file').count()
    
    # 简单计算一个进度
    return {
        "username": "Alex",
        "daily_progress": 65, # 暂时 Mock
        "mistakes_count": mistakes_count,
        "notes_count": notes_count
    }

@app.get("/api/leaderboard")
async def get_leaderboard():
    """排行榜数据 (Mock)"""
    return [
        {"rank": 1, "name": "Sarah", "duration": "4h 20m", "avatar": "Sarah"},
        {"rank": 2, "name": "Mike", "duration": "3h 50m", "avatar": "Mike"},
        {"rank": 3, "name": "Alex", "duration": "2h 10m", "avatar": "Felix"}
    ]

# ======================= 
# 🃏 智能引用卡片接口 (Smart Links) 
# ======================= 

@app.get("/api/card/preview") 
async def get_card_preview(type: str, id: str, db: Session = Depends(get_db)): 
    """ 
    统一预览接口：根据类型 (note/question) 和 ID 返回卡片摘要 
    """ 
    if type == 'note': 
        # 1. 查找笔记 
        note = crud.get_file_by_id(db, id) 
        if not note: 
            return {"found": False, "title": "Note Not Found", "body": "此笔记可能已被删除"} 
        
        # 提取摘要（前100字） 
        summary = note.content[:150] + "..." if note.content else "No content..." 
        return { 
            "found": True, 
            "type": "note", 
            "id": note.id, 
            "title": note.name, 
            "body": summary, 
            "tags": ["Note", note.type] 
        } 

    elif type == 'question': 
        # 2. 查找题目 (这里逻辑稍微复杂，因为ID可能是 gk_ 开头或直接 ID) 
        real_id = id.replace("gk_", "") 
        
        # 尝试在题目表中查找 
        question = db.query(models.Question).filter(models.Question.id == real_id).first() 
        
        if not question: 
            return {"found": False, "title": "Question Not Found", "body": "题目数据丢失"} 
            
        # 提取题干纯文本 (简单去除 markdown 符号用于展示) 
        stem_preview = question.content.get('stem', 'No stem') 
        
        # 提取标签 
        tags = [question.subject] 
        # 提取 macro_tags 中的值 
        if question.macro_tags: 
            for k, v in question.macro_tags.items(): 
                if isinstance(v, list): tags.extend(v) 
                else: tags.append(str(v)) 
        
        return { 
            "found": True, 
            "type": "question", 
            "id": question.id, 
            "title": f"Question {question.id}", # 题目通常没有标题，用ID代替 
            "body": stem_preview, 
            "tags": tags[:4] # 只展示前4个标签 
        } 

    return {"found": False, "error": "Unknown type"}