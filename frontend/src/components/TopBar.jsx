import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";

// --- 纯手写 SVG 图标 (保持不变) ---
const Icons = {
  Stopwatch: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 000-1.5h-3.75V6z" clipRule="evenodd" /></svg>,
  Pause: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3"><path fillRule="evenodd" d="M6.75 5.25a.75.75 0 01.75-.75H9a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H7.5a.75.75 0 01-.75-.75V5.25zm7.5 0A.75.75 0 0115 4.5h1.5a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H15a.75.75 0 01-.75-.75V5.25z" clipRule="evenodd" /></svg>,
  Play: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className || "w-3 h-3"}><path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" /></svg>,
  Backward: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M9.195 18.44c1.25.713 2.805-.19 2.805-1.629v-2.34l6.945 3.968c1.25.714 2.805-.188 2.805-1.628V8.688c0-1.44-1.555-2.342-2.805-1.628L12 11.03v-2.34c0-1.44-1.555-2.343-2.805-1.629l-7.108 4.062c-1.26.72-1.26 2.536 0 3.256l7.108 4.061z" /></svg>,
  Forward: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M5.055 7.06c-1.25-.714-2.805.189-2.805 1.628v8.123c0 1.44 1.555 2.342 2.805 1.628L12 14.471v2.34c0 1.44 1.555 2.342 2.805 1.628l7.108-4.061c1.26-.72 1.26-2.536 0-3.256L14.805 7.06C13.555 6.346 12 7.25 12 8.688v2.34L5.055 7.06z" /></svg>,
  VolumeHigh: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 001.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06zM18.584 5.106a.75.75 0 011.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 11-1.06-1.06 8.25 8.25 0 000-11.668.75.75 0 010-1.06z" /><path d="M15.932 7.757a.75.75 0 011.061 0 6 6 0 010 8.486.75.75 0 01-1.06-1.061 4.5 4.5 0 000-6.364.75.75 0 010-1.06z" /></svg>,
  VolumeXmark: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 001.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06zM17.78 9.22a.75.75 0 10-1.06 1.06L18.44 12l-1.72 1.72a.75.75 0 101.06 1.06l1.72-1.72 1.72 1.72a.75.75 0 101.06-1.06L20.56 12l1.72-1.72a.75.75 0 10-1.06-1.06l-1.72 1.72-1.72-1.72z" /></svg>,
  Gear: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M11.078 2.25c-.917 0-1.699.663-1.85 1.567l-.091.549a.798.798 0 01-.517.608 7.45 7.45 0 00-.478.198.798.798 0 01-.796-.064l-.453-.324a1.875 1.875 0 00-2.416.2l-.043.044a1.875 1.875 0 00-.205 2.415l.323.452a.798.798 0 01.064.796 7.448 7.448 0 00-.198.478.798.798 0 01-.608.517l-.55.092a1.875 1.875 0 00-1.566 1.849v.06c0 .916.663 1.699 1.567 1.85l.549.091c.281.047.508.25.608.517.06.162.127.321.198.478a.798.798 0 01-.064.796l-.324.453a1.875 1.875 0 00.2 2.416l.044.043a1.875 1.875 0 002.415.205l.452-.323a.798.798 0 01.796-.064c.157.071.316.137.478.198.267.1.47.327.517.608l.092.55c.15.903.932 1.566 1.849 1.566h.06c.916 0 1.699-.663 1.85-1.567l.091-.549a.798.798 0 01.517-.608c.162-.06.321-.127.478-.198a.798.798 0 01.796.064l.453.324a1.875 1.875 0 002.416-.2l.043-.044a1.875 1.875 0 00-2.415-.205l-.452.323a.798.798 0 01-.796.064 7.462 7.462 0 00-.478-.198.798.798 0 01-.608-.517l-.092-.55a1.875 1.875 0 00-1.849-1.566h-.06zM12 15a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" /></svg>,
  Palette: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm14.024-.983a1.125 1.125 0 010 1.966h-5.69c-.309 0-.542-.29-.459-.587l1.07-3.745a1.125 1.125 0 012.296 0l1.07 3.745c.083.297-.15.587-.459.587h-.455M12 6a2.25 2.25 0 00-2.25 2.25v.094c0 .534.13.943.233 1.226.167.458.36.815.516 1.103.13.24.242.449.242.683 0 .234-.112.443-.242.683-.156.288-.35.645-.516 1.103-.103.283-.233.692-.233 1.226v.094A2.25 2.25 0 0012 18h.75a2.25 2.25 0 002.25-2.25v-.094c0-.534-.13-.943-.233-1.226-.167-.458-.36-.815-.516-1.103-.13-.24-.242-.449-.242-.683 0-.234.112-.443.242-.683.156-.288.35-.645.516-1.103.103-.283.233-.692.233-1.226V9.75A2.25 2.25 0 0012.75 6H12z" clipRule="evenodd" /></svg>,
  Xmark: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 01-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z" clipRule="evenodd" /></svg>,
  Sun: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z" /></svg>,
  Moon: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M9.528 1.718a.75.75 0 01.162.819A8.97 8.97 0 009 6a9 9 0 009 9 8.97 8.97 0 003.463-.69.75.75 0 01.981.98 10.503 10.503 0 01-9.694 6.46c-5.799 0-10.5-4.701-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 01.818.162z" clipRule="evenodd" /></svg>,
};

const TopBar = () => {
  const [show, setShow] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const { isDark, setIsDark, bgOptions, changeBackground } = useTheme();

  // 倒计时 & 音乐逻辑
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef(new Audio("https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3"));

  useEffect(() => {
    let interval = null;
    if (isTimerRunning && timeLeft > 0) interval = setInterval(() => setTimeLeft(p => p - 1), 1000);
    else if (timeLeft === 0) { setIsTimerRunning(false); alert("Time is up!"); setTimeLeft(25*60); }
    return () => clearInterval(interval);
  }, [isTimerRunning, timeLeft]);

  const toggleMusic = () => {
      if(isPlaying) audioRef.current.pause(); else audioRef.current.play().catch(e=>{});
      setIsPlaying(!isPlaying);
  }

  return (
    <>
    <div className="fixed top-0 left-0 w-full h-[21px] z-[90] flex justify-center group pointer-events-none">
      <div 
        className="w-[60%] h-full pointer-events-auto flex justify-center"
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => { setShow(false); setShowSettings(false); }}
      >
        <AnimatePresence>
          {show && !showSettings && (
            <motion.div 
              initial={{ y: -100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -100, opacity: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 22 }}
              className="absolute top-0 w-full md:w-[800px] h-20 
                         dark:bg-black/80 bg-white/80 backdrop-blur-2xl 
                         border-b border-x dark:border-white/10 border-white/40 
                         dark:text-white text-gray-800
                         rounded-b-3xl flex items-center justify-between px-10 shadow-2xl z-[91]"
            >
              {/* 番茄钟 */}
              <div className="flex items-center gap-3">
                <button 
                    onClick={() => setIsTimerRunning(!isTimerRunning)}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition shadow-lg
                    ${isTimerRunning ? 'bg-pink-500 text-white shadow-pink-500/40' : 'dark:bg-white/10 bg-white/50 text-pink-500'}`}
                >
                   {isTimerRunning ? <Icons.Pause /> : <Icons.Stopwatch />}
                </button>
                <div className="flex flex-col cursor-pointer select-none" onClick={()=>{setIsTimerRunning(false); setTimeLeft(25*60);}}>
                    <div className="font-mono text-lg font-black tracking-wider dark:text-white text-gray-800 drop-shadow-sm">
                        {`${Math.floor(timeLeft / 60).toString().padStart(2, '0')}:${(timeLeft % 60).toString().padStart(2, '0')}`}
                    </div>
                </div>
              </div>

              {/* 音乐 */}
              <div className="flex items-center gap-4 text-lg">
                 <span className="cursor-pointer hover:scale-110 transition opacity-70 hover:opacity-100"><Icons.Backward /></span>
                 <button onClick={toggleMusic} className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-lg hover:scale-105 transition shadow-blue-500/30">
                    {isPlaying ? <Icons.Pause /> : <Icons.Play className="ml-0.5 w-3 h-3" />}
                 </button>
                 <span className="cursor-pointer hover:scale-110 transition opacity-70 hover:opacity-100"><Icons.Forward /></span>
              </div>

              {/* 设置入口 */}
              <div className="flex items-center gap-3 relative">
                  <button onClick={() => {audioRef.current.muted = !isMuted; setIsMuted(!isMuted)}} className="opacity-70 hover:opacity-100 transition">
                      {isMuted ? <Icons.VolumeXmark /> : <Icons.VolumeHigh />}
                  </button>
                  <div className="w-px h-4 bg-current opacity-20 mx-1"></div>
                  <button 
                    onClick={() => setShowSettings(true)} 
                    className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition"
                  >
                    <Icons.Gear />
                  </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {!showSettings && (
             <div className="absolute bottom-2 w-24 h-1 bg-gray-400/30 dark:bg-white/20 backdrop-blur rounded-full transition-all duration-300 group-hover:opacity-0 shadow-sm" />
        )}
      </div>
    </div>

    {/* --- 全屏设置弹窗 (保持不变) --- */}
    <AnimatePresence>
      {showSettings && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowSettings(false)}
                className="absolute inset-0 bg-black/40 backdrop-blur-md"
            />
            <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="relative w-full max-w-2xl dark:bg-gray-900/80 bg-white/80 backdrop-blur-2xl border dark:border-white/10 border-white/50 rounded-3xl shadow-2xl overflow-hidden"
            >
                <div className="p-6 border-b dark:border-white/10 border-gray-200 flex justify-between items-center">
                    <h2 className="text-2xl font-bold flex items-center gap-3 dark:text-white text-gray-800">
                        <Icons.Palette className="text-blue-500" /> 个性化设置
                    </h2>
                    <button onClick={() => setShowSettings(false)} className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center hover:bg-red-500 hover:text-white transition"><Icons.Xmark /></button>
                </div>
                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider opacity-50 mb-4 dark:text-white text-gray-800">UI 主题</h3>
                        <div className="space-y-3">
                            <button onClick={() => setIsDark(false)} className={`w-full p-4 rounded-xl border flex items-center gap-4 transition-all ${!isDark ? 'bg-blue-50 border-blue-500 text-blue-700 ring-2 ring-blue-500/20' : 'border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 dark:text-gray-300'}`}>
                                <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center"><Icons.Sun /></div>
                                <div className="text-left"><div className="font-bold">浅色模式 (Light)</div><div className="text-xs opacity-70">清爽明亮，适合白天</div></div>
                            </button>
                            <button onClick={() => setIsDark(true)} className={`w-full p-4 rounded-xl border flex items-center gap-4 transition-all ${isDark ? 'bg-gray-800 border-purple-500 text-white ring-2 ring-purple-500/20' : 'border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 text-gray-600'}`}>
                                <div className="w-10 h-10 rounded-full bg-purple-900/50 text-purple-400 flex items-center justify-center"><Icons.Moon /></div>
                                <div className="text-left"><div className="font-bold">深色模式 (Dark)</div><div className="text-xs opacity-70">深邃护眼，适合夜晚</div></div>
                            </button>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider opacity-50 mb-4 dark:text-white text-gray-800">沉浸式壁纸</h3>
                        <div className="grid grid-cols-2 gap-3">
                            {bgOptions.map((opt, idx) => (
                                <button key={idx} onClick={() => changeBackground(opt)} className="aspect-video rounded-lg border-2 border-transparent hover:border-blue-500 transition relative overflow-hidden shadow-sm hover:shadow-xl group" style={{ background: opt.value.includes('url') ? opt.value : opt.value, backgroundSize: 'cover' }}>
                                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition"/>
                                    <span className="absolute bottom-1 left-2 text-[10px] text-white font-bold shadow-black drop-shadow-md opacity-80">{opt.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
      )}
    </AnimatePresence>
    </>
  );
};

export default TopBar;