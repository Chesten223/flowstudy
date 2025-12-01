
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { useTheme } from "../context/ThemeContext";
import 'katex/dist/katex.min.css';

// --- SVG 图标 (保持不变) ---
const Icons = {
  Pen: ({className}) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M21.731 2.269a2.625 2.625 0 00-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 000-3.712zM19.513 8.199l-3.712-3.712-12.15 12.15a5.25 5.25 0 00-1.32 2.214l-.8 2.685a.75.75 0 00.933.933l2.685-.8a5.25 5.25 0 002.214-1.32L19.513 8.2z" /></svg>,
  Split: ({className}) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M3 6a3 3 0 013-3h12a3 3 0 013 3v12a3 3 0 01-3 3H6a3 3 0 01-3-3V6zm10.5 1.5v10.5h4.5a1.5 1.5 0 001.5-1.5V7.5a1.5 1.5 0 00-1.5-1.5h-4.5zm-1.5 0H6a1.5 1.5 0 00-1.5 1.5v9a1.5 1.5 0 001.5 1.5h6V7.5z" clipRule="evenodd" /></svg>,
  Eye: ({className}) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M12 15a3 3 0 100-6 3 3 0 000 6z" /><path fillRule="evenodd" d="M1.323 11.447C2.811 6.976 7.028 3.75 12 3.75s9.189 3.226 10.677 7.697a.75.75 0 010 .506C21.189 16.424 16.972 19.65 12 19.65s-9.189-3.226-10.677-7.697a.75.75 0 010-.506zM12 17.25a5.25 5.25 0 100-10.5 5.25 5.25 0 000 10.5z" clipRule="evenodd" /></svg>,
  Save: ({className}) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M4.5 3a1.5 1.5 0 00-1.5 1.5v15A1.5 1.5 0 004.5 21h15a1.5 1.5 0 001.5-1.5V7.121a1.5 1.5 0 00-.44-1.06L17.44 3.44A1.5 1.5 0 0016.38 3H4.5zM15 4.5v4.5a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75V4.5h6zm-9 15v-6.75a.75.75 0 01.75-.75h10.5a.75.75 0 01.75.75v6.75H6z" clipRule="evenodd" /></svg>,
  FolderBig: ({className}) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M19.5 21a3 3 0 003-3v-4.5a3 3 0 00-3-3h-15a3 3 0 00-3 3V18a3 3 0 003 3h15zM1.5 10.146V6a3 3 0 013-3h5.379a2.25 2.25 0 011.59.659l2.122 2.121c.14.141.331.22.53.22H19.5a3 3 0 013 3v1.146A4.483 4.483 0 0019.5 9h-15a4.483 4.483 0 00-3 1.146z" /></svg>,
  Bold: () => <span className="font-bold text-lg font-serif">B</span>,
  Italic: () => <span className="italic text-lg font-serif">I</span>,
  H1: () => <span className="font-black text-xs">H1</span>,
  Math: () => <span className="font-mono text-xs">$$</span>,
  Link: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" /></svg>,
  Image: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>,
};

// ✅ 修改：确认接收父组件回调参数
const NoteEditor = ({ 
  info, 
  content, 
  setContent, 
  onSave, 
  onLoadNode, 
  onInsertLink,     // ✅ 直接调用，不在组件内实现
  onInsertQuestion, // ✅ 直接调用，不在组件内实现
  viewMode, 
  setViewMode, 
  aiOpen 
 }) => {
  // ✅ 获取编辑器配置
  const { editorSettings } = useTheme();
  const [title, setTitle] = useState(info?.name || "");

  // 映射字体
  const getFontFamily = () => {
      switch(editorSettings.fontFamily) {
          case 'Mono': return 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
          case 'Serif': return 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif';
          default: return 'ui-sans-serif, system-ui, sans-serif';
      }
  };

  useEffect(() => {
    setTitle(info?.name || "");
  }, [info?.name]);

  const handleSave = () => {
    onSave(title, content);
  };

  const insertText = (prefix, suffix = "") => {
    const textarea = document.getElementById("note-textarea");
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const newText = text.substring(0, start) + prefix + text.substring(start, end) + suffix + text.substring(end);
    setContent(newText);
    setTimeout(() => { textarea.focus(); textarea.setSelectionRange(start + prefix.length, end + prefix.length); }, 0);
  };

  const processContent = (text) => {
    if (!text) return "";
    let processed = text;
    processed = processed.replace(/\[\[note:(\w+)\]\]/g, "[Note Link](internal:$1)");
    processed = processed.replace(/\[\[(gk_\w+)\]\]/g, "[Question Card](question:$1)");
    return processed;
  };

  const renderers = {
    a: ({ href, children }) => {
      if (href.startsWith("internal:")) {
        const id = href.replace("internal:", "");
        return <button onClick={() => onLoadNode(id)} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300 text-xs font-bold hover:bg-blue-200 transition-colors align-middle mx-1">🔗 Link: {id}</button>;
      }
      if (href.startsWith("question:")) {
        const id = href.replace("question:", "");
        return (
          <div className="my-4 p-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/5 hover:border-blue-400 transition-colors cursor-pointer group shadow-sm">
             <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-300 text-[10px] font-bold rounded uppercase tracking-wider">Question</span>
                <span className="text-xs font-mono opacity-50">#{id}</span>
             </div>
             <p className="text-sm font-bold text-gray-700 dark:text-gray-200 group-hover:text-blue-500 transition-colors">点击开始练习此题...</p>
          </div>
        );
      }
      return <a href={href} className="text-blue-500 underline" target="_blank" rel="noreferrer">{children}</a>;
    }
  };

  // 空状态：3D毛玻璃效果
  if (info.type === 'folder') {
    return (
      <div className="flex-1 h-full flex items-center justify-center p-10">
        <div className="relative group cursor-default">
           <div className="relative w-64 h-48 rounded-3xl bg-white/10 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex flex-col items-center justify-center transform transition-transform duration-500 group-hover:-translate-y-2 group-hover:rotate-1">
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
              <Icons.FolderBig className="w-16 h-16 text-blue-500/50 dark:text-blue-400/50 mb-4 drop-shadow-lg" />
              <p className="text-lg font-bold text-gray-500 dark:text-gray-300">选择笔记开始编辑</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">Ready to write</p>
           </div>
           <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-40 h-4 bg-black/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
        initial={false} 
        animate={{ 
            // ✅ 核心修改：动态百分比逻辑 
            // 1. split (双栏): 100% 占满父容器 
            // 2. edit/read (单栏): 
            //    - AI 开启时: 父容器被挤窄了，所以我们用 '95%' 几乎占满它，视觉上就没怎么变瘦。 
            //    - AI 关闭时: 父容器很宽，我们用 '70%' 留出舒适的边距。 
            width: viewMode === 'split' 
                ? '100%' 
                : (aiOpen ? '95%' : '70%') 
        }} 
        transition={{ type: "spring", stiffness: 120, damping: 20 }} 
        className="h-full flex flex-col overflow-hidden relative 
                   bg-white/60 dark:bg-[#1e293b]/60 backdrop-blur-2xl 
                   border border-white/40 dark:border-white/10 
                   rounded-3xl shadow-xl transition-colors duration-300"
    >
      
      {/* 1. 工具栏 (保持不变) */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-gray-200/50 dark:border-white/10 bg-white/30 dark:bg-white/5 shrink-0 z-20">
        <div className="flex p-1 bg-gray-100 dark:bg-white/5 rounded-lg gap-1">
            <button onClick={() => setViewMode('read')} className={`p-1.5 rounded-md transition-all ${viewMode === 'read' ? 'bg-white dark:bg-slate-600 shadow text-blue-500' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`} title="Read"><Icons.Eye className="w-4 h-4"/></button>
            <button onClick={() => setViewMode('split')} className={`p-1.5 rounded-md transition-all ${viewMode === 'split' ? 'bg-white dark:bg-slate-600 shadow text-blue-500' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`} title="Split"><Icons.Split className="w-4 h-4"/></button>
            <button onClick={() => setViewMode('edit')} className={`p-1.5 rounded-md transition-all ${viewMode === 'edit' ? 'bg-white dark:bg-slate-600 shadow text-blue-500' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`} title="Edit"><Icons.Pen className="w-4 h-4"/></button>
        </div>
        
        {/* 中间工具栏保持不变 */}
        <div className={`flex items-center gap-1 mx-4 overflow-x-auto no-scrollbar transition-opacity duration-200 ${viewMode === 'read' ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
            <button onClick={() => insertText('**', '**')} className="p-1.5 rounded hover:bg-white/50 dark:hover:bg-white/10 text-gray-500 min-w-[2rem]"><Icons.Bold /></button>
            <button onClick={() => insertText('*', '*')} className="p-1.5 rounded hover:bg-white/50 dark:hover:bg-white/10 text-gray-500 min-w-[2rem]"><Icons.Italic /></button>
            <button onClick={() => insertText('# ')} className="p-1.5 rounded hover:bg-white/50 dark:hover:bg-white/10 text-gray-500 min-w-[2rem]"><Icons.H1 /></button>
            <button onClick={() => insertText('$$', '$$')} className="p-1.5 rounded hover:bg-white/50 dark:hover:bg-white/10 text-gray-500 min-w-[2rem]"><Icons.Math /></button>
            <button onClick={() => insertText('![', '](url)')} className="p-1.5 rounded hover:bg-white/50 dark:hover:bg-white/10 text-gray-500"><Icons.Image className="w-4 h-4" /></button>
            <div className="w-px h-4 bg-gray-300 dark:bg-white/10 mx-2"></div>
            
            {/* ✅ 修改：不再弹 prompt，直接调用父组件传入的回调，打开选择器 */}
            <button onClick={onInsertLink} className="px-2 py-1 bg-blue-500/10 text-blue-600 hover:bg-blue-500 hover:text-white rounded text-xs font-bold transition-all flex items-center gap-1"><Icons.Link className="w-3 h-3" /> Note</button>
            <button onClick={onInsertQuestion} className="px-2 py-1 bg-purple-500/10 text-purple-600 hover:bg-purple-500 hover:text-white rounded text-xs font-bold transition-all flex items-center gap-1"><span className="font-serif font-black">Q</span> Import</button>
        </div>

        <button onClick={handleSave} className="px-4 py-1.5 bg-blue-600 text-white rounded-lg font-bold text-xs hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 active:scale-95 flex items-center gap-2">
            <Icons.Save className="w-3 h-3" /> Save
        </button>
      </div>

      {/* 2. 标题区域 */}
      <div className="px-8 pt-8 pb-2 shrink-0 z-10 w-full overflow-hidden">
         {/* 因为外框已经变窄了，这里直接 w-full 即可，不需要 max-w-3xl 再次限制 */}
         <div className="w-full">
             <input 
                type="text" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-transparent font-black text-4xl outline-none text-slate-800 dark:text-slate-100 border-none p-0 placeholder-gray-300 dark:placeholder-gray-700 truncate"
                placeholder="Untitled Note"
             />
             <div className="h-px w-full bg-gray-200 dark:bg-white/5 mt-4"></div>
         </div>
      </div>

      {/* 3. 编辑/预览 分栏区域 */}
      <div className="flex-1 flex relative overflow-hidden">
        
        {/* --- 左侧：编辑区 --- */}
        <motion.div 
            initial={false} 
            animate={{ 
                // ✅ 核心修改 2：内部宽度逻辑配合外框
                // split: 占 50%
                // edit: 占 100% (撑满那个变窄了的外框)
                // read: 占 0% (隐藏)
                width: viewMode === 'read' ? '0%' : (viewMode === 'split' ? '50%' : '100%'), 
                opacity: viewMode === 'read' ? 0 : 1 
            }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }} 
            className="h-full flex flex-col border-r border-gray-200/50 dark:border-white/5 bg-white/60 dark:bg-[#1e293b]/60 overflow-hidden"
        >
            <div className="w-full h-full overflow-y-auto custom-scrollbar flex flex-col">
                <div className="flex flex-col items-center min-h-full px-4 py-4 flex-1">
                    {/* ✅ 防挤压：设置 min-w，即使外框在缩小，文字也不会竖排 */}
                    <div className="w-full min-w-[300px] flex-1 flex flex-col">
                        <textarea 
                            id="note-textarea" 
                            value={content} 
                            onChange={(e) => setContent(e.target.value)} 
                            className="w-full flex-1 bg-transparent outline-none resize-none leading-loose placeholder-gray-400/50 text-gray-800 dark:text-gray-200 border-none focus:ring-0 p-0 block" 
                            placeholder="# Start writing..." 
                            style={{ 
                                fontSize: `${editorSettings.fontSize}px`, 
                                fontFamily: getFontFamily(),
                                lineHeight: '1.6' 
                            }}
                        />
                    </div>
                </div>
            </div>
        </motion.div> 

        {/* --- 右侧：预览区 --- */}
        <motion.div 
            initial={false} 
            animate={{ 
                // split: 50%, edit: 0%, read: 100%
                width: viewMode === 'edit' ? '0%' : (viewMode === 'split' ? '50%' : '100%'), 
                opacity: viewMode === 'edit' ? 0 : 1 
            }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            className="h-full flex flex-col bg-gray-50/30 dark:bg-[#0c0c0c]/20 overflow-hidden"
        >
            <div className="w-full h-full overflow-y-auto scroll-smooth custom-scrollbar flex flex-col">
                <div className="flex flex-col items-center flex-1 min-h-full px-4 py-4">
                    <div 
                        className="w-full min-w-[300px] flex-1 prose prose-slate dark:prose-invert" 
                        style={{ 
                            fontSize: `${editorSettings.fontSize}px`, 
                            fontFamily: getFontFamily() 
                        }}
                    >
                        <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]} components={renderers}>
                            {processContent(content)}
                        </ReactMarkdown>
                    </div>
                </div>
            </div>
        </motion.div> 

      </div>
    </motion.div>
  );
};

export default NoteEditor;