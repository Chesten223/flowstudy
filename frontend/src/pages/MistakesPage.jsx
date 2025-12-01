// 全量替换：使用 MistakeCard 组件，修复对象渲染报错问题 

import { useState, useEffect } from "react"; 
import { useNavigate } from "react-router-dom"; 
import { motion, AnimatePresence } from "framer-motion"; 
import axios from "axios"; 
import MistakeCard from "../components/MistakeCard"; // ✅ 引入新卡片组件 
import AIAssistant from "../components/AIAssistant"; 

const Icons = { 
  ArrowLeft: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M11.03 3.97a.75.75 0 010 1.06l-6.22 6.22H21a.75.75 0 010 1.5H4.81l6.22 6.22a.75.75 0 11-1.06 1.06l-7.5-7.5a.75.75 0 010-1.06l7.5-7.5a.75.75 0 011.06 0z" clipRule="evenodd" /></svg>, 
  Filter: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M3.792 2.938A49.069 49.069 0 0112 2.25c2.797 0 5.54.236 8.209.688a1.857 1.857 0 011.541 1.836v1.044a3 3 0 01-.879 2.121l-6.182 6.182a1.5 1.5 0 00-.439 1.061v2.927a3 3 0 01-1.658 2.684l-1.757.878A.75.75 0 019.75 21v-5.818a1.5 1.5 0 00-.44-1.06L3.13 7.938a3 3 0 01-.879-2.121V4.774c0-.897.64-1.683 1.542-1.836z" clipRule="evenodd" /></svg>, 
}; 

const MistakesPage = () => { 
  const navigate = useNavigate(); 
  const [mistakes, setMistakes] = useState([]); 
  const [filter, setFilter] = useState("All"); 
  const [aiOpen, setAiOpen] = useState(false); 

  useEffect(() => { 
    const fetchMistakes = async () => { 
      try { 
        const res = await axios.get("http://localhost:8000/api/mistakes"); 
        setMistakes(res.data); 
      } catch (error) { console.error(error); } 
    }; 
    fetchMistakes(); 
  }, []); 

  // 提取标签 
  const allTags = ["All", ...new Set(mistakes.flatMap(m => [m.subject, ...(m.diagnosis_tags || [])]))]; 
   
  // 过滤 
  const filteredMistakes = filter === "All" 
    ? mistakes 
    : mistakes.filter(m => m.subject === filter || (m.diagnosis_tags && m.diagnosis_tags.includes(filter))); 

  return ( 
    <div className="fixed inset-0 bg-transparent text-slate-800 dark:text-slate-100 font-sans overflow-hidden flex flex-col"> 
       
       {/* 顶部 Header */} 
       <div className="h-20 absolute top-0 left-0 w-full flex items-center justify-between px-8 z-50 pt-4 pointer-events-none"> 
           <button onClick={() => navigate('/')} className="pointer-events-auto flex items-center gap-2 bg-white/80 dark:bg-slate-900/60 backdrop-blur-md px-5 py-2.5 rounded-full border border-white/20 shadow-lg hover:scale-105 transition-all text-sm font-bold"> 
               <Icons.ArrowLeft className="w-5 h-5" /> <span>Dashboard</span> 
           </button> 
           
           <h1 className="text-2xl font-bold dark:text-white text-gray-900 drop-shadow-md">My Error Log</h1> 
           <div className="w-24"></div> 
       </div> 

       {/* 主体 */} 
       <div className="flex-1 flex pt-24 pb-8 px-4 md:px-12 gap-6 overflow-hidden"> 
           
           <div className="flex-1 flex flex-col min-w-0"> 
               {/* 筛选栏 */} 
               <div className="mb-6 flex items-center gap-3 overflow-x-auto custom-scrollbar pb-2 shrink-0"> 
                   <div className="flex items-center gap-2 px-3 py-2 bg-white/20 dark:bg-black/20 rounded-xl backdrop-blur-sm mr-2"> 
                       <Icons.Filter className="w-4 h-4 opacity-60" /> 
                       <span className="text-xs font-bold opacity-60">FILTER</span> 
                   </div> 
                   {allTags.slice(0, 8).map(tag => ( 
                       <button 
                           key={tag} 
                           onClick={() => setFilter(tag)} 
                           className={`px-4 py-2 rounded-full text-xs font-bold transition-all shadow-sm whitespace-nowrap 
                               ${filter === tag 
                               ? 'bg-blue-500 text-white shadow-blue-500/30 scale-105' 
                               : 'bg-white/60 dark:bg-slate-800/60 hover:bg-white dark:hover:bg-slate-700'}`} 
                       > 
                           {tag} 
                       </button> 
                   ))} 
               </div> 

               {/* 瀑布流卡片区域 */} 
               <div className="flex-1 overflow-y-auto custom-scrollbar pr-2"> 
                   <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6"> 
                       <AnimatePresence> 
                           {filteredMistakes.map((item) => ( 
                               // ✅ 使用新组件 MistakeCard 
                               <MistakeCard key={item.id} data={item} /> 
                           ))} 
                       </AnimatePresence> 
                   </div> 
                   
                   {filteredMistakes.length === 0 && ( 
                       <div className="h-64 flex flex-col items-center justify-center opacity-50"> 
                           <p className="text-xl font-bold">No mistakes found.</p> 
                           <p className="text-sm">Keep practicing!</p> 
                       </div> 
                   )} 
                   <div className="h-20"></div> 
               </div> 
           </div> 

           <AIAssistant isOpen={aiOpen} /> 
       </div> 
    </div> 
  ); 
}; 
export default MistakesPage;