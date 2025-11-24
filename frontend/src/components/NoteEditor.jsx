import { useState, useEffect } from "react";
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

// --- SVG 图标 ---
const Icons = {
  Pen: ({className}) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M21.731 2.269a2.625 2.625 0 00-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 000-3.712zM19.513 8.199l-3.712-3.712-12.15 12.15a5.25 5.25 0 00-1.32 2.214l-.8 2.685a.75.75 0 00.933.933l2.685-.8a5.25 5.25 0 002.214-1.32L19.513 8.2z" /></svg>,
  Split: ({className}) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M3 6a3 3 0 013-3h12a3 3 0 013 3v12a3 3 0 01-3 3H6a3 3 0 01-3-3V6zm10.5 1.5v10.5h4.5a1.5 1.5 0 001.5-1.5V7.5a1.5 1.5 0 00-1.5-1.5h-4.5zm-1.5 0H6a1.5 1.5 0 00-1.5 1.5v9a1.5 1.5 0 001.5 1.5h6V7.5z" clipRule="evenodd" /></svg>,
  Eye: ({className}) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M12 15a3 3 0 100-6 3 3 0 000 6z" /><path fillRule="evenodd" d="M1.323 11.447C2.811 6.976 7.028 3.75 12 3.75s9.189 3.226 10.677 7.697a.75.75 0 010 .506C21.189 16.424 16.972 19.65 12 19.65s-9.189-3.226-10.677-7.697a.75.75 0 010-.506zM12 17.25a5.25 5.25 0 100-10.5 5.25 5.25 0 000 10.5z" clipRule="evenodd" /></svg>,
  Save: ({className}) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M4.5 3a1.5 1.5 0 00-1.5 1.5v15A1.5 1.5 0 004.5 21h15a1.5 1.5 0 001.5-1.5V7.121a1.5 1.5 0 00-.44-1.06L17.44 3.44A1.5 1.5 0 0016.38 3H4.5zM15 4.5v4.5a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75V4.5h6zm-9 15v-6.75a.75.75 0 01.75-.75h10.5a.75.75 0 01.75.75v6.75H6z" clipRule="evenodd" /></svg>,
  FolderBig: ({className}) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M19.5 21a3 3 0 003-3v-4.5a3 3 0 00-3-3h-15a3 3 0 00-3 3V18a3 3 0 003 3h15zM1.5 10.146V6a3 3 0 013-3h5.379a2.25 2.25 0 011.59.659l2.122 2.121c.14.141.331.22.53.22H19.5a3 3 0 013 3v1.146A4.483 4.483 0 0019.5 9h-15a4.483 4.483 0 00-3 1.146z" /></svg>,
  // Format Icons
  Bold: () => <span className="font-bold text-lg font-serif">B</span>,
  Italic: () => <span className="italic text-lg font-serif">I</span>,
  H1: () => <span className="font-black text-xs">H1</span>,
  Math: () => <span className="font-mono text-xs">$$</span>,
  Link: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" /></svg>,
  Image: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>,
};

const NoteEditor = ({ 
  info, 
  content, 
  setContent, 
  onSave, 
  onLoadNode, 
  onInsertLink, 
  onInsertQuestion,
  viewMode,        // <--- 来自父组件
  setViewMode      // <--- 来自父组件
}) => {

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

  if (info.type === 'folder') {
    return (
      <div className="flex-1 h-full flex flex-col items-center justify-center text-gray-300 dark:text-white/10 
                      bg-white/60 dark:bg-[#1e293b]/60 backdrop-blur-2xl 
                      border border-white/40 dark:border-white/10 
                      rounded-3xl shadow-xl overflow-hidden">
        <Icons.FolderBig className="w-32 h-32 mb-4 opacity-50" />
        <p className="text-xl font-bold">选择一个笔记开始编辑</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col overflow-hidden relative
                    bg-white/60 dark:bg-[#1e293b]/60 backdrop-blur-2xl 
                    border border-white/40 dark:border-white/10 
                    rounded-3xl shadow-xl transition-colors duration-300">
      
      {/* 工具栏 */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-gray-200/50 dark:border-white/10 bg-white/30 dark:bg-white/5 shrink-0">
        <div className="flex p-1 bg-gray-100 dark:bg-white/5 rounded-lg gap-1">
            <button onClick={() => setViewMode('read')} className={`p-1.5 rounded-md transition-all ${viewMode === 'read' ? 'bg-white dark:bg-slate-600 shadow text-blue-500' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`} title="Read"><Icons.Eye className="w-4 h-4"/></button>
            <button onClick={() => setViewMode('split')} className={`p-1.5 rounded-md transition-all ${viewMode === 'split' ? 'bg-white dark:bg-slate-600 shadow text-blue-500' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`} title="Split"><Icons.Split className="w-4 h-4"/></button>
            <button onClick={() => setViewMode('edit')} className={`p-1.5 rounded-md transition-all ${viewMode === 'edit' ? 'bg-white dark:bg-slate-600 shadow text-blue-500' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`} title="Edit"><Icons.Pen className="w-4 h-4"/></button>
        </div>

        <div className={`flex items-center gap-1 mx-4 overflow-x-auto no-scrollbar transition-opacity duration-200 ${viewMode === 'read' ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
            <button onClick={() => insertText('**', '**')} className="p-1.5 rounded hover:bg-white/50 dark:hover:bg-white/10 text-gray-500 min-w-[2rem]"><Icons.Bold /></button>
            <button onClick={() => insertText('*', '*')} className="p-1.5 rounded hover:bg-white/50 dark:hover:bg-white/10 text-gray-500 min-w-[2rem]"><Icons.Italic /></button>
            <button onClick={() => insertText('# ')} className="p-1.5 rounded hover:bg-white/50 dark:hover:bg-white/10 text-gray-500 min-w-[2rem]"><Icons.H1 /></button>
            <button onClick={() => insertText('$$', '$$')} className="p-1.5 rounded hover:bg-white/50 dark:hover:bg-white/10 text-gray-500 min-w-[2rem]"><Icons.Math /></button>
            <button onClick={() => insertText('![', '](url)')} className="p-1.5 rounded hover:bg-white/50 dark:hover:bg-white/10 text-gray-500"><Icons.Image className="w-4 h-4" /></button>
            <div className="w-px h-4 bg-gray-300 dark:bg-white/10 mx-2"></div>
            <button onClick={onInsertLink} className="px-2 py-1 bg-blue-500/10 text-blue-600 hover:bg-blue-500 hover:text-white rounded text-xs font-bold transition-all flex items-center gap-1"><Icons.Link className="w-3 h-3" /> Note</button>
            <button onClick={onInsertQuestion} className="px-2 py-1 bg-purple-500/10 text-purple-600 hover:bg-purple-500 hover:text-white rounded text-xs font-bold transition-all flex items-center gap-1"><span className="font-serif font-black">Q</span> Import</button>
        </div>

        <button onClick={onSave} className="px-4 py-1.5 bg-blue-600 text-white rounded-lg font-bold text-xs hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 active:scale-95 flex items-center gap-2">
            <Icons.Save className="w-3 h-3" /> Save
        </button>
      </div>

      {/* 标题栏 */}
      <div className="px-8 pt-8 pb-2 shrink-0">
         <input 
            type="text" 
            value={info.name} 
            readOnly
            className="w-full bg-transparent font-black text-4xl outline-none text-slate-800 dark:text-slate-100 border-none p-0"
         />
         <div className="h-px w-full bg-gray-200 dark:bg-white/5 mt-4"></div>
      </div>

      {/* 编辑/预览 分栏 */}
      <div className="flex-1 flex relative overflow-hidden">
        <div className={`h-full flex flex-col transition-all duration-500 ease-in-out ${viewMode === 'read' ? 'w-0 opacity-0' : (viewMode === 'edit' ? 'w-full' : 'w-1/2 border-r border-gray-200/50 dark:border-white/5')}`}>
            <textarea
                id="note-textarea"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="flex-1 w-full px-8 py-4 bg-transparent outline-none resize-none font-mono text-sm leading-loose placeholder-gray-400/50 text-gray-800 dark:text-gray-200 custom-scrollbar"
                placeholder="# Start writing..."
            />
        </div>

        <div className={`h-full flex flex-col bg-gray-50/30 dark:bg-[#0c0c0c]/20 transition-all duration-500 ease-in-out ${viewMode === 'edit' ? 'w-0 opacity-0' : (viewMode === 'read' ? 'w-full' : 'w-1/2')}`}>
            <div className="flex-1 overflow-y-auto px-8 py-4 scroll-smooth custom-scrollbar">
                <div className="prose prose-slate dark:prose-invert max-w-none">
                    <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]} components={renderers}>
                        {processContent(content)}
                    </ReactMarkdown>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default NoteEditor;