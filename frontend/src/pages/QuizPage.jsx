import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import QuizCard from "../components/QuizCard";
import AIAssistant from "../components/AIAssistant"; // ✅ 引入 AI 助手

// --- 图标库 ---
const Icons = {
  ArrowLeft: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M11.03 3.97a.75.75 0 010 1.06l-6.22 6.22H21a.75.75 0 010 1.5H4.81l6.22 6.22a.75.75 0 11-1.06 1.06l-7.5-7.5a.75.75 0 010-1.06l7.5-7.5a.75.75 0 011.06 0z" clipRule="evenodd" /></svg>,
  ArrowRight: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M12.97 3.97a.75.75 0 011.06 0l7.5 7.5a.75.75 0 010 1.06l-7.5 7.5a.75.75 0 11-1.06-1.06l6.22-6.22H3a.75.75 0 010-1.5h16.19l-6.22-6.22a.75.75 0 010-1.06z" clipRule="evenodd" /></svg>,
  Spinner: () => <svg className="animate-spin h-10 w-10 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>,
  Robot: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M16.5 7.5h-9v9h9v-9z" /><path fillRule="evenodd" d="M8.25 2.25A.75.75 0 019 3v1.5h6V3a.75.75 0 011.5 0v1.5h.75c.966 0 1.75.784 1.75 1.75v11.25c0 .966-.784 1.75-1.75 1.75h-13.5c-.966 0-1.75-.784-1.75-1.75V6.25c0-.966.784-1.75 1.75-1.75h.75V3a.75.75 0 01.75-.75zM6 6.25v11.25a.25.25 0 00.25.25h11.5a.25.25 0 00.25-.25V6.25a.25.25 0 00-.25-.25H6.25a.25.25 0 00-.25.25z" clipRule="evenodd" /></svg>,
  Clock: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 000-1.5h-3.75V6z" clipRule="evenodd" /></svg>,
};

const QuizPage = () => {
  const navigate = useNavigate();
  
  // --- 状态管理 ---
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qIndex, setQIndex] = useState(0); 
  const [sIndex, setSIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null); 
  const [startTime, setStartTime] = useState(Date.now());
  
  // ✅ 新增：AI 侧边栏状态
  const [aiOpen, setAiOpen] = useState(false);
  const [showContinue, setShowContinue] = useState(false); // ✅ 新增：控制继续按钮

  useEffect(() => { fetchRecommendations(); }, []);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:8000/api/quiz/recommend");
      setQueue(res.data);
      setLoading(false);
      setStartTime(Date.now());
    } catch (e) { console.error(e); setLoading(false); }
  };

  const handleOptionSelect = async (key) => {
    if (isSubmitting || feedback) return;
    setIsSubmitting(true);

    const currentQ = queue[qIndex];
    const currentStep = currentQ.steps[sIndex];
    const duration = Date.now() - startTime;

    const targetOption = currentStep.options.find(o => o.key === key);
    const isCorrect = targetOption?.is_correct || false;
    
    setFeedback({ correct: isCorrect, selectedKey: key });

    try {
        await axios.post("http://localhost:8000/api/quiz/submit", {
            user_id: "u_alex",
            question_id: currentQ.meta.id,
            step_id: currentStep.step_id,
            selected_key: key,
            duration_ms: duration,
            is_hesitant: duration > 5000
        });
    } catch (e) { console.error(e); }

    // ✅ 核心逻辑分支 
    if (isCorrect) {
        // A. 做对了：1秒后自动下一题 (TikTok 流畅感) 
        setTimeout(() => { 
            nextStep(); 
        }, 1000);
    } else {
        // B. 做错了：显示继续按钮，无限暂停，直到用户点击 
        setIsSubmitting(false); // 允许交互（虽然选过了不能再选，但状态要解开） 
        setShowContinue(true);  // 召唤按钮 
    }
  };

  // ✅ 把切换逻辑抽离出来 
  const nextStep = () => { 
      setIsSubmitting(false); 
      setFeedback(null); 
      setShowContinue(false); // 隐藏按钮 
      setStartTime(Date.now()); 

      if (sIndex < queue[qIndex].steps.length - 1) { 
          setSIndex(prev => prev + 1); 
      } else if (qIndex < queue.length - 1) { 
          setQIndex(prev => prev + 1); 
          setSIndex(0); 
      } else { 
          setQIndex(0); setSIndex(0); fetchRecommendations(); 
      } 
  };

  if (loading) return (
    <div className="fixed inset-0 flex items-center justify-center bg-transparent backdrop-blur-sm">
        <div className="bg-white/10 dark:bg-black/40 p-8 rounded-3xl backdrop-blur-xl border border-white/20 flex flex-col items-center shadow-2xl">
            <Icons.Spinner />
            <p className="mt-4 text-sm font-bold text-slate-600 dark:text-slate-300 animate-pulse">AI Generating...</p>
        </div>
    </div>
  );

  if (queue.length === 0) return <div className="p-20 text-center font-bold text-xl text-gray-500">No questions available.</div>;

  const currentQ = queue[qIndex];
  const currentStep = currentQ.steps[sIndex];
  
  // 计算进度
  const totalSteps = queue.reduce((acc, q) => acc + q.steps.length, 0);
  // 这里简化计算，只算当前题的进度，或者你可以算全局进度
  const progress = ((qIndex + (sIndex + 1) / currentQ.steps.length) / queue.length) * 100;

  return (
    // ✅ 核心修复 1: bg-transparent 让全局壁纸透出来
    <div className="fixed inset-0 bg-transparent text-slate-800 dark:text-slate-100 font-sans overflow-hidden flex flex-col">
      
      {/* 顶部工具栏 (悬浮) */}
      <div className="h-20 absolute top-0 left-0 w-full flex items-center justify-between px-8 z-50 pointer-events-none pt-4">
        {/* 左侧：退出 & 进度 */}
        <div className="flex items-center gap-4 pointer-events-auto">
            <button onClick={() => navigate('/')} className="flex items-center gap-2 bg-white/80 dark:bg-slate-900/60 backdrop-blur-md px-5 py-2.5 rounded-full border border-white/20 shadow-lg hover:scale-105 transition-all group">
                <Icons.ArrowLeft className="w-5 h-5 text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white" />
                <span className="font-bold text-sm text-slate-600 dark:text-slate-300">Exit</span>
            </button>
            
            {/* 胶囊进度条 */}
            <div className="hidden md:flex items-center gap-3 bg-white/80 dark:bg-slate-900/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 shadow-lg">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-500 uppercase tracking-wider">
                    <Icons.Clock className="w-4 h-4" /> Focus Mode
                </div>
                <div className="w-px h-4 bg-gray-300 dark:bg-white/10"></div>
                <div className="w-32 h-1.5 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                        className="h-full bg-blue-500" 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                    />
                </div>
            </div>
        </div>

        {/* 右侧：AI 开关 */}
        <button 
            onClick={() => setAiOpen(!aiOpen)} 
            className={`pointer-events-auto px-5 py-2.5 rounded-full border border-white/20 transition-all duration-300 backdrop-blur-md shadow-lg flex items-center gap-2 font-bold group
            ${aiOpen ? 'bg-blue-500 text-white border-blue-500 ring-4 ring-blue-500/20' : 'bg-white/80 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'}`}
        >
            <Icons.Robot className={`w-5 h-5 transition-transform ${aiOpen ? 'rotate-12' : ''}`} />
            <span>AI Coach</span>
        </button>
      </div>

      {/* --- 主体内容区 (Flex 布局) --- */}
      {/* ✅ 修改 1：移除了 gap-6 (由 AI 组件的 ml-6 控制)，确保关闭时严丝合缝 */}
      <div className="flex-1 flex pt-24 pb-8 px-4 md:px-8 overflow-hidden items-start justify-center">
        
        {/* 做题卡片容器 */}
        {/* ✅ 修改 2：改回普通 div (移除 motion.div) */}
        {/* ✅ 修改 3：使用 flex-1 min-w-0 让它被动响应 AI 栏的挤压 */}
        {/* ✅ 修改 4：添加与 AI 栏完全一致的 transition，确保挤压过程同步丝滑 */}
        <div 
            className={`
                h-full flex flex-col items-center justify-center relative 
                flex-1 min-w-0 
                transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] 
            `}
        >
            <AnimatePresence mode="wait">
                <motion.div
                    key={`${currentQ.meta.id}-${currentStep.step_id}`}
                    initial={{ y: 100, opacity: 1, scale: 0.95 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ y: -50, opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
                    className="w-full h-full max-w-4xl"
                    style={{ willChange: "transform" }}
                >
                    {/* --- 玻璃卡片本体 --- */}
                    <div className="w-full h-full bg-white/60 dark:bg-[#1e293b]/60 backdrop-blur-3xl border border-white/40 dark:border-white/10 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col relative">
                        
                        {/* 装饰光效 */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-2 bg-blue-500/30 blur-xl rounded-full pointer-events-none"></div>

                        {/* 卡片内容 */}
                        <QuizCard 
                            stepData={currentStep}
                            contextData={currentQ.base_info.type === 'composite' ? currentQ : null}
                            onSelect={handleOptionSelect}
                            isSubmitting={isSubmitting}
                            feedback={feedback}
                        />

                        {/* Continue 按钮 (右下角) */}
                        <AnimatePresence>
                            {showContinue && (
                                <motion.div 
                                    initial={{ x: 50, opacity: 0 }} 
                                    animate={{ x: 0, opacity: 1 }} 
                                    exit={{ x: 50, opacity: 0 }} 
                                    className="absolute bottom-8 right-8 z-[100]" 
                                >
                                    <button 
                                        onClick={nextStep} 
                                        className="flex items-center gap-3 px-6 py-3 bg-white dark:bg-blue-600 text-slate-900 dark:text-white rounded-2xl font-bold text-base shadow-2xl hover:scale-105 active:scale-95 transition-transform border border-gray-200 dark:border-blue-500" 
                                    >
                                        <span>Continue</span> 
                                        <Icons.ArrowRight className="w-4 h-4" /> 
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>

        {/* --- AI 侧边栏 (直接放在 Flex 容器里，靠自身的 margin 撑开间距) --- */}
        <AIAssistant isOpen={aiOpen} />

      </div>
    </div>
  );
};

export default QuizPage;