#(注释) backend/crud.py 
#(注释) 数据库操作封装 + 初始化种子数据注入 

from sqlalchemy.orm import Session 
import models
import datetime
from data_store import MOCK_QUESTIONS_DATA, MOCK_FILES_DATA, MOCK_MISTAKES_DATA, MOCK_USER_PROFILE

# --- 初始化逻辑 --- 
def init_db(db: Session): 
    """如果数据库为空，注入 Mock 数据作为种子""" 
    
    # 1. 检查有没有题目，没有就灌入 
    if db.query(models.Question).count() == 0: 
        for q in MOCK_QUESTIONS_DATA: 
            db_q = models.Question( 
                id=q['meta']['id'], 
                subject=q['base_info']['subject'], 
                type=q['base_info']['type'], 
                difficulty=q['base_info']['difficulty'], 
                macro_tags=q['base_info']['macro_tags'], 
                content=q['content'], 
                steps=q['steps'], 
                summary=q.get('summary') 
            ) 
            db.add(db_q) 
    
    # 2. 检查文件系统 
    if db.query(models.FileItem).count() == 0: 
        for f in MOCK_FILES_DATA: 
            db_f = models.FileItem(**f) 
            db.add(db_f) 
            
    # 3. 检查用户画像 
    if not db.query(models.UserProfile).filter_by(user_id="u_alex").first(): 
        db_u = models.UserProfile(**MOCK_USER_PROFILE) 
        db.add(db_u) 

    # 4. 检查错题 (基于 Mock 数据构建关联) 
    if db.query(models.Mistake).count() == 0: 
        for m in MOCK_MISTAKES_DATA: 
            # 这是一个复杂的关联对象，我们简化处理直接插入 
            db_m = models.Mistake( 
                user_id="u_alex", 
                question_id=m['question_id'], 
                wrong_step_index=m['wrong_step_index'], 
                user_choice=m['user_choice'], 
                linked_note_id=m.get('linked_note_id'), 
                error_count=2, 
                mastery=m['mastery'], 
                last_error_time=m['last_error_time'], 
                history=m.get('history', []) 
            ) 
            db.add(db_m) 

    db.commit() 

# --- 业务逻辑 --- 

def get_files(db: Session): 
    return db.query(models.FileItem).all() 

def create_file(db: Session, file: dict): 
    # 生成简易 ID 
    new_id = f"{file['type']}_{int(datetime.datetime.now().timestamp())}" 
    db_file = models.FileItem(id=new_id, **file) 
    db.add(db_file) 
    db.commit() 
    return db_file 

def update_file(db: Session, file_id: str, content: str = None, name: str = None, parent_id: str = None): 
    item = db.query(models.FileItem).filter(models.FileItem.id == file_id).first() 
    if item: 
        if content is not None: item.content = content 
        if name is not None: item.name = name 
        # ✅ 新增：支持移动文件（修改父节点） 
        if parent_id is not None: item.parent_id = parent_id 
        db.commit() 
    return item 

def get_mistakes(db: Session): 
    # 这里需要做一点数据拼装，把 Question 的详细信息拼回去给前端 
    mistakes = db.query(models.Mistake).all() 
    result = [] 
    for m in mistakes: 
        q = m.question # 关联查询 
        if not q: continue 
        
        # 找到具体的步骤 
        step = q.steps[m.wrong_step_index] 
        correct_opt = next((o for o in step['options'] if o['is_correct']), None) 
        
        # 拼装成前端 MistakeCard 需要的格式 
        result.append({ 
            "id": m.id, 
            "question_id": q.id, 
            "subject": q.subject, 
            "type": q.type, 
            "stem_snapshot": q.content['stem'], 
            "wrong_step_index": m.wrong_step_index, 
            "wrong_step_stem": step['stem'], 
            "user_choice": m.user_choice, 
            "correct_choice": correct_opt['key'] if correct_opt else "?", 
            "options_snapshot": step['options'], 
            "diagnosis_tags": [tag for tag in q.macro_tags.get('competency', [])], # 简化处理，实际应取 diagnosis 
            "mastery": m.mastery, 
            "last_error_time": m.last_error_time, 
            "linked_note_id": m.linked_note_id, 
            "history": m.history 
        }) 
    return result

# --- 新增：文件操作辅助函数 ---

def get_file_by_id(db: Session, file_id: str):
    """根据 ID 获取单个文件/文件夹"""
    return db.query(models.FileItem).filter(models.FileItem.id == file_id).first()

def delete_file(db: Session, file_id: str):
    """删除文件或文件夹"""
    item = db.query(models.FileItem).filter(models.FileItem.id == file_id).first()
    if item:
        db.delete(item)
        db.commit()
        return True
    return False

def link_note_to_mistake(db: Session, mistake_id: int, note_id: str):
    """将笔记关联到错题"""
    mistake = db.query(models.Mistake).filter(models.Mistake.id == mistake_id).first()
    if mistake:
        mistake.linked_note_id = note_id
        db.commit()
        return True
    return False