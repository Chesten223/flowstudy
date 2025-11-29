from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Union, Dict
import random
import time
from datetime import datetime

app = FastAPI()

# --- 跨域配置 ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 数据模型 ---
class FileItem(BaseModel):
    id: str
    parent_id: str  # 关键：指向父文件夹 ID，'root' 代表根目录
    name: str
    type: str       # 'folder' 或 'file'
    content: str = ""
    date: str
    tags: List[str] = []

class Breadcrumb(BaseModel):
    id: str
    name: str

class FolderView(BaseModel):
    info: FileItem
    items: List[FileItem]
    breadcrumbs: List[Breadcrumb]

# --- 模拟数据库 (内存版) ---
# 预制一些数据，让你打开就能看到层级结构
DB_FILES = [
    # 根目录下的文件夹
    {"id": "folder_1", "parent_id": "root", "name": "🪐 物理复习", "type": "folder", "date": "2025-11-20", "content": ""},
    {"id": "folder_2", "parent_id": "root", "name": "🇬🇧 英语错题", "type": "folder", "date": "2025-11-21", "content": ""},
    
    # 根目录下的文件
    {"id": "note_1", "parent_id": "root", "name": "README.md", "type": "file", "date": "2025-11-22", "content": "# 欢迎使用 FlowStudy Pro\n\n这是一个支持 **Markdown** 和数学公式的笔记系统。\n\n## 特性\n* 文件夹嵌套\n* 双栏编辑\n* 实时预览\n\n你可以尝试点击左侧的文件进行浏览。"},
    
    # "物理复习" 文件夹里的内容
    {"id": "note_2", "parent_id": "folder_1", "name": "牛顿第二定律", "type": "file", "date": "2025-11-22", "content": "# 牛顿第二定律\n\n公式如下：\n\n$$ F = ma $$\n\n其中 F 是合力，m 是质量，a 是加速度。"},
    {"id": "subfolder_1", "parent_id": "folder_1", "name": "力学专项", "type": "folder", "date": "2025-11-22", "content": ""},

    # "力学专项" 里的文件
    {"id": "note_3", "parent_id": "subfolder_1", "name": "受力分析技巧", "type": "file", "date": "2025-11-22", "content": "受力分析是解决力学问题的关键..."},
]

# 辅助函数：生成面包屑
def get_breadcrumbs(target_id: str) -> List[Breadcrumb]:
    crumbs = []
    current_id = target_id
    
    # 如果请求的是根目录
    if current_id == 'root':
        return [{"id": "root", "name": "Library"}]

    # 向上递归查找父级
    while current_id != 'root':
        item = next((f for f in DB_FILES if f['id'] == current_id), None)
        if not item:
            break
        crumbs.insert(0, {"id": item['id'], "name": item['name']})
        current_id = item['parent_id']
    
    crumbs.insert(0, {"id": "root", "name": "Library"})
    return crumbs

# --- API 接口 ---

@app.get("/api/notes/view", response_model=FolderView)
async def view_node(id: str = "root"):
    """核心接口：获取某个节点（文件夹或文件）的详情、子内容和面包屑"""
    
    # 1. 获取当前节点信息
    if id == "root":
        current_info = {"id": "root", "parent_id": "", "name": "Library", "type": "folder", "date": "", "content": ""}
    else:
        current_info = next((f for f in DB_FILES if f['id'] == id), None)
        if not current_info:
            raise HTTPException(status_code=404, detail="Item not found")

    # 2. 如果是文件夹，获取子项目
    items = []
    if current_info['type'] == 'folder' or id == 'root':
        items = [f for f in DB_FILES if f['parent_id'] == id]
        # 简单排序：文件夹在前，文件在后
        items.sort(key=lambda x: (x['type'] != 'folder', x['name']))

    # 3. 生成面包屑
    breadcrumbs = get_breadcrumbs(id)

    return {
        "info": current_info,
        "items": items,
        "breadcrumbs": breadcrumbs
    }

@app.post("/api/notes/save")
async def save_note(data: dict = Body(...)):
    """保存笔记内容"""
    note_id = data.get("id")
    content = data.get("content")
    name = data.get("name")  # 新增
    
    item = next((f for f in DB_FILES if f['id'] == note_id), None)
    if item and item['type'] == 'file':
        item['content'] = content
        if name:
             item['name'] = name # 新增
        item['date'] = datetime.now().strftime("%Y-%m-%d")
        return {"success": True}
    return {"success": False, "msg": "Not found"}

@app.post("/api/notes/create")
async def create_item(data: dict = Body(...)):
    """新建文件或文件夹"""
    new_id = str(int(time.time())) # 简单生成唯一ID
    new_item = {
        "id": new_id,
        "parent_id": data.get("parent", "root"),
        "name": data.get("name"),
        "type": data.get("type", "file"), # folder 或 file
        "content": "",
        "date": datetime.now().strftime("%Y-%m-%d"),
        "tags": []
    }
    DB_FILES.append(new_item)
    return {"success": True, "id": new_id}

@app.post("/api/notes/delete")
async def delete_item(data: dict = Body(...)):
    """删除项目（级联删除暂未实现，目前只删当前项）"""
    target_id = data.get("id")
    global DB_FILES
    # 过滤掉要删除的项
    DB_FILES = [f for f in DB_FILES if f['id'] != target_id]
    # TODO: 实际生产中需要递归删除子文件夹下的内容
    return {"success": True}

# --- 保持之前的其他接口不报错 (Mock) ---
# 为了防止 dashboard 报错，保留这些占位符
@app.get("/api/dashboard")
def dashboard(): return {"username":"Alex","daily_progress":0,"mistakes_count":0,"notes_count":len(DB_FILES)}
@app.get("/api/leaderboard")
def leaderboard(): return []
@app.get("/api/quiz")
def quiz(): return []
@app.get("/api/mistakes")
def mistakes(): return []