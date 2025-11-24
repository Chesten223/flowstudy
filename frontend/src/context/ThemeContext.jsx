import { createContext, useState, useEffect, useContext } from "react";

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  // 默认暗黑模式
  const [isDark, setIsDark] = useState(true);
  
  // 背景配置：可以是 CSS 渐变，也可以是图片 URL
  const [background, setBackground] = useState("radial-gradient(circle at top left, #1e1b4b, #1a1a1a)");

  // 预设背景选项
  const bgOptions = [
    { name: "深邃暗夜", value: "radial-gradient(circle at top left, #1e1b4b, #1a1a1a)", type: "dark" },
    { name: "清晨微光", value: "linear-gradient(to top, #dfe9f3 0%, white 100%)", type: "light" },
    { name: "赛博紫光", value: "linear-gradient(to right, #240b36, #c31432)", type: "dark" },
    { name: "山川 (图)", value: "url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')", type: "image" },
    { name: "极简灰 (图)", value: "url('https://images.unsplash.com/photo-1449247709967-d4461a6a6103?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')", type: "image" },
  ];

  // 监听 isDark 变化，给 html 标签加 class，实现 Tailwind 自动切换
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // 切换背景的同时，智能判断应该切到亮色还是暗色模式
  const changeBackground = (option) => {
      setBackground(option.value);
      if (option.type === 'light') setIsDark(false);
      else if (option.type === 'dark') setIsDark(true);
      // 图片类型保持当前模式，或者你可以自己定义
  };

  return (
    <ThemeContext.Provider value={{ isDark, setIsDark, background, setBackground, bgOptions, changeBackground }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);