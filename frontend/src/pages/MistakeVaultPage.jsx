import { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

import FileExplorer from "../components/FileExplorer";
import MistakeWorkstation from "../components/MistakeWorkstation"; // ✅ 引入新组件
import AIAssistant from "../components/AIAssistant";
import { buildMistakeTree } from "../utils/mistakeTree";

const Icons = {
  ArrowLeft: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M11.03 3.97a.75.75 0 010 1.06l-6.22 6.22H21a.75.75 0 010 1.5H4.81l6.22 6.22a.75.75 0 11-1.06 1.06l-7.5-7.5a.75.75 0 010-1.06l7.5-7.5a.75.75 0 011.06 0z" clipRule="evenodd" /></svg>,
};

const MistakeVaultPage = () => {
  const navigate = useNavigate();
  const location = useLocation(); // 获取当前 URL 参数 (方便从 Dashboard 跳转)
  
  const [treeData, setTreeData] = useState({ root: {}, subjectMap: {} });
  const [currentFolderId, setCurrentFolderId] = useState("root");
  const [activeMistake, setActiveMistake] = useState(null);
  const [linkedNote, setLinkedNote] = useState(null);
  
  // ✅ 新增：用于存储重做题目的反馈状态 (模仿 QuizPage 的结构)
  const [retryFeedback, setRetryFeedback] = useState(null);
  // ✅ 新增：用于存储笔记保存的反馈消息
  const [saveFeedback, setSaveFeedback] = useState(null);
  
  // ✅ 恢复：笔记内容状态 (用于编辑)
  const [noteContent, setNoteContent] = useState("");
  
  const [aiOpen, setAiOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // ✅ 修改 1：提取 fetchMistakes 函数，方便重做题目后刷新熟练度 
  const fetchMistakes = async () => {
      try {
          const res = await axios.get("http://localhost:8000/api/mistakes");
          const tree = buildMistakeTree(res.data);
          setTreeData(tree);
          setLoading(false);
      } catch (e) { console.error(e); setLoading(false); }
  };

  // 初始化
  useEffect(() => {
    fetchMistakes();
  }, [location.search]); // (移除了 location.search 依赖，因为它在 loadNode 处理)

  // ✅ 修改 2：修复 id 类型报错，并完善加载逻辑 
  const loadNode = async (rawId) => {
      // 强制转为 String，修复 "id.replace is not a function" 报错 
      const id = String(rawId);

      if (id === 'root') { setCurrentFolderId('root'); setActiveMistake(null); return; }
      
      // 处理文件夹点击 
      if (treeData.subjectMap[id.replace('folder_', '')]) {
          setCurrentFolderId(id);
          setActiveMistake(null);
          return;
      }

      // 点击文件：查找对应错题 
      let foundFile = null;
      Object.values(treeData.subjectMap).forEach(folder => {
          // 强制转为 String 比较，防止类型不匹配 
          const file = folder.children.find(f => String(f.id) === id);
          if (file) foundFile = file;
      });

      if (foundFile) {
          const mistakeData = foundFile.data;
          setActiveMistake(mistakeData);
          setLinkedNote(null);
          setNoteContent(""); // 切换时先清空 
          setRetryFeedback(null); // ✅ 切换题目时，重置做题反馈状态 

          // 如果有关联笔记ID，去后端拉取真实笔记内容 
          if (mistakeData.linked_note_id) {
              try {
                  const noteRes = await axios.get(`http://localhost:8000/api/notes/view?id=${mistakeData.linked_note_id}`);
                  if (noteRes.data.info) {
                      setLinkedNote(noteRes.data.info);
                      setNoteContent(noteRes.data.info.content || "");
                  }
              } catch (e) { console.error("Linked note fetch failed", e); }
          }
      }
  };

  // 处理跳转到笔记页面
  const handleGoToNote = (noteId) => {
      // 跳转到 NotesPage，并带上 ID 参数，让它自动打开对应笔记
      navigate(`/notes?id=${noteId}`);
  };

  const currentItems = useMemo(() => {
      if (loading) return [];
      if (currentFolderId === 'root') return treeData.root.children || [];
      const subjectName = currentFolderId.replace('folder_', '');
      return treeData.subjectMap[subjectName]?.children || [];
  }, [currentFolderId, treeData, loading]);

  // ✅ 新增：处理错题重做提交 
  const handleRetrySubmit = async (selectedKey) => {
      if (!activeMistake) return;
      
      // 如果已经做过了（有反馈了），就不再重复提交，防止刷分 
      if (retryFeedback) return;
      
      try {
          const res = await axios.post("http://localhost:8000/api/mistakes/review", {
              mistake_id: activeMistake.id,
              step_id: activeMistake.step_id || "s_01", // ✅ 从错题数据获取 step_id，如果不存在则使用默认值
              selected_key: selectedKey
          });
          
          // ✅ 核心修改：不再 alert，而是设置反馈状态，让 UI 自己变化 
          setRetryFeedback({ 
              correct: res.data.is_correct, 
              selectedKey: selectedKey, 
              message: res.data.is_correct ? "🎉 Correct! Mastery +20" : "❌ Incorrect. Try to review the note." 
          });
          
          if (res.data.success) {
              // 刷新列表以更新左侧列表可能显示的熟练度状态 
              fetchMistakes();
          }
      } catch (e) { console.error(e); }
  };

  // ✅ 新增：保存笔记并建立关联 
  const handleSaveNote = async () => {
      if (!activeMistake) return;
      try {
          const res = await axios.post("http://localhost:8000/api/mistakes/link_note", {
              mistake_id: activeMistake.id,
              note_id: linkedNote?.id, // 如果是新建则为 null 
              name: linkedNote?.name || `Review: ${activeMistake.stem_snapshot ? activeMistake.stem_snapshot.substring(0, 15) : "Mistake"}...`,
              content: noteContent
          });

          if (res.data.success) {
              // ✅ 核心修改：设置反馈状态，触发 UI 提示
              setSaveFeedback("✅ Note Saved & Linked Successfully!");
              
              // 如果是新建的笔记，更新本地状态 
              if (!linkedNote) {
                  setLinkedNote({ id: res.data.note_id, name: "New Review Note", content: noteContent });
              }

              // ✅ 2秒后自动清除状态，触发滑出动画 
              setTimeout(() => {
                  setSaveFeedback(null);
              }, 2000);
          }
      } catch (e) { console.error(e); }
  };

  return (
    <div className="fixed inset-0 bg-transparent text-slate-800 dark:text-slate-100 font-sans overflow-hidden flex flex-col">
      
      {/* Header */}
      <div className="h-16 absolute top-6 left-0 w-full flex items-center justify-between px-8 z-50 pointer-events-none">
        <div className="flex items-center gap-4 pointer-events-auto">
            <button onClick={() => navigate('/')} className="flex items-center gap-2 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 shadow-sm font-bold text-sm hover:scale-105 transition-transform text-slate-600 dark:text-slate-300">
                <Icons.ArrowLeft className="w-4 h-4" /> <span>Dashboard</span>
            </button>
            <div className="px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 backdrop-blur-md text-red-500 font-bold text-xs flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                Mistake Vault
            </div>
        </div>
        
        {/* AI Toggle */}
        <button onClick={() => setAiOpen(!aiOpen)} className="pointer-events-auto px-4 py-2 rounded-full bg-white/80 dark:bg-slate-800/80 border border-white/20 backdrop-blur-md shadow-sm text-xs font-bold flex items-center gap-2 hover:bg-white dark:hover:bg-slate-700 transition">
            <span>AI Coach</span>
        </button>
      </div>

      {/* Main Layout */}
      <div className="flex-1 flex pt-24 pb-6 px-6 gap-6 overflow-hidden items-start">
        
        {/* 左侧：列表 */}
        <div className="shrink-0 h-full">
            <FileExplorer 
                viewData={{ 
                    info: { 
                        id: currentFolderId, 
                        name: currentFolderId === 'root' ? 'All Mistakes' : currentFolderId.replace('folder_', ''),
                        type: 'folder', 
                        parent_id: currentFolderId === 'root' ? null : 'root'
                    }, 
                    items: currentItems, 
                    breadcrumbs: [] 
                }}
                currentId={activeMistake?.id}
                sortedItems={currentItems}
                onLoadNode={loadNode}
                onCreateItem={() => {}}
                onContextMenu={(e) => e.preventDefault()}
            />
        </div>

        {/* 右侧：一体化工作站 */}
        {/* ✅ 核心修改：使用 flex justify-center 和 w-full 来配合内部的百分比宽度 */}
        <div className="flex-1 h-full overflow-hidden flex justify-center relative">
            
            {activeMistake ? (
                <MistakeWorkstation 
                    mistake={activeMistake}
                    linkedNote={linkedNote}
                    
                    // ✅ 传递编辑相关的 props
                    noteContent={noteContent}
                    setNoteContent={setNoteContent}
                    
                    onSave={handleSaveNote}     
                    onRetry={handleRetrySubmit} 
                    feedback={retryFeedback}    
                    saveFeedback={saveFeedback} // ✅ 传递笔记保存反馈
                    onGoToNote={handleGoToNote}
                    
                    aiOpen={aiOpen}
                />
            ) : (
                <div className="flex flex-col items-center justify-center opacity-30 h-full">
                    <div className="text-6xl mb-4">📂</div>
                    <p className="font-bold text-lg">Select a mistake to start review</p>
                </div>
            )}

            {/* AI 侧栏 (绝对定位或 Flex 挤压取决于你喜好，这里我们用 Flex 挤压更顺滑) */}
            {/* 注意：MistakeWorkstation 内部已经处理了宽度变化，这里的 AI 栏只需要放在旁边即可 */}
        </div>
        
        {/* AI 放在最右侧，与工作站并列 */}
        <AIAssistant isOpen={aiOpen} />

      </div>
    </div>
  );
};

export default MistakeVaultPage;