import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";

// --- 图标定义 (保持不变) ---
const Icons = {
  Xmark: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 01-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z" clipRule="evenodd" /></svg>,
  Palette: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm14.024-.983a1.125 1.125 0 010 1.966h-5.69c-.309 0-.542-.29-.459-.587l1.07-3.745a1.125 1.125 0 012.296 0l1.07 3.745c.083.297-.15.587-.459.587h-.455M12 6a2.25 2.25 0 00-2.25 2.25v.094c0 .534.13.943.233 1.226.167.458.36.815.516 1.103.13.24.242.449.242.683 0 .234-.112.443-.242.683-.156.288-.35.645-.516 1.103-.103.283-.233.692-.233 1.226v.094A2.25 2.25 0 0012 18h.75a2.25 2.25 0 002.25-2.25v-.094c0-.534-.13-.943-.233-1.226-.167-.458-.36-.815-.516-1.103-.13-.24-.242-.449-.242-.683 0-.234.112-.443.242-.683.156-.288.35-.645.516-1.103.103-.283.233-.692.233-1.226V9.75A2.25 2.25 0 0012.75 6H12z" clipRule="evenodd" /></svg>,
  User: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" /></svg>,
  Clock: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 000-1.5h-3.75V6z" clipRule="evenodd" /></svg>,
  Type: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M2.273 5.625A4.483 4.483 0 015.25 4.5h13.5c1.141 0 2.183.425 2.977 1.125A3 3 0 0018.75 3H5.25a3 3 0 00-2.977 2.625zM2.273 8.625A4.483 4.483 0 015.25 7.5h13.5c1.141 0 2.183.425 2.977 1.125A3 3 0 0018.75 6H5.25a3 3 0 00-2.977 2.625zM5.25 9a3 3 0 00-3 3v2.25a3 3 0 003 3h13.5a3 3 0 003-3V12a3 3 0 00-3-3H5.25zM2.25 17.25a3 3 0 013-3h13.5a3 3 0 013 3v2.25a3 3 0 01-3 3H5.25a3 3 0 01-3-3v-2.25z" /></svg>,
  Database: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M21 6.375c0 2.692-4.03 4.875-9 4.875S3 9.067 3 6.375 7.03 1.5 12 1.5s9 2.183 9 4.875zM21 11.625c0 2.692-4.03 4.875-9 4.875s-9-2.183-9-4.875v-3.375c2.474 1.527 5.62 2.381 9 2.381s6.526-.854 9-2.381v3.375zM21 16.875c0 2.692-4.03 4.875-9 4.875s-9-2.183-9-4.875v-3.375c2.474 1.527 5.62 2.381 9 2.381s6.526-.854 9-2.381v3.375z" /></svg>,
  Sun: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z" /></svg>,
  Moon: ({className}) => <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M9.528 1.718a.75.75 0 01.162.819A8.97 8.97 0 009 6a9 9 0 009 9 8.97 8.97 0 003.463-.69.75.75 0 01.981.98 10.503 10.503 0 01-9.694 6.46c-5.799 0-10.5-4.701-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 01.818.162z" clipRule="evenodd" /></svg>,
};

const SettingsModal = () => {
  // --- [Step 2.1] 接入大脑：获取所有全局状态 ---
  const { 
      showSettings, setShowSettings, 
      isDark, setIsDark, bgOptions, changeBackground,
      profile, setProfile,                 // 获取个人资料状态
      focusSettings, setFocusSettings,     // 获取专注设置状态
      editorSettings, setEditorSettings    // 获取编辑器设置状态
  } = useTheme();
  
  const [activeTab, setActiveTab] = useState("theme");

  const tabs = [
    { id: "profile", name: "通用", icon: Icons.User },
    { id: "focus", name: "专注", icon: Icons.Clock },
    { id: "editor", name: "编辑器", icon: Icons.Type },
    { id: "theme", name: "主题", icon: Icons.Palette },
    { id: "data", name: "数据", icon: Icons.Database },
  ];

  return (
    <AnimatePresence>
      {showSettings && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowSettings(false)}
                className="absolute inset-0 bg-black/40 backdrop-blur-md"
            />
            
            <motion.div 
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 20 }}
                transition={{ type: "spring", bounce: 0.3 }}
                className="relative w-full max-w-4xl h-[600px] flex overflow-hidden
                           dark:bg-[#1a1a1a]/95 bg-white/95 backdrop-blur-2xl 
                           border dark:border-white/10 border-white/50 rounded-3xl shadow-2xl"
            >
                {/* 侧边栏 */}
                <div className="w-64 shrink-0 border-r dark:border-white/10 border-gray-200 p-6 flex flex-col bg-gray-50/50 dark:bg-black/20">
                    <h2 className="text-2xl font-bold mb-8 flex items-center gap-2 dark:text-white text-gray-800 tracking-tight">Settings</h2>
                    <div className="space-y-2 flex-1">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-200 ${
                                    activeTab === tab.id 
                                    ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30' 
                                    : 'text-gray-500 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/5'
                                }`}
                            >
                                <tab.icon className="w-5 h-5" />
                                {tab.name}
                            </button>
                        ))}
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-600 text-center font-mono">v1.0.0 FlowStudy</div>
                </div>

                {/* 右侧内容 */}
                <div className="flex-1 flex flex-col min-w-0">
                    <div className="h-16 flex items-center justify-end px-6 shrink-0">
                        <button onClick={() => setShowSettings(false)} className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors group">
                            <Icons.Xmark className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto px-10 pb-10 custom-scrollbar">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-8"
                            >
                                {/* --- [Step 2.2] 激活：个人资料 --- */}
                                {activeTab === 'profile' && (
                                    <>
                                        <h3 className="text-3xl font-bold dark:text-white text-gray-900">个人资料</h3>
                                        <div className="flex items-center gap-6 p-6 rounded-2xl bg-gray-50 dark:bg-white/5 border dark:border-white/5">
                                            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 shadow-xl overflow-hidden cursor-pointer hover:opacity-80 transition" onClick={() => setProfile({...profile, avatar: Math.random().toString(36)})}>
                                                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.avatar}`} alt="avatar" />
                                            </div>
                                            <div className="flex-1">
                                                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Display Name</label>
                                                <input 
                                                    type="text" 
                                                    value={profile.name} // ✅ 绑定: 名字
                                                    onChange={(e) => setProfile({...profile, name: e.target.value})} // ✅ 更新: 名字
                                                    className="w-full bg-transparent border-b border-gray-300 dark:border-white/10 py-2 text-xl font-bold dark:text-white focus:outline-none focus:border-blue-500 transition-colors" 
                                                />
                                            </div>
                                        </div>
                                    </>
                                )}

                                {/* --- [Step 2.2] 激活：专注设置 --- */}
                                {activeTab === 'focus' && (
                                    <>
                                        <h3 className="text-3xl font-bold dark:text-white text-gray-900">专注定时器</h3>
                                        <div className="space-y-6">
                                            <div>
                                                <div className="flex justify-between mb-2">
                                                    <label className="font-bold dark:text-gray-300">专注时长</label>
                                                    <span className="font-mono text-blue-500 font-bold">{focusSettings.duration} min</span>
                                                </div>
                                                <input 
                                                    type="range" min="1" max="60" step="1" 
                                                    value={focusSettings.duration} // ✅ 绑定: 时长
                                                    onChange={(e) => setFocusSettings({...focusSettings, duration: parseInt(e.target.value)})} // ✅ 更新
                                                    className="w-full h-2 bg-gray-200 dark:bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-500" 
                                                />
                                            </div>
                                            <div 
                                                className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-white/5 cursor-pointer hover:bg-black/5 dark:hover:bg-white/10 transition"
                                                onClick={() => setFocusSettings({...focusSettings, autoBreak: !focusSettings.autoBreak})} // ✅ 更新: 开关
                                            >
                                                <div>
                                                    <div className="font-bold dark:text-white">自动休息</div>
                                                    <div className="text-xs text-gray-500">专注结束后自动进入休息倒计时</div>
                                                </div>
                                                <div className={`w-12 h-6 rounded-full relative transition-colors ${focusSettings.autoBreak ? 'bg-blue-500' : 'bg-gray-300 dark:bg-white/20'}`}>
                                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${focusSettings.autoBreak ? 'right-1' : 'left-1'}`}></div>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {/* --- [Step 2.3] 激活：编辑器设置 --- */}
                                {activeTab === 'editor' && (
                                    <>
                                        <h3 className="text-3xl font-bold dark:text-white text-gray-900">编辑器</h3>
                                        <div className="space-y-6">
                                            <div>
                                                <div className="flex justify-between mb-2">
                                                    <label className="font-bold dark:text-gray-300">字体大小</label>
                                                    <span className="font-mono text-blue-500 font-bold">{editorSettings.fontSize}px</span>
                                                </div>
                                                <input 
                                                    type="range" min="12" max="32" step="1" 
                                                    value={editorSettings.fontSize} // ✅ 绑定: 字号
                                                    onChange={(e) => setEditorSettings({...editorSettings, fontSize: parseInt(e.target.value)})} // ✅ 更新
                                                    className="w-full h-2 bg-gray-200 dark:bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-500" 
                                                />
                                            </div>
                                            <div className="grid grid-cols-3 gap-3">
                                                {['Sans', 'Serif', 'Mono'].map(font => (
                                                    <button 
                                                        key={font} 
                                                        onClick={() => setEditorSettings({...editorSettings, fontFamily: font})} // ✅ 更新: 字体
                                                        className={`p-3 rounded-xl border dark:border-white/10 font-bold text-sm transition-colors ${
                                                            editorSettings.fontFamily === font 
                                                            ? 'bg-blue-500 text-white border-blue-500' 
                                                            : 'bg-gray-50 dark:bg-white/5 dark:text-white hover:border-blue-500'
                                                        }`}
                                                    >
                                                        {font}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                )}

                                {/* --- 主题设置 (已激活) --- */}
                                {activeTab === 'theme' && (
                                    <>
                                        <h3 className="text-3xl font-bold dark:text-white text-gray-900">外观 & 主题</h3>
                                        <div className="space-y-8">
                                            <div>
                                                <h4 className="text-sm font-bold uppercase tracking-wider opacity-50 mb-4 dark:text-white text-gray-800">色彩模式</h4>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <button onClick={() => setIsDark(false)} className={`p-4 rounded-2xl border flex items-center gap-4 transition-all ${!isDark ? 'bg-blue-50 border-blue-500 text-blue-700 ring-2 ring-blue-500/20' : 'border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 dark:text-gray-300'}`}>
                                                        <Icons.Sun className="w-6 h-6" /> <span className="font-bold">Light</span>
                                                    </button>
                                                    <button onClick={() => setIsDark(true)} className={`p-4 rounded-2xl border flex items-center gap-4 transition-all ${isDark ? 'bg-gray-800 border-purple-500 text-white ring-2 ring-purple-500/20' : 'border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 text-gray-600'}`}>
                                                        <Icons.Moon className="w-6 h-6" /> <span className="font-bold">Dark</span>
                                                    </button>
                                                </div>
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-bold uppercase tracking-wider opacity-50 mb-4 dark:text-white text-gray-800">沉浸式壁纸</h4>
                                                <div className="grid grid-cols-3 gap-3">
                                                    {bgOptions.map((opt, idx) => (
                                                        <button key={idx} onClick={() => changeBackground(opt)} className="aspect-video rounded-xl border-2 border-transparent hover:border-blue-500 transition relative overflow-hidden shadow-sm hover:shadow-xl group" style={{ background: opt.value.includes('url') ? opt.value : opt.value, backgroundSize: 'cover' }}>
                                                            <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition"/>
                                                            <span className="absolute bottom-1 left-2 text-[10px] text-white font-bold shadow-black drop-shadow-md opacity-80">{opt.name}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {/* --- [Step 2.3] 激活：数据管理 --- */}
                                {activeTab === 'data' && (
                                    <>
                                        <h3 className="text-3xl font-bold dark:text-white text-gray-900">数据管理</h3>
                                        <div className="p-6 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20">
                                            <h4 className="text-red-600 dark:text-red-400 font-bold mb-2">危险区域</h4>
                                            <p className="text-sm text-red-500/80 mb-4">重置将清空所有本地缓存和配置，此操作无法撤销。</p>
                                            <div className="flex gap-4">
                                                <button onClick={() => alert("功能开发中...")} className="px-4 py-2 bg-white dark:bg-black/20 text-red-500 font-bold rounded-lg border border-red-200 dark:border-red-500/30 text-sm hover:bg-red-50 transition">导出数据</button>
                                                <button onClick={() => { localStorage.clear(); window.location.reload(); }} className="px-4 py-2 bg-red-500 text-white font-bold rounded-lg text-sm hover:bg-red-600 shadow-lg shadow-red-500/30 transition">重置应用</button>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SettingsModal;