import { motion, AnimatePresence } from "framer-motion";

const Icons = {
  Sparkles: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M9 4.5a.75.75 0 01.721.544l.813 2.846a3.75 3.75 0 002.576 2.576l2.846.813a.75.75 0 010 1.442l-2.846.813a3.75 3.75 0 00-2.576 2.576l-.813 2.846a.75.75 0 01-1.442 0l-.813-2.846a3.75 3.75 0 00-2.576-2.576l-2.846-.813a.75.75 0 010-1.442l2.846-.813a3.75 3.75 0 002.576-2.576l.813-2.846A.75.75 0 019 4.5zM18 1.5a.75.75 0 01.728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 010 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 01-1.456 0l-.258-1.036a2.625 2.625 0 00-1.91-1.91l-1.036-.258a.75.75 0 010-1.456l1.036-.258a2.625 2.625 0 001.91-1.91l.258-1.036A.75.75 0 0118 1.5z" clipRule="evenodd" /></svg>,
  Send: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" /></svg>,
};

const AIAssistant = ({ isOpen }) => {
  return (
    // ✅ 核心修改：使用 CSS transition 替代 framer-motion 
    // w-80 (显示) vs w-0 (隐藏) 
    // opacity-100 vs opacity-0 
    // translate-x-0 (原位) vs translate-x-full (向右滑出) 
    <div 
      className={`
        h-full flex flex-col shrink-0 overflow-hidden 
        /* ✅ 关键：使用与 QuizPage 左侧完全一致的过渡曲线 */ 
        transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] 
        /* ✅ 关键：同时控制 width, opacity, margin-left */ 
        ${isOpen ? 'w-80 opacity-100 ml-6 translate-x-0' : 'w-0 opacity-0 ml-0 translate-x-10'} 
      `} 
    > 
      {/* 固定宽度的内部容器，防止内容换行 */}
      <div className="w-80 h-full flex flex-col 
                      bg-white/60 dark:bg-[#1e293b]/60 backdrop-blur-2xl 
                      border border-white/40 dark:border-white/10 
                      rounded-3xl shadow-xl overflow-hidden">
        
        {/* 头部 */}
        <div className="p-5 border-b dark:border-white/10 border-gray-200/50 flex justify-between items-center bg-white/30 dark:bg-white/5 shrink-0">
          <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/20">
                  <Icons.Sparkles className="w-4 h-4" />
              </div>
              <div>
                  <h2 className="font-bold text-base dark:text-white text-gray-900">AI 助教</h2>
                  <p className="text-[10px] text-green-500 flex items-center gap-1 font-bold">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"/> GPT-4 Ready
                  </p>
              </div>
          </div>
        </div>

        {/* 聊天内容 */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 custom-scrollbar">
            <div className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex-shrink-0 mt-1"></div>
              <div className="bg-white dark:bg-white/10 p-3 rounded-2xl rounded-tl-none text-sm dark:text-gray-200 text-gray-700 leading-relaxed shadow-sm border border-gray-100 dark:border-white/5">
                  你好！我是你的 AI 学习助手。
              </div>
            </div>
        </div>

        {/* 底部输入 */}
        <div className="p-4 bg-white/40 dark:bg-black/20 backdrop-blur-md shrink-0">
            <div className="relative">
                <input 
                  type="text" 
                  placeholder="Ask anything..." 
                  className="w-full bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl py-3 pl-4 pr-10 focus:outline-none focus:ring-2 focus:ring-purple-500/50 dark:text-white text-gray-900 transition shadow-sm text-sm" 
                />
                <button className="absolute right-2 top-2 p-1.5 bg-purple-600 text-white rounded-lg hover:bg-purple-500 transition shadow-lg shadow-purple-600/30">
                    <Icons.Send className="w-3 h-3" />
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;