import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import QuizPage from "./pages/QuizPage";

import NotesPage from "./pages/NotesPage";
import MistakeVaultPage from "./pages/MistakeVaultPage";
import AnkiPage from "./pages/AnkiPage";
import TopBar from "./components/TopBar";
import SettingsModal from "./components/SettingsModal";
import { ThemeProvider, useTheme } from "./context/ThemeContext";

const AppContent = () => {
  const { background, isDark } = useTheme();

  return (
    <div 
        className="min-h-screen transition-all duration-700 ease-in-out relative"
        style={{ 
            background: background,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed' 
        }}
    >
      {/* ✅ 全局蒙版层 (关键修改)
        - isDark 为 true: 覆盖 bg-black/40 (黑色半透明)，让背景图变暗，适合深色卡片。
        - isDark 为 false: 覆盖 bg-white/20 (白色半透明)，让背景图变柔和，适合浅色卡片。
      */}
      <div className={`absolute inset-0 transition-colors duration-700 pointer-events-none 
          ${isDark ? 'bg-black/50' : 'bg-white/30 mix-blend-overlay'}`} 
      />

      {/* ✅ 新增：在这里挂载 SettingsModal，它会悬浮在所有内容之上 */}
      <SettingsModal />

      {/* 内容层 */}
      <div className="relative z-10">
        <BrowserRouter>
            <TopBar />
            <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/quiz" element={<QuizPage />} />
                
                {/* ✅ 修改：/mistakes 直接指向重型错题本 */}
                <Route path="/mistakes" element={<MistakeVaultPage />} />
                
                {/* 删除旧的 MistakeVaultPage 路由，或者保留重定向 */}
                {/* <Route path="/mistakes/vault" element={<MistakeVaultPage />} /> */}
                
                {/* 笔记入口 */}
                <Route path="/notes" element={<NotesPage />} />
                
                {/* ✅ 新增：ANKI 记忆卡入口 */}
                <Route path="/anki" element={<AnkiPage />} />
            </Routes>
        </BrowserRouter>
      </div>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
        <AppContent />
    </ThemeProvider>
  );
}

export default App;