import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import FileExplorer from "../components/FileExplorer";
import NoteEditor from "../components/NoteEditor";
import AIAssistant from "../components/AIAssistant";

// --- SVG Icons ---
const Icons = {
  ArrowLeft: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M11.03 3.97a.75.75 0 010 1.06l-6.22 6.22H21a.75.75 0 010 1.5H4.81l6.22 6.22a.75.75 0 11-1.06 1.06l-7.5-7.5a.75.75 0 010-1.06l7.5-7.5a.75.75 0 011.06 0z" clipRule="evenodd" /></svg>,
  Robot: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M16.5 7.5h-9v9h9v-9z" /><path fillRule="evenodd" d="M8.25 2.25A.75.75 0 019 3v1.5h6V3a.75.75 0 011.5 0v1.5h.75c.966 0 1.75.784 1.75 1.75v11.25c0 .966-.784 1.75-1.75 1.75h-13.5c-.966 0-1.75-.784-1.75-1.75V6.25c0-.966.784-1.75 1.75-1.75h.75V3a.75.75 0 01.75-.75zM6 6.25v11.25a.25.25 0 00.25.25h11.5a.25.25 0 00.25-.25V6.25a.25.25 0 00-.25-.25H6.25a.25.25 0 00-.25.25z" clipRule="evenodd" /></svg>,
  // New Icons for Menu
  Info: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm8.751-1.034a.75.75 0 011.498 0v5.25a.75.75 0 01-1.498 0v-5.25zM12 6.75a.75.75 0 01.75.75v.008a.75.75 0 01-.75.75h-.008a.75.75 0 01-.75-.75V7.5a.75.75 0 01.75-.75z" clipRule="evenodd" /></svg>,
  SortAlpha: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M12 2.25a.75.75 0 01.75.75v15.19l2.47-2.47a.75.75 0 111.06 1.06l-3.75 3.75a.75.75 0 01-1.06 0l-3.75-3.75a.75.75 0 111.06-1.06l2.47 2.47V3a.75.75 0 01.75-.75z" clipRule="evenodd" /><path d="M3.56 6.72a.75.75 0 011.017-.162l4 2.75a.75.75 0 11-.854 1.238L4.5 8.313V18a.75.75 0 01-1.5 0V8.313l-.223.233a.75.75 0 11-1.054-1.092l1.837-1.734z" /></svg>,
  SortTime: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 000-1.5h-3.75V6z" clipRule="evenodd" /></svg>,
  Check: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.74a.75.75 0 011.04-.207z" clipRule="evenodd" /></svg>,
  ArrowUp: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M11.47 2.47a.75.75 0 011.06 0l7.5 7.5a.75.75 0 11-1.06 1.06l-6.22-6.22V21a.75.75 0 01-1.5 0V4.81l-6.22 6.22a.75.75 0 11-1.06-1.06l7.5-7.5z" clipRule="evenodd" /></svg>,
  ArrowDown: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M12 2.25a.75.75 0 01.75.75v16.19l6.22-6.22a.75.75 0 111.06 1.06l-7.5 7.5a.75.75 0 01-1.06 0l-7.5-7.5a.75.75 0 111.06-1.06l6.22 6.22V3a.75.75 0 01.75-.75z" clipRule="evenodd" /></svg>,
};

const NotesPage = () => {
  const navigate = useNavigate();
  const [currentId, setCurrentId] = useState("root");
  const [viewData, setViewData] = useState({ info: {id:'root', type:'folder', name:'Library'}, items: [], breadcrumbs: [] });
  const [content, setContent] = useState("");
  const [activeFile, setActiveFile] = useState(null);
  
  // UI States
  const [viewMode, setViewMode] = useState("split"); 
  const [aiOpen, setAiOpen] = useState(false);
  
  // Sorting State
  const [sortConfig, setSortConfig] = useState({ key: 'name', order: 'asc' }); // key: 'name' | 'date', order: 'asc' | 'desc'

  // Modals
  const [ctxMenu, setCtxMenu] = useState({ show: false, x: 0, y: 0, item: null });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false); // ✨ 新增信息弹窗
  const [newItemName, setNewItemName] = useState("");
  const [newItemType, setNewItemType] = useState("file");

  useEffect(() => { loadNode("root"); }, []);

  const loadNode = async (id) => {
    try {
      const res = await axios.get(`http://localhost:8000/api/notes/view?id=${id}`);
      const targetData = res.data;

      setCurrentId(id);

      if (targetData.info.type === 'folder') {
        // A. 如果点击的是文件夹
        setViewData(targetData);
        setActiveFile(null); // 清空当前编辑文件，显示空状态或文件夹信息
      } else {
        // B. 如果点击的是文件
        setActiveFile(targetData.info); // ✨ 关键：把文件信息存到这里
        setContent(targetData.info.content || "");
        
        // 只有当侧边栏显示的不是该文件的父级时，才去更新侧边栏
        if (viewData.info.id !== targetData.info.parent_id) {
           const parentRes = await axios.get(`http://localhost:8000/api/notes/view?id=${targetData.info.parent_id}`);
           setViewData(parentRes.data);
        }
      }
    } catch (error) { console.error(error); }
  };

  // --- 排序逻辑 ---
  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      order: prev.key === key && prev.order === 'asc' ? 'desc' : 'asc'
    }));
    setCtxMenu({ ...ctxMenu, show: false });
  };

  // 使用 useMemo 实时计算排序后的列表
  const sortedItems = useMemo(() => {
    const items = [...viewData.items];
    return items.sort((a, b) => {
      // 始终保持文件夹在上方
      if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
      
      let comparison = 0;
      if (sortConfig.key === 'name') {
        comparison = a.name.localeCompare(b.name, 'zh-CN');
      } else {
        comparison = new Date(a.date) - new Date(b.date);
      }
      return sortConfig.order === 'asc' ? comparison : -comparison;
    });
  }, [viewData.items, sortConfig]);

  const saveNote = async (newTitle, newContent) => {
    // 1. 安全检查：如果没打开文件或者是文件夹，直接返回
    if (!activeFile || activeFile.type !== 'file') return;
    
    // 2. 准备数据：优先使用传入的参数(来自子组件的最新值)，否则使用当前state
    const contentToSave = newContent !== undefined ? newContent : content;
    const titleToSave = newTitle !== undefined ? newTitle : activeFile.name;

    try {
        // 3. 发送请求给后端 (后端需要支持 name 字段更新)
        await axios.post("http://localhost:8000/api/notes/save", {
            id: currentId,
            content: contentToSave,
            name: titleToSave
        });
        
        // 4. 前端状态更新 (无需刷新页面)
        // 更新当前正在编辑的文件对象，防止它变回旧名字
        setActiveFile(prev => ({ ...prev, name: titleToSave, content: contentToSave }));
        
        // 更新左侧列表中的显示
        setViewData(prev => ({
            ...prev,
            items: prev.items.map(item =>
                item.id === currentId ? { ...item, name: titleToSave } : item
            )
        }));
        
        // 可选：给个轻微的反馈
        console.log("Saved successfully");
        
    } catch (e) {
        console.error(e);
        alert("Save failed");
    }
  };

  const createItem = async () => {
    if (!newItemName.trim()) return;
    const parentId = viewData.info.type === 'file' ? viewData.info.parent_id : viewData.info.id;
    await axios.post("http://localhost:8000/api/notes/create", { parent: parentId || 'root', name: newItemName, type: newItemType });
    setShowCreateModal(false);
    setNewItemName("");
    loadNode(parentId || 'root');
  };

  // --- 右键菜单 ---
  const handleContextMenu = (e, item) => {
    e.preventDefault();
    e.stopPropagation(); // 防止冒泡
    setCtxMenu({ show: true, x: e.clientX, y: e.clientY, item: item });
  };

  const handleRename = () => {
    if(!ctxMenu.item) return;
    const newName = prompt("Rename to:", ctxMenu.item.name);
    if (newName && newName.trim()) {
      // 这里只是演示，实际需要后端 API 支持重命名
      alert(`Renamed to ${newName} (Backend API needed)`);
      setCtxMenu({ ...ctxMenu, show: false });
    }
  };

  const handleDelete = async () => {
    if(!ctxMenu.item) return;
    if(confirm(`Delete ${ctxMenu.item.name}?`)) {
      await axios.post("http://localhost:8000/api/notes/delete", { id: ctxMenu.item.id });
      loadNode(viewData.info.id); // 刷新当前文件夹
      setCtxMenu({ ...ctxMenu, show: false });
    }
  };

  const insertLink = () => { const id = prompt("Enter Note ID:"); if(id) setContent(prev => prev + ` [[note:${id}]]`); };
  const insertQuestion = () => { const id = prompt("Enter Q ID:"); if(id) setContent(prev => prev + ` [[${id}]]`); };

  return (
    <div 
      className="fixed inset-0 bg-[#f8fafc] dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 font-sans overflow-hidden flex flex-col"
      onClick={() => setCtxMenu({ ...ctxMenu, show: false })}
      onContextMenu={(e) => setCtxMenu({ ...ctxMenu, show: false })} // 再次右键关闭之前的菜单
    >
      
      {/* Header */}
      <div className="h-16 absolute top-6 left-0 w-full flex items-center justify-between px-8 z-50 pointer-events-none">
        <button onClick={() => navigate('/')} className="pointer-events-auto flex items-center gap-2 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 shadow-sm font-bold text-sm hover:scale-105 transition-transform text-slate-600 dark:text-slate-300">
            <Icons.ArrowLeft className="w-4 h-4" /> <span>Exit</span>
        </button>
        <div className="pointer-events-auto px-5 py-2 rounded-full bg-white/80 dark:bg-slate-800/80 border border-white/20 backdrop-blur-md shadow-sm text-xs font-bold flex items-center gap-2 overflow-hidden max-w-md">
             {viewData.breadcrumbs.map((crumb, idx) => (
                <div key={crumb.id} className="flex items-center gap-2">
                    <span onClick={() => loadNode(crumb.id)} className={`cursor-pointer hover:text-blue-500 transition-colors ${idx === viewData.breadcrumbs.length - 1 ? 'text-slate-900 dark:text-white underline decoration-blue-500' : 'opacity-50'}`}>{crumb.name}</span>
                    {idx < viewData.breadcrumbs.length - 1 && <span className="opacity-30">/</span>}
                </div>
             ))}
        </div>
        <button onClick={() => setAiOpen(!aiOpen)} className={`pointer-events-auto px-4 py-2 rounded-full border border-white/20 transition-all duration-300 backdrop-blur-md shadow-sm flex items-center gap-2 group font-bold ${aiOpen ? 'bg-blue-500 text-white border-blue-500' : 'bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'}`}>
            <Icons.Robot className="w-4 h-4" /><span>AI Assist</span>
            <div className={`w-2 h-2 rounded-full ${aiOpen ? 'bg-white animate-pulse' : 'bg-green-500'}`}></div>
        </button>
      </div>

      {/* Main Layout */}
      <div className="flex-1 flex pt-24 pb-6 px-6 gap-6 overflow-hidden items-start">
        <div className="shrink-0 h-full">
            <FileExplorer 
                viewData={viewData}
                currentId={currentId}
                sortedItems={sortedItems} // ✨ 传递排序后的数据
                onLoadNode={loadNode}
                onCreateItem={(type) => { setNewItemType(type); setShowCreateModal(true); }}
                onContextMenu={handleContextMenu} // ✨ 传递右键处理
            />
        </div>
        {/* ❌ 这里的旧代码删掉：不要 layout，不要 max-w-3xl，不要 flex justify-center */}
        {/* ✅ 新代码：直接用一个 w-full 占满右侧空间 */}
        <div className="h-full w-full overflow-hidden">
            <NoteEditor 
                // ✨ 优先使用 activeFile (文件)，如果没有则使用 viewData.info (文件夹/空)
                info={activeFile || viewData.info}
                content={content}
                setContent={setContent}
                onSave={saveNote}
                onLoadNode={loadNode}
                onInsertLink={insertLink}
                onInsertQuestion={insertQuestion}
                viewMode={viewMode} setViewMode={setViewMode}
            />
        </div>
        <AIAssistant isOpen={aiOpen} />
      </div>

      {/* --- Modals --- */}
      
      {/* 1. 新建模态框 */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowCreateModal(false)}>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-2xl w-80 border border-white/10" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-4 text-slate-800 dark:text-white">New {newItemType === 'folder' ? 'Folder' : 'Note'}</h3>
            <input autoFocus type="text" className="w-full p-3 rounded-xl bg-gray-100 dark:bg-black/20 border-none outline-none mb-4 font-bold dark:text-white"
              placeholder="Enter name..." value={newItemName} onChange={e => setNewItemName(e.target.value)} onKeyDown={e => e.key === 'Enter' && createItem()} />
            <div className="flex gap-2">
              <button onClick={() => setShowCreateModal(false)} className="flex-1 py-2 rounded-lg bg-gray-100 dark:bg-white/10 font-bold text-sm hover:opacity-80 dark:text-white">Cancel</button>
              <button onClick={createItem} className="flex-1 py-2 rounded-lg bg-blue-500 text-white font-bold text-sm hover:bg-blue-600">Create</button>
            </div>
          </div>
        </div>
      )}

      {/* 2. 信息模态框 */}
      {showInfoModal && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowInfoModal(false)}>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-2xl w-80 border border-white/10" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-slate-800 dark:text-white">
              <Icons.Info className="text-blue-500" /> Details
            </h3>
            <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
              <div className="flex justify-between"><span className="opacity-50">Name:</span> <span className="font-bold">{ctxMenu.item?.name}</span></div>
              <div className="flex justify-between"><span className="opacity-50">Type:</span> <span className="uppercase text-xs font-bold bg-gray-100 dark:bg-white/10 px-2 rounded">{ctxMenu.item?.type}</span></div>
              <div className="flex justify-between"><span className="opacity-50">Created:</span> <span>{ctxMenu.item?.date}</span></div>
              <div className="flex justify-between"><span className="opacity-50">ID:</span> <span className="font-mono text-xs">{ctxMenu.item?.id}</span></div>
            </div>
            <button onClick={() => setShowInfoModal(false)} className="w-full mt-6 py-2 rounded-lg bg-gray-100 dark:bg-white/10 font-bold text-sm hover:opacity-80 dark:text-white">Close</button>
          </div>
        </div>
      )}

      {/* 3. 右键菜单 */}
      {ctxMenu.show && (
        <div 
          className="fixed z-[999] w-48 bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl border border-white/20 rounded-xl shadow-2xl py-1 overflow-hidden flex flex-col"
          style={{ top: ctxMenu.y, left: ctxMenu.x }}
          onClick={e => e.stopPropagation()}
        >
          {ctxMenu.item ? (
            // --- 针对文件的菜单 ---
            <>
              <div className="px-3 py-2 text-[10px] font-bold uppercase opacity-50 border-b border-white/10 mb-1 text-slate-500 dark:text-slate-400 truncate">
                {ctxMenu.item.name}
              </div>
              <button onClick={() => { setShowInfoModal(true); setCtxMenu({...ctxMenu, show: false}); }} className="text-left px-4 py-2 text-sm font-bold hover:bg-blue-500 hover:text-white transition-colors dark:text-gray-200 flex items-center gap-2">
                <Icons.Info className="w-4 h-4 opacity-70" /> Info
              </button>
              <button onClick={handleRename} className="text-left px-4 py-2 text-sm font-bold hover:bg-blue-500 hover:text-white transition-colors dark:text-gray-200">Rename</button>
              <div className="h-px bg-gray-200 dark:bg-white/10 my-1"></div>
              <button onClick={handleDelete} className="text-left px-4 py-2 text-sm font-bold text-red-500 hover:bg-red-500 hover:text-white transition-colors">Delete</button>
            </>
          ) : (
            // --- 针对空白处的菜单 ---
            <>
              <div className="px-3 py-2 text-[10px] font-bold uppercase opacity-50 border-b border-white/10 mb-1 text-slate-500 dark:text-slate-400">
                Folder Actions
              </div>
              <button onClick={() => { setNewItemType('folder'); setShowCreateModal(true); setCtxMenu({...ctxMenu, show: false}); }} className="text-left px-4 py-2 text-sm font-bold hover:bg-blue-500 hover:text-white transition-colors dark:text-gray-200">New Folder</button>
              <button onClick={() => { setNewItemType('file'); setShowCreateModal(true); setCtxMenu({...ctxMenu, show: false}); }} className="text-left px-4 py-2 text-sm font-bold hover:bg-blue-500 hover:text-white transition-colors dark:text-gray-200">New Note</button>
              
              <div className="h-px bg-gray-200 dark:bg-white/10 my-1"></div>
              <div className="px-3 py-1 text-[10px] font-bold opacity-40 uppercase">Sort By</div>
              
              <button onClick={() => handleSort('name')} className="w-full text-left px-4 py-2 text-sm font-bold hover:bg-blue-500 hover:text-white transition-colors dark:text-gray-200 flex items-center justify-between group">
                <span className="flex items-center gap-2"><Icons.SortAlpha className="w-4 h-4 opacity-70"/> Name</span>
                {sortConfig.key === 'name' && (
                   <span className="text-blue-500 group-hover:text-white">{sortConfig.order === 'asc' ? <Icons.ArrowUp className="w-3 h-3"/> : <Icons.ArrowDown className="w-3 h-3"/>}</span>
                )}
              </button>
              <button onClick={() => handleSort('date')} className="w-full text-left px-4 py-2 text-sm font-bold hover:bg-blue-500 hover:text-white transition-colors dark:text-gray-200 flex items-center justify-between group">
                <span className="flex items-center gap-2"><Icons.SortTime className="w-4 h-4 opacity-70"/> Date</span>
                {sortConfig.key === 'date' && (
                   <span className="text-blue-500 group-hover:text-white">{sortConfig.order === 'asc' ? <Icons.ArrowUp className="w-3 h-3"/> : <Icons.ArrowDown className="w-3 h-3"/>}</span>
                )}
              </button>
            </>
          )}
        </div>
      )}

    </div>
  );
};

export default NotesPage;