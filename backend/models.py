#(注释) backend/models.py 
#(注释) 定义 SQL 表结构。包含题库、用户画像、错题本、笔记文件。 

from sqlalchemy import Column, Integer, String, Boolean, Float, DateTime, ForeignKey, JSON, Text 
from sqlalchemy.orm import relationship 
from database import Base 
import datetime 

# --- 1. 题库表 (Questions) --- 
class Question(Base): 
    __tablename__ = "questions" 

    id = Column(String, primary_key=True, index=True) # q_001 
    subject = Column(String, index=True) # Physics 
    type = Column(String) # single, composite 
    difficulty = Column(Integer) 
    
    # 核心：利用 JSON 字段存储复杂的结构（题干、选项、步骤、宏观标签） 
    # 这样既有 SQL 的查询能力，又有 NoSQL 的灵活性 
    macro_tags = Column(JSON) 
    content = Column(JSON) # {stem: "...", media: {...}} 
    steps = Column(JSON)   # [{step_id: 1, options: [...]}, ...] 
    summary = Column(JSON) # 总结解析 

# --- 2. 笔记/文件系统表 (FileSystem) --- 
class FileItem(Base): 
    __tablename__ = "files" 

    id = Column(String, primary_key=True, index=True) 
    type = Column(String) # folder / file 
    name = Column(String) 
    parent_id = Column(String, ForeignKey("files.id"), nullable=True) 
    content = Column(Text, nullable=True) # Markdown 内容 
    date = Column(String, default=lambda: datetime.date.today().strftime("%Y-%m-%d")) 

    # 自关联，用于构建文件夹树 
    children = relationship("FileItem", backref="parent", remote_side=[id]) 

# --- 3. 错题本表 (MistakeBook) --- 
class Mistake(Base): 
    __tablename__ = "mistakes" 

    id = Column(Integer, primary_key=True, index=True) # 自增 ID 
    user_id = Column(String, index=True) # u_alex 
    question_id = Column(String, ForeignKey("questions.id")) 
    
    # 错误快照 
    wrong_step_index = Column(Integer) 
    user_choice = Column(String) # 选了 B 
    
    # 关联笔记 (双向链接) 
    linked_note_id = Column(String, ForeignKey("files.id"), nullable=True) 
    
    # 统计数据 
    error_count = Column(Integer, default=1) 
    mastery = Column(Float, default=0.0) # 0-100 
    last_error_time = Column(String) # YYYY-MM-DD 
    
    # 历史记录 (JSON): [{opt: 'B', count: 2}] 
    history = Column(JSON, default=list) 

    # 关联查询 
    question = relationship("Question") 
    linked_note = relationship("FileItem") 

# --- 4. 用户画像表 (UserProfile) --- 
class UserProfile(Base): 
    __tablename__ = "user_profiles" 

    user_id = Column(String, primary_key=True) 
    level = Column(Integer, default=1) 
    
    # 核心算法权重：{ "牛顿定律": 85.0, "粗心": 90.0 } 
    tag_weights = Column(JSON, default=dict)