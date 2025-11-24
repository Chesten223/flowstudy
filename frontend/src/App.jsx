import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import QuizPage from "./pages/QuizPage";
import MistakesPage from "./pages/MistakesPage";
import NotesPage from "./pages/NotesPage";
import TopBar from "./components/TopBar";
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

      {/* 内容层 z-10 保证在蒙版之上 */}
      <div className="relative z-10">
        <BrowserRouter>
            <TopBar />
            <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/mistakes" element={<MistakesPage />} />
            <Route path="/notes" element={<NotesPage />} />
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