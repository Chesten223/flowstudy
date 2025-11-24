import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaTrash, FaCircleExclamation } from "react-icons/fa6";
import axios from "axios";
import GlassCard from "../components/GlassCard";
import AIAssistant from "../components/AIAssistant";

const MistakesPage = () => {
  const navigate = useNavigate();
  const [mistakes, setMistakes] = useState([]);

  useEffect(() => {
    const fetchMistakes = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/mistakes");
        setMistakes(res.data);
      } catch (error) { console.error(error); }
    };
    fetchMistakes();
  }, []);

  return (
    // 🔥 统一修正
    <div className="min-h-screen p-6 font-sans relative" style={{ paddingTop: '12vh' }}>
       
       <div className="max-w-4xl mx-auto flex items-center gap-4 mb-8">
           <button onClick={() => navigate('/')} className="p-2 rounded-full dark:bg-white/10 bg-black/5 hover:bg-black/10 dark:hover:bg-white/20 transition dark:text-white text-gray-800">
               <FaArrowLeft />
           </button>
           <h1 className="text-3xl font-bold dark:text-white text-gray-800">我的错题本</h1>
           <span className="px-3 py-1 bg-red-500/20 text-red-500 rounded-full text-xs font-bold">
               {mistakes.length} 题待复习
           </span>
       </div>

       <div className="max-w-4xl mx-auto grid gap-6 pb-10">
           {mistakes.length === 0 ? (
               <div className="text-center py-20 dark:text-gray-500 text-gray-400">
                   <FaCircleExclamation className="text-4xl mx-auto mb-4 opacity-30" />
                   <p>目前没有错题，太棒了！</p>
               </div>
           ) : (
               mistakes.map((item, idx) => (
                   <GlassCard key={idx} className="p-6 border-l-4 border-l-red-500" delay={idx * 0.05}>
                       <div className="flex justify-between items-start mb-4">
                           <span className="text-xs dark:bg-white/10 bg-gray-200 dark:text-gray-300 text-gray-600 px-2 py-1 rounded">{item.type}</span>
                           <FaTrash className="dark:text-gray-600 text-gray-400 hover:text-red-400 cursor-pointer transition" />
                       </div>
                       <h3 className="text-xl font-bold mb-4 dark:text-white text-gray-900">{item.question}</h3>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                           {item.options.map((opt, optIdx) => {
                               let style = "dark:bg-white/5 bg-gray-50 border border-transparent dark:text-gray-400 text-gray-600";
                               if (optIdx === item.answer) style = "bg-green-500/20 text-green-600 dark:text-green-300 border-green-500/30";
                               if (optIdx === item.user_selected && optIdx !== item.answer) style = "bg-red-500/20 text-red-600 dark:text-red-300 border-red-500/30";
                               return (<div key={optIdx} className={`p-3 rounded-lg text-sm ${style}`}>{String.fromCharCode(65 + optIdx)}. {opt}</div>)
                           })}
                       </div>
                       <div className="mt-4 pt-4 border-t dark:border-white/10 border-gray-200 text-xs dark:text-gray-500 text-gray-400 flex justify-end gap-4">
                           <span>你的选择: <b className="text-red-500">{String.fromCharCode(65 + item.user_selected)}</b></span>
                           <span>正确答案: <b className="text-green-500">{String.fromCharCode(65 + item.answer)}</b></span>
                       </div>
                   </GlassCard>
               ))
           )}
       </div>
       <AIAssistant />
    </div>
  );
};
export default MistakesPage;