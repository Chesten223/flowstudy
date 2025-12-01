import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; 
import axios from "axios";
import GlassCard from "../components/GlassCard"; 
import { useTheme } from "../context/ThemeContext"; 

// --- 纯手写 SVG 图标 ---
const Icons = {
  Play: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" /></svg>,
  Pen: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8"><path d="M21.731 2.269a2.625 2.625 0 00-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 000-3.712zM19.513 8.199l-3.712-3.712-12.15 12.15a5.25 5.25 0 00-1.32 2.214l-.8 2.685a.75.75 0 00.933.933l2.685-.8a5.25 5.25 0 002.214-1.32L19.513 8.2z" /></svg>,
  Bug: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59z" /><path fillRule="evenodd" d="M12 6.75a5.25 5.25 0 015.25 5.25v3a3 3 0 00-3 3v.75h-4.5v-.75a3 3 0 00-3-3v-3A5.25 5.25 0 0112 6.75z" clipRule="evenodd" /></svg>, // 简化版
  BookOpen: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M11.25 4.533A9.707 9.707 0 006 3.75a9.706 9.706 0 00-6 8.25c0 2.966 1.633 5.68 4.168 7.509.677.488 1.582.26 1.832-.506l.9-2.705a1.125 1.125 0 012.1 0l.9 2.705c.25.766 1.155.994 1.832.506a9.75 9.75 0 004.168-7.509 9.706 9.706 0 00-6-8.25zm-6 1.5c.38.058.756.14 1.125.243v9.73a7.46 7.46 0 01-1.125-.243V6.033zM12.75 16.006V6.033c.369-.103.745-.185 1.125-.243v8.994c-.38.058-.756.14-1.125.243z" /></svg>,
  Brain: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M12 1.5a.75.75 0 01.75.75V7.5h-1.5V2.25A.75.75 0 0112 1.5zM11.25 7.5v5.69l-1.72-1.72a.75.75 0 00-1.06 1.06l3 3a.75.75 0 001.06 0l3-3a.75.75 0 10-1.06-1.06l-1.72 1.72V7.5h3.75a3 3 0 013 3v9a3 3 0 01-3 3h-9a3 3 0 01-3-3v-9a3 3 0 013-3h3.75z" /></svg>,
  Trophy: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M5.142 6.5a.75.75 0 01.603-.853 22.52 22.52 0 0112.51 0 .75.75 0 01.603.853l-.39 2.6a7.5 7.5 0 01-13.336 0l-.39-2.6zM12 2.25a.75.75 0 01.75.75v.75h-1.5v-.75a.75.75 0 01.75-.75z" clipRule="evenodd" /><path fillRule="evenodd" d="M10.5 19.5a1.5 1.5 0 003 0V16.5h-3v3zm-3.75-9a.75.75 0 00-.75.75v.75a7.5 7.5 0 0012 0v-.75a.75.75 0 00-.75-.75h-10.5z" clipRule="evenodd" /></svg>,
};

function Dashboard() {
  const navigate = useNavigate();
  const { profile } = useTheme(); // ✅ 获取 Profile 
  const [stats, setStats] = useState({ username: "Alex", daily_progress: 0, mistakes_count: 0, notes_count: 0 });
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await axios.get("http://localhost:8000/api/dashboard");
        const rankRes = await axios.get("http://localhost:8000/api/leaderboard");
        if(statsRes.data) setStats(statsRes.data);
        if(rankRes.data) setLeaderboard(rankRes.data);
      } catch (error) { console.log("后端未连接"); }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen font-sans relative overflow-x-hidden">
      <main 
        className="max-w-7xl mx-auto p-6 md:p-12 grid grid-cols-1 md:grid-cols-4 grid-rows-auto gap-6"
        style={{ paddingTop: '12vh' }} 
      >
        
        <GlassCard className="col-span-1 md:col-span-2 md:row-span-2 p-8 flex flex-col justify-between min-h-[320px] group">
           <div><h1 className="text-4xl md:text-5xl font-bold mb-2 dark:text-white text-gray-900">早安, {profile.name}.</h1></div>
           <div className="flex justify-between items-end">
               <div className="text-7xl font-thin font-mono dark:text-white text-gray-900">10:30</div>
               <button className="px-6 py-2 bg-white text-black rounded-full font-semibold hover:bg-gray-200 transition shadow-lg">继续学习</button>
           </div>
        </GlassCard>

        <GlassCard className="col-span-1 md:row-span-2 p-6 flex flex-col items-center justify-center text-center group relative" delay={0.1} onClick={() => navigate('/quiz')}>
           <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mb-6"><Icons.Pen /></div>
           <h2 className="text-2xl font-bold mb-1 dark:text-white text-gray-900">在线题库</h2>
           <p className="text-xs dark:text-gray-400 text-gray-500 mb-6">点击开始刷题</p>
           <div className="w-full bg-gray-200 dark:bg-gray-700/50 h-3 rounded-full overflow-hidden relative">
             <div className="absolute top-0 left-0 h-full bg-blue-500 w-[65%] shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
           </div>
        </GlassCard>

        <GlassCard className="col-span-1 md:row-span-4 p-6 overflow-hidden flex flex-col" delay={0.2}>
           <div className="flex items-center gap-2 mb-6"><Icons.Trophy /><h3 className="font-bold dark:text-white text-gray-900">学霸榜</h3></div>
           <div className="space-y-3 overflow-y-auto custom-scrollbar flex-1">
             {leaderboard.map((user, idx) => (
               <div key={idx} className="flex items-center gap-3 p-3 rounded-xl dark:bg-white/5 bg-black/5">
                 <span className="font-mono font-bold w-6 text-center dark:text-gray-200 text-gray-700">{user.rank}</span>
                 <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.avatar}`} className="w-8 h-8 rounded-full bg-gray-300"/>
                 <div className="text-sm"><div className="dark:text-white text-gray-900 font-medium">{user.name}</div><div className="text-xs text-gray-500">{user.duration}</div></div>
               </div>
             ))}
           </div>
        </GlassCard>

        {/* ✅ 修改：错题积累 -> 指向重型错题本 Vault */}
        <GlassCard className="p-6 relative group overflow-hidden" delay={0.3} onClick={() => navigate('/mistakes')}>
          <div className="flex justify-between items-start relative z-10">
            <div className="p-3 bg-red-500/20 rounded-2xl text-red-500"><Icons.Bug /></div>
            <div className="text-right"><span className="text-3xl font-bold block dark:text-white text-gray-900">{stats.mistakes_count || 0}</span></div>
          </div>
          <div className="mt-6 relative z-10">
              <h3 className="font-semibold text-lg dark:text-white text-gray-900">Mistake Vault</h3>
              <p className="text-xs text-gray-500 mt-1">Deep Review</p>
          </div>
        </GlassCard>

        {/* ✅ 新增：ANKI 卡片入口 */}
        <GlassCard className="p-6 relative group overflow-hidden" delay={0.35} onClick={() => navigate('/anki')}>
           <div className="flex justify-between items-start relative z-10">
            <div className="p-3 bg-purple-500/20 rounded-2xl text-purple-500"><Icons.Brain /></div>
            <div className="text-right"><span className="text-3xl font-bold block dark:text-white text-gray-900">12</span></div>
           </div>
           <div className="mt-6 relative z-10">
               <h3 className="font-semibold text-lg dark:text-white text-gray-900">Flashcards</h3>
               <p className="text-xs text-gray-500 mt-1">Daily Review</p>
           </div>
        </GlassCard>

        <GlassCard className="p-6 relative group overflow-hidden" delay={0.4} onClick={() => navigate('/notes')}>
           <div className="flex justify-between items-start relative z-10">
            <div className="p-3 bg-yellow-500/20 rounded-2xl text-yellow-500"><Icons.BookOpen /></div>
            <div className="text-right"><span className="text-3xl font-bold block dark:text-white text-gray-900">{stats.notes_count}</span></div>
          </div>
          <div className="mt-6 relative z-10"><h3 className="font-semibold text-lg dark:text-white text-gray-900">随手笔记</h3><p className="text-xs text-gray-500 mt-1">管理笔记</p></div>
        </GlassCard>

        <GlassCard className="col-span-1 md:col-span-2 p-5 flex items-center gap-5" delay={0.5}>
          <div className="w-16 h-16 rounded-xl bg-indigo-500 shadow-lg shrink-0 flex items-center justify-center"><Icons.Play /></div>
          <div><h3 className="font-bold text-lg dark:text-white text-gray-900">Lofi Study Girl</h3><p className="text-xs text-gray-500">控制请使用顶部隐藏栏</p></div>
        </GlassCard>
      </main>
    </div>
  );
}

export default Dashboard;