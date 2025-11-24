import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaClock, FaCheck, FaXmark, FaSpinner } from "react-icons/fa6";
import axios from "axios";

const QuizPage = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isFinished, setIsFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [wrongQuestions, setWrongQuestions] = useState([]);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/quiz");
        setQuestions(res.data);
        setLoading(false);
      } catch (error) { setLoading(false); }
    };
    fetchQuestions();
  }, []);

  const submitMistakes = async (mistakes) => {
    if (mistakes.length === 0) return;
    try { await axios.post("http://localhost:8000/api/mistakes", mistakes); } catch (e) {}
  };

  const handleOptionClick = (index) => {
    if (selectedOption !== null) return;
    setSelectedOption(index);
    const currentQuestionObj = questions[currentQ];
    if (index === currentQuestionObj.answer) {
      setScore(prev => prev + 1);
    } else {
      setWrongQuestions(prev => [...prev, { ...currentQuestionObj, user_selected: index }]);
    }
    setTimeout(() => {
      if (currentQ < questions.length - 1) {
        setCurrentQ(curr => curr + 1);
        setSelectedOption(null);
      } else {
        setIsFinished(true);
      }
    }, 1000);
  };

  useEffect(() => {
    if (isFinished && wrongQuestions.length > 0) submitMistakes(wrongQuestions);
  }, [isFinished]);

  // Loading 态
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
        <FaSpinner className="animate-spin text-4xl text-blue-500" />
    </div>
  );
  if (questions.length === 0) return <div className="p-10 text-center">暂无题目</div>;

  return (
    // ⚠️ 关键：这里没有写死的背景色，但加了一个 backdrop-blur 和 bg-black/40 保证文字可读性
    <div className="min-h-screen font-sans relative flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm transition-colors duration-500">
      
      {/* 顶部 */}
      <div className="absolute top-28 left-0 w-full px-8 flex justify-between items-center z-40">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-gray-300 hover:text-white transition bg-black/20 px-4 py-2 rounded-full">
          <FaArrowLeft /> <span className="hidden md:inline">退出</span>
        </button>
        <div className="flex items-center gap-2 font-mono text-xl text-white drop-shadow-md">
          <FaClock className="text-blue-400" /> 专注模式
        </div>
        <div className="text-white/60 font-mono bg-black/20 px-3 py-1 rounded-full">
          {currentQ + 1} / <span className="text-white">{questions.length}</span>
        </div>
      </div>

      <div className="w-full max-w-3xl px-6 mt-10">
        {!isFinished ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQ}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-12">
                <span className="inline-block bg-blue-500 text-white text-xs px-3 py-1 rounded-full mb-4 shadow-lg shadow-blue-500/30">
                  {questions[currentQ].type}
                </span>
                <h2 className="text-3xl md:text-4xl font-bold leading-tight text-white drop-shadow-lg">
                  {questions[currentQ].question}
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {questions[currentQ].options.map((opt, idx) => {
                  let bgClass = "bg-white/10 hover:bg-white/20 border-white/10 text-white";
                  let icon = null;
                  if (selectedOption !== null) {
                    if (idx === questions[currentQ].answer) {
                      bgClass = "bg-green-500 text-white border-green-500 shadow-lg shadow-green-500/40"; 
                      icon = <FaCheck />;
                    } else if (idx === selectedOption) {
                      bgClass = "bg-red-500 text-white border-red-500 shadow-lg shadow-red-500/40";
                      icon = <FaXmark />;
                    } else { bgClass = "opacity-30 bg-black/20"; }
                  }
                  return (
                    <motion.button
                      key={idx}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleOptionClick(idx)}
                      className={`relative w-full p-6 rounded-2xl text-left text-lg font-medium border transition-all duration-300 flex justify-between items-center backdrop-blur-md ${bgClass}`}
                    >
                      <span className="flex items-center gap-4">
                        <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm font-mono">{String.fromCharCode(65 + idx)}</span>
                        {opt}
                      </span>
                      {icon}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        ) : (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white/10 backdrop-blur-2xl border border-white/20 p-12 rounded-3xl text-center max-w-md mx-auto shadow-2xl text-white"
          >
            <div className="text-6xl mb-6 animate-bounce">🎉</div>
            <h2 className="text-3xl font-bold mb-2">练习完成!</h2>
            <div className="text-7xl font-bold font-mono text-blue-400 mb-8 drop-shadow-lg">
              {score} <span className="text-2xl text-gray-300">/ {questions.length}</span>
            </div>
            <div className="flex gap-4 justify-center">
              <button onClick={() => window.location.reload()} className="px-6 py-3 rounded-xl bg-white/20 hover:bg-white/30 transition">再练一组</button>
              <button onClick={() => navigate('/')} className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 transition shadow-lg">返回主页</button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default QuizPage;