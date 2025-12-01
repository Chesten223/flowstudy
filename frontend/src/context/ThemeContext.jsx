import { createContext, useState, useEffect, useContext } from "react";

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  // 1. 基础状态 (从 localStorage 读取，如果没有则使用默认值)
  const [isDark, setIsDark] = useState(() => JSON.parse(localStorage.getItem('isDark')) ?? true);
  const [background, setBackground] = useState(() => localStorage.getItem('background') || "radial-gradient(circle at top left, #1e1b4b, #1a1a1a)");
  
  // 2. 设置弹窗开关
  const [showSettings, setShowSettings] = useState(false);

  // 3. ✨ 新增：个人资料状态
  const [profile, setProfile] = useState(() => JSON.parse(localStorage.getItem('profile')) || {
    name: "Alex",
    avatar: "Felix" // DiceBear seed
  });

  // 4. ✨ 新增：专注设置状态
  const [focusSettings, setFocusSettings] = useState(() => JSON.parse(localStorage.getItem('focusSettings')) || {
    duration: 25, // 分钟
    autoBreak: false,
    volume: 50
  });

  // 5. ✨ 新增：编辑器设置状态
  const [editorSettings, setEditorSettings] = useState(() => JSON.parse(localStorage.getItem('editorSettings')) || {
    fontSize: 16,
    fontFamily: 'Sans' // 'Sans', 'Serif', 'Mono'
  });

  // --- 预设背景选项 ---
  const bgOptions = [
    { name: "深邃暗夜", value: "radial-gradient(circle at top left, #1e1b4b, #1a1a1a)", type: "dark" },
    { name: "清晨微光", value: "linear-gradient(to top, #dfe9f3 0%, white 100%)", type: "light" },
    { name: "赛博紫光", value: "linear-gradient(to right, #240b36, #c31432)", type: "dark" },
    { name: "山川 (图)", value: "url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')", type: "image" },
    { name: "极简灰 (图)", value: "url('https://images.unsplash.com/photo-1449247709967-d4461a6a6103?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')", type: "image" },
  ];

  // --- 持久化逻辑 (监听状态变化，存入 LocalStorage) ---
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) root.classList.add('dark'); else root.classList.remove('dark');
    localStorage.setItem('isDark', JSON.stringify(isDark));
  }, [isDark]);

  useEffect(() => { localStorage.setItem('background', background); }, [background]);
  useEffect(() => { localStorage.setItem('profile', JSON.stringify(profile)); }, [profile]);
  useEffect(() => { localStorage.setItem('focusSettings', JSON.stringify(focusSettings)); }, [focusSettings]);
  useEffect(() => { localStorage.setItem('editorSettings', JSON.stringify(editorSettings)); }, [editorSettings]);

  const changeBackground = (option) => {
      setBackground(option.value);
      if (option.type === 'light') setIsDark(false);
      else if (option.type === 'dark') setIsDark(true);
  };

  return (
    <ThemeContext.Provider value={{ 
        isDark, setIsDark, 
        background, setBackground, 
        bgOptions, changeBackground,
        showSettings, setShowSettings,
        profile, setProfile,           // 导出个人资料
        focusSettings, setFocusSettings, // 导出专注设置
        editorSettings, setEditorSettings // 导出编辑器设置
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);