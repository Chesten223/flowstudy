#(注释) backend/schemas.py 
#(注释) 定义全息题库和用户画像的数据模型 
 
from pydantic import BaseModel 
from typing import List, Dict, Optional, Union, Any 
 
# --- 1. 题目数据结构 (Static Content) --- 
 
class Diagnosis(BaseModel): 
    knowledge_gap: List[str] = [] 
    cognitive_flaw: Optional[str] = None 
    severity: str = "medium" # low, medium, high 
 
class Option(BaseModel): 
    key: str # A, B, C, D 
    content: str 
    is_correct: bool 
    gain_micro_tags: List[str] = [] # 选对加分的Tag 
    diagnosis: Optional[Diagnosis] = None # 选错的诊断 
 
class Step(BaseModel): 
    step_index: int 
    step_id: str 
    interaction_type: str = "single_choice" 
    stem: str 
    analysis: Optional[str] = None 
    options: List[Option] 
 
class QuestionBase(BaseModel):
    subject: str
    type: str # single, composite
    difficulty: int
    macro_tags: Dict[str, Any] = {} # scenario_model, competency... 
 
class QuestionContent(BaseModel): 
    stem: str 
    media: Dict[str, Optional[str]] = {} 
 
class FullQuestion(BaseModel): 
    meta: Dict[str, Any] 
    base_info: QuestionBase 
    content: QuestionContent 
    steps: List[Step] # 核心：不管是单题还是大题，都统一放在 steps 列表里 
    summary: Optional[Dict[str, Any]] = None 
 
# --- 2. 交互数据结构 (Dynamic Interaction) --- 
 
class AnswerSubmit(BaseModel): 
    user_id: str 
    question_id: str 
    step_id: str # 具体是哪一步 
    selected_key: str # 用户选了哪个选项 
    duration_ms: int 
    is_hesitant: bool = False # 是否犹豫（前端判断传过来） 
 
class MasteryUpdate(BaseModel): 
    user_id: str 
    tag_updates: Dict[str, float] # { "牛顿定律": 85.5 }