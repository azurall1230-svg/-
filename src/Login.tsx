import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { User, Key, Eye, EyeOff, ArrowRight, Database, Network, BarChart3, PieChart, Activity } from 'lucide-react';

const Logo = () => (
  <div className="relative w-full h-full flex items-center justify-center group">
    {/* Outer Rotating Rings - Colorful & Dynamic */}
    <motion.div 
      animate={{ rotate: 360 }}
      transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
      className="absolute w-[115%] h-[115%] border-2 border-dashed border-blue-400/20 rounded-full"
    />
    <motion.div 
      animate={{ rotate: -360 }}
      transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
      className="absolute w-[95%] h-[95%] border border-purple-400/20 rounded-full"
    />
    
    {/* Inner Pulsing Hexagon/Shield */}
    <motion.div
      animate={{ 
        scale: [1, 1.08, 1],
      }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      className="relative z-10"
    >
      <svg width="38" height="38" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="tech-grad-multi-login" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="30%" stopColor="#8b5cf6" />
            <stop offset="60%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
          <filter id="neon-glow-multi-login" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        
        {/* Shield/Diamond Base with Multi-color Gradient */}
        <path 
          d="M50 10 L85 30 L85 70 L50 90 L15 70 L15 30 Z" 
          fill="url(#tech-grad-multi-login)" 
          fillOpacity="0.2"
          stroke="url(#tech-grad-multi-login)"
          strokeWidth="3"
          filter="url(#neon-glow-multi-login)"
        />
        
        {/* Central Data Node - Vibrant & Glowing */}
        <circle cx="50" cy="50" r="16" fill="url(#tech-grad-multi-login)" />
        <circle cx="50" cy="50" r="8" fill="white" fillOpacity="0.9" />
        
        {/* Connecting Lines and Moving Data Nodes */}
        <g>
          <line x1="50" y1="50" x2="50" y2="22" stroke="white" strokeWidth="2.5" strokeDasharray="4 2" opacity="0.6" />
          <line x1="50" y1="50" x2="78" y2="65" stroke="white" strokeWidth="2.5" strokeDasharray="4 2" opacity="0.6" />
          <line x1="50" y1="50" x2="22" y2="65" stroke="white" strokeWidth="2.5" strokeDasharray="4 2" opacity="0.6" />
          
          {/* Moving Data Dots */}
          <motion.circle 
            r="3" fill="white" 
            animate={{ cx: [50, 50, 50], cy: [50, 22, 50] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          />
          <motion.circle 
            r="3" fill="white" 
            animate={{ cx: [50, 78, 50], cy: [50, 65, 50] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "linear", delay: 0.5 }}
          />
          <motion.circle 
            r="3" fill="white" 
            animate={{ cx: [50, 22, 50], cy: [50, 65, 50] }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear", delay: 1 }}
          />
          
          {/* Static Colorful Nodes */}
          <circle cx="50" cy="22" r="5" fill="#3b82f6" stroke="white" strokeWidth="1.5" />
          <circle cx="78" cy="65" r="5" fill="#ec4899" stroke="white" strokeWidth="1.5" />
          <circle cx="22" cy="65" r="5" fill="#8b5cf6" stroke="white" strokeWidth="1.5" />
        </g>
        
        {/* Scanning Line - Colorful & Wider */}
        <motion.rect
          x="15"
          y="10"
          width="70"
          height="4"
          fill="white"
          opacity="0.7"
          animate={{ y: [20, 80, 20] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "linear" }}
        />
      </svg>
    </motion.div>
    
    {/* Background Multi-color Glow */}
    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 blur-3xl rounded-full group-hover:opacity-100 opacity-60 transition-opacity"></div>
  </div>
);

const InteractiveGraph = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  return (
    <div 
      ref={containerRef} 
      onMouseMove={handleMouseMove} 
      onMouseLeave={handleMouseLeave}
      className="absolute inset-0 top-20 z-10 flex items-center justify-center"
      style={{ perspective: '1000px' }}
    >
      <div 
        className="relative w-full h-full transition-transform duration-200 ease-out"
        style={{ 
          transform: `rotateY(${mousePos.x * 15}deg) rotateX(${-mousePos.y * 15}deg) translateZ(30px)` 
        }}
      >
        {/* SVG Lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a855f7" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          
          {/* Center to Node 1 (Top Left) */}
          <line x1="50%" y1="50%" x2="30%" y2="25%" stroke="url(#lineGrad)" strokeWidth="1.5" />

          {/* Center to Node 2 (Top Right) */}
          <line x1="50%" y1="50%" x2="70%" y2="30%" stroke="url(#lineGrad)" strokeWidth="1.5" />

          {/* Center to Node 3 (Bottom Left) */}
          <line x1="50%" y1="50%" x2="25%" y2="65%" stroke="url(#lineGrad)" strokeWidth="1.5" />

          {/* Center to Node 4 (Bottom Right) */}
          <line x1="50%" y1="50%" x2="65%" y2="70%" stroke="url(#lineGrad)" strokeWidth="1.5" />
          
          {/* Node 1 to Subnode 1 */}
          <line x1="30%" y1="25%" x2="15%" y2="20%" stroke="url(#lineGrad)" strokeWidth="1" />
          
          {/* Node 1 to Subnode 2 */}
          <line x1="30%" y1="25%" x2="25%" y2="10%" stroke="url(#lineGrad)" strokeWidth="1" />

          {/* Node 2 to Subnode 3 */}
          <line x1="70%" y1="30%" x2="85%" y2="20%" stroke="url(#lineGrad)" strokeWidth="1" />
        </svg>

        {/* Center Node (Level 0) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20">
          <div className="w-12 h-12 bg-purple-500 rounded-full shadow-[0_0_20px_rgba(168,85,247,0.5)] border-2 border-purple-300 flex items-center justify-center animate-pulse" style={{ animationDuration: '3s' }}>
          </div>
        </div>

        {/* Node 1 (Top Left - Level 1) */}
        <div className="absolute top-[25%] left-[30%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20">
          <div className="w-8 h-8 bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.4)] border border-blue-300"></div>
        </div>

        {/* Node 2 (Top Right - Level 1) */}
        <div className="absolute top-[30%] left-[70%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20">
          <div className="w-8 h-8 bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.4)] border border-blue-300"></div>
        </div>

        {/* Node 3 (Bottom Left - Level 1) */}
        <div className="absolute top-[65%] left-[25%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20">
          <div className="w-8 h-8 bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.4)] border border-blue-300"></div>
        </div>

        {/* Node 4 (Bottom Right - Level 1) */}
        <div className="absolute top-[70%] left-[65%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20">
          <div className="w-8 h-8 bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.4)] border border-blue-300"></div>
        </div>

        {/* Subnode 1 (Level 2) */}
        <div className="absolute top-[20%] left-[15%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20">
          <div className="w-4 h-4 bg-cyan-400 rounded-full shadow-sm border border-cyan-200"></div>
        </div>

        {/* Subnode 2 (Level 2) */}
        <div className="absolute top-[10%] left-[25%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20">
          <div className="w-4 h-4 bg-cyan-400 rounded-full shadow-sm border border-cyan-200"></div>
        </div>

        {/* Subnode 3 (Level 2) */}
        <div className="absolute top-[20%] left-[85%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20">
          <div className="w-4 h-4 bg-cyan-400 rounded-full shadow-sm border border-cyan-200"></div>
        </div>
      </div>
    </div>
  );
};

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username && password) {
      localStorage.setItem('isLoggedIn', 'true');
      onLogin();
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-white font-sans">
      {/* Left Side - Graphic Area */}
      <div className="hidden lg:flex flex-col w-[55%] bg-gradient-to-br from-[#f2f9fc] to-[#e6f4f9] relative overflow-hidden border-r border-slate-100">
        {/* Logo & Title */}
        <div className="absolute top-10 left-10 flex items-center gap-3 z-20">
          <Logo />
          <h1 className="text-[22px] font-extrabold tracking-tight bg-clip-text text-transparent bg-[linear-gradient(to_right,#0ea5e9,#8b5cf6,#ec4899,#0ea5e9)] bg-[length:200%_auto] animate-gradient whitespace-nowrap">财政数据智能分析决策平台</h1>
        </div>

        {/* Abstract Graphics */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
          {/* Animated Blobs */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-300/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
          <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-purple-300/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob" style={{ animationDelay: '2s' }}></div>
          <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-cyan-300/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob" style={{ animationDelay: '4s' }}></div>

          {/* Concentric circles */}
          <div className="absolute w-[450px] h-[450px] rounded-full border border-blue-200/40 animate-spin-slow"></div>
          <div className="absolute w-[320px] h-[320px] rounded-full border border-blue-200/50 animate-spin-reverse-slow"></div>
          <div className="absolute w-[200px] h-[200px] rounded-full border border-blue-300/40 border-dashed animate-spin-slow"></div>
          
          {/* Glowing dots */}
          <div className="absolute w-5 h-5 bg-cyan-300 rounded-full shadow-[0_0_20px_rgba(103,232,249,0.9)] transform translate-y-32 translate-x-16 animate-float"></div>
          <div className="absolute w-3 h-3 bg-purple-400 rounded-full shadow-[0_0_15px_rgba(192,132,252,0.8)] transform -translate-y-40 -translate-x-32 animate-float" style={{ animationDelay: '1s' }}></div>
          <div className="absolute w-4 h-4 bg-blue-400 rounded-full shadow-[0_0_15px_rgba(96,165,250,0.8)] transform translate-y-20 -translate-x-48 animate-float" style={{ animationDelay: '2.5s' }}></div>
        </div>

        {/* Interactive Knowledge Graph */}
        <InteractiveGraph />
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-[45%] flex flex-col justify-center px-10 sm:px-20 xl:px-32 relative">
        <div className="max-w-[380px] w-full mx-auto">
          <h2 className="text-[32px] font-extrabold text-[#0f172a] mb-3 tracking-tight">系统登录</h2>
          <p className="text-slate-500 mb-12 text-sm">请输入用户名及密码以访问平台</p>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Username */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-bold text-slate-600">
                <User className="w-4 h-4" /> 用户名
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="例如 gk_Li"
                  className="w-full bg-transparent border-b border-slate-200 py-3 text-slate-800 placeholder:text-slate-300 focus:outline-none focus:border-blue-500 transition-colors"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-bold text-slate-600">
                <Key className="w-4 h-4" /> 安全密码
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent border-b border-slate-200 py-3 text-slate-800 placeholder:text-slate-300 focus:outline-none focus:border-blue-500 transition-colors pr-10 tracking-widest"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <div className="pt-6">
              <button
                type="submit"
                className="w-full bg-white border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(0,0,0,0.06)] text-[#0f172a] font-extrabold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] text-[15px] tracking-widest"
              >
                登 录 <ArrowRight className="w-5 h-5 text-blue-500" />
              </button>
            </div>

            {/* Forgot Password */}
            <div className="text-right pt-2">
              <a href="#" className="text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors">
                忘记密码？
              </a>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="absolute bottom-8 left-10 sm:left-20 xl:left-32 right-10 sm:right-20 xl:right-32 flex justify-between items-center text-[11px] text-slate-400 border-t border-slate-100 pt-6">
          <div className="flex items-center gap-2 font-bold text-slate-500">
            <div className="w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.8)]"></div>
            安全加密连接已建立
          </div>
          <div className="tracking-wider font-medium text-slate-400">V4.9.2 BUILD-CORE</div>
        </div>
      </div>
    </div>
  );
}
