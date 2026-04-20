/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Bell, Settings, Plus, History, Database, Star, LayoutDashboard, 
  HelpCircle, Send, Paperclip, Mic, Sparkles, TrendingUp, PauseCircle,
  CheckCircle2, Lightbulb, Rocket, AlertCircle, Play, BarChart3, Menu, X,
  ShieldAlert, ShieldCheck, FileText, BarChart2, PieChart as PieChartIcon, LineChart as LineChartIcon,
  GripVertical, Filter, Layers, Hash, Table, Edit2, Edit3, ArrowLeft, Activity, TrendingDown, Minus,
  ThumbsUp, ThumbsDown, Copy, RefreshCw, ChevronRight, ChevronDown, PlusCircle, Maximize2, Receipt, BrainCircuit, ChevronUp,
  Briefcase, Users, Calculator, Landmark, Zap, ArrowRight, FileSpreadsheet, Bookmark, MessageSquare, Trash2, Home,
  ChevronLeft, ArrowUpDown, ArrowUp, ArrowDown, Download, Image as ImageIcon, LogOut, Palette, Sun, Moon,
  Share2, Printer, ExternalLink, Info, CalendarDays, BookOpen, Building2, MapPin, Sliders
} from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, Cell, ReferenceLine, ComposedChart, ReferenceArea
} from 'recharts';
import Login from './Login';
import AdHocQuery from './components/AdHocQuery';

const Logo = () => (
  <div className="relative w-full h-full flex items-center justify-center group">
    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shadow-inner border border-blue-200">
      <Sparkles className="w-5 h-5" />
    </div>
  </div>
);

const SUGGESTION_DATA = {
  dimensions: [
    '湖北省', '湖北省财政厅', '湖北省教育厅', '湖北省科技厅', '湖北省公安厅',
    '武汉市', '宜昌市', '襄阳市', '黄石市', '十堰市', '荆州市', '荆门市', '鄂州市', '孝感市', '黄冈市', '咸宁市', '随州市', '恩施州', '仙桃市', '潜江市', '天门市', '神农架林区',
    '2023年', '2024年', '第一季度', '第二季度', '第三季度', '第四季度',
    '人员经费', '公用经费', '项目支出',
    '办公费', '差旅费', '会议费', '培训费', '劳务费', '委托业务费', '工会经费', '福利费'
  ],
  measures: [
    '一般公共预算收入', '一般公共预算支出', '政府性基金预算收入', '政府性基金预算支出',
    '国有资本经营预算收入', '国有资本经营预算支出', '社会保险基金预算收入', '社会保险基金预算支出',
    '税收收入', '非税收入', '转移支付收入', '收入总额', '支出总额', '执行率', '预算执行率', '库款余额', '增长率', '占比', '执行金额', '结余金额', '预算偏差',
    '决算数', '上年结转'
  ]
};

const HighlightText = ({ text, highlight }: { text: string, highlight: string }) => {
  if (!highlight.trim()) return <span>{text}</span>;
  const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
  return (
    <span>
      {parts.map((part, i) => 
        part.toLowerCase() === highlight.toLowerCase() ? (
          <span key={i} className="text-blue-600 font-black bg-blue-50 px-1 rounded border-b-2 border-blue-400 mx-0.5">{part}</span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
};

const KeywordHighlighter = ({ text }: { text: string }) => {
  if (!text) return null;
  
  const dims = SUGGESTION_DATA.dimensions;
  const meas = SUGGESTION_DATA.measures;
  
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const allKeywords = [...dims, ...meas].sort((a, b) => b.length - a.length);
  const regex = new RegExp(`(${allKeywords.map(escape).join('|')})`, 'g');
  
  const parts = text.split(regex);
  
  return (
    <>
      {parts.map((part, i) => {
        if (dims.includes(part)) {
          return <span key={i} className="text-blue-600 font-bold">{part}</span>;
        }
        if (meas.includes(part)) {
          return <span key={i} className="text-emerald-600 font-bold">{part}</span>;
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
};

const replaceLastChunk = (text: string, replacement: string) => {
  const allKeywords = [...SUGGESTION_DATA.dimensions, ...SUGGESTION_DATA.measures].sort((a, b) => b.length - a.length);
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${allKeywords.map(escape).join('|')}|[\\s,，。？?！!；;：:（）()])`, 'g');
  
  const words = text.split(regex);
  words[words.length - 1] = replacement;
  return words.join('');
};

const SuggestionDropdown = ({ 
  input, 
  onSelect, 
  isVisible,
  position = 'below',
  activeIndex = -1
}: { 
  input: string, 
  onSelect: (val: string) => void, 
  isVisible: boolean,
  position?: 'above' | 'below',
  activeIndex?: number
}) => {
  if (!isVisible || !input.trim()) return null;

  // Get all keywords to find the "active" part at the end
  const allKeywords = [...SUGGESTION_DATA.dimensions, ...SUGGESTION_DATA.measures].sort((a, b) => b.length - a.length);
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${allKeywords.map(escape).join('|')}|[\\s,，。？?！!；;：:（）()])`, 'g');
  
  // Split by keywords or separators to find the trailing text
  const parts = input.split(regex);
  const lastChunk = parts[parts.length - 1] || '';
  
  if (!lastChunk.trim() || lastChunk.length < 1) return null;

  const filteredDimensions = SUGGESTION_DATA.dimensions.filter(d => d.includes(lastChunk));
  const filteredMeasures = SUGGESTION_DATA.measures.filter(m => m.includes(lastChunk));

  if (filteredDimensions.length === 0 && filteredMeasures.length === 0) return null;

  const positionClasses = position === 'above' 
    ? "bottom-full mb-2 slide-in-from-bottom-2" 
    : "top-full mt-2 slide-in-from-top-2";

  const allFiltered = [...filteredDimensions.map(d => ({ val: d, type: 'dim' })), ...filteredMeasures.map(m => ({ val: m, type: 'meas' }))];

  return (
    <div className={`absolute left-0 right-0 bg-white/95 backdrop-blur-xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden z-[100] animate-in fade-in duration-300 ring-1 ring-black/5 ${positionClasses}`}>
      <div className="max-h-80 overflow-y-auto p-1.5 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
        {allFiltered.map((item, index) => (
          <button
            key={`${item.type}-${item.val}`}
            onMouseDown={(e) => {
              e.preventDefault();
              onSelect(item.val);
            }}
            className={`w-full text-left px-4 py-3 text-sm rounded-xl transition-all flex items-center justify-between group active:scale-[0.98] mb-0.5
              ${index === activeIndex ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-700 hover:bg-slate-50'}
            `}
          >
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors
                ${index === activeIndex ? 'bg-white/20' : item.type === 'dim' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}
              `}>
                {item.type === 'dim' ? <Layers className="w-4 h-4" /> : <Hash className="w-4 h-4" />}
              </div>
              <div className="flex flex-col">
                <span className="font-bold tracking-tight">
                  <HighlightText text={item.val} highlight={lastChunk} />
                </span>
                <span className={`text-[10px] uppercase tracking-widest font-medium opacity-60
                  ${index === activeIndex ? 'text-white' : item.type === 'dim' ? 'text-blue-500' : 'text-emerald-500'}
                `}>
                  {item.type === 'dim' ? '维度 Dimension' : '度量 Measure'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {index === activeIndex && (
                <div className="flex items-center gap-1 px-1.5 py-0.5 bg-white/20 rounded text-[9px] font-bold uppercase tracking-tighter">
                  <Zap className="w-2.5 h-2.5" /> Enter
                </div>
              )}
              <ChevronRight className={`w-4 h-4 transition-transform group-hover:translate-x-0.5
                ${index === activeIndex ? 'text-white' : 'text-slate-300'}
              `} />
            </div>
          </button>
        ))}
      </div>
      {activeIndex === -1 && (
        <div className="px-4 py-2 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3 text-[10px] text-slate-400 font-medium">
            <span className="flex items-center gap-1"><ArrowUpDown className="w-3 h-3" /> 选择</span>
            <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> 确认</span>
          </div>
          <span className="text-[10px] text-slate-400">找到 {allFiltered.length} 个匹配项</span>
        </div>
      )}
    </div>
  );
};

const StreamingBorder = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => {
  return (
    <div className={`relative p-[2px] overflow-hidden rounded-2xl group ${className}`}>
      {/* Animated Multi-color Gradient Border */}
      <div className="absolute inset-[-1000%] animate-[spin_5s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#3b82f6_0%,#8b5cf6_20%,#ec4899_40%,#ef4444_60%,#f59e0b_80%,#3b82f6_100%)] opacity-0 group-focus-within:opacity-100 group-hover:opacity-60 transition-opacity duration-500" />
      
      {/* Content Container */}
      <div className="relative bg-white rounded-[14px] flex items-center w-full h-full">
        {children}
      </div>
    </div>
  );
};

const Sidebar = ({ activeTab, setActiveTab, isMobileOpen, setIsMobileOpen, historyQueries = [], onSendMessage, setAnalysisView, analysisView }: any) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [sessions, setSessions] = useState<{id: string, title: string, originalQuery: string}[]>([
    { id: 'demo1', title: '帮我查一下收支报表', originalQuery: '帮我查一下收支报表' },
    { id: '1', title: '分析2023年Q4财政支出', originalQuery: '分析2023年Q4财政支出' },
    { id: '2', title: '生成预算执行报告', originalQuery: '生成预算执行报告' },
    { id: '3', title: '对比各部门差旅费', originalQuery: '对比各部门差旅费' },
    { id: '4', title: '数据聚合分析', originalQuery: '数据聚合分析' },
    { id: '5', title: '养老保险收支预测', originalQuery: '查询 2021-2025 年襄阳市和宜昌市职工养老保险收支数据' },
    { id: 'drilldown', title: '数据展开分析', originalQuery: '数据展开分析' },
    { id: 'comparison', title: '数据对比分析', originalQuery: '今年收入跟去年比怎么样' },
    { id: 'calculation', title: '衍生指标计算', originalQuery: '衍生指标计算' },
    { id: 'filter_sort', title: '数据排序与筛选', originalQuery: '收入最高的前5个区县' },
    { id: 'trend', title: '数据趋势分析', originalQuery: '数据趋势分析' },
    { id: 'prediction', title: '数据预测分析', originalQuery: '数据预测分析' },
    { id: 'attribution_analysis', title: '归因分析', originalQuery: '归因分析' }
  ]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  useEffect(() => {
    if (historyQueries.length > 0) {
      setSessions(prev => {
        const newSessions = [...prev];
        let changed = false;
        historyQueries.forEach((q: string) => {
          if (!newSessions.find(s => s.originalQuery === q)) {
            newSessions.unshift({ id: Date.now().toString() + Math.random(), title: q, originalQuery: q });
            changed = true;
          }
        });
        return changed ? newSessions : prev;
      });
    }
  }, [historyQueries]);

  const navItems = [
    { id: 'chat', icon: Sparkles, label: '智能分析' },
    { id: 'qa', icon: HelpCircle, label: '智能问答' },
    { id: 'policy', icon: FileText, label: '政策智库' },
    { id: 'system', icon: Settings, label: '系统管理' },
    { id: 'more', icon: PlusCircle, label: '更多' },
  ];

  const handleRenameSubmit = (id: string) => {
    if (editTitle.trim()) {
      setSessions(sessions.map(s => s.id === id ? { ...s, title: editTitle.trim() } : s));
    }
    setEditingId(null);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSessions(sessions.filter(s => s.id !== id));
  };

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
      
      <aside className={`
        fixed md:static inset-y-0 left-0 z-50
        h-screen ${isCollapsed ? 'w-20' : 'w-64'} flex-shrink-0 flex flex-col p-4 
        border-r border-slate-200/60 bg-white
        transform transition-all duration-300 ease-in-out
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="flex items-center justify-between px-2 h-14 mb-4 shrink-0 relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center shadow-inner border border-blue-100/50 shrink-0">
              <Logo />
            </div>
            {!isCollapsed && (
              <div className="animate-in fade-in duration-300 overflow-hidden">
                <h2 className="font-black text-blue-700 leading-tight text-sm whitespace-nowrap">财政数据智能分析</h2>
                <p className="text-[9px] text-slate-400 font-medium mt-0.5 whitespace-nowrap uppercase tracking-wider">决策平台 V1.0</p>
              </div>
            )}
          </div>
          <button 
            className="hidden md:flex absolute -right-7 top-1/2 -translate-y-1/2 w-6 h-6 bg-white border border-slate-200 rounded-full items-center justify-center text-slate-400 hover:text-blue-600 hover:border-blue-200 shadow-sm z-10 transition-all active:scale-90"
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? "展开侧边栏" : "收起侧边栏"}
          >
            {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
          <button className="md:hidden text-slate-500" onClick={() => setIsMobileOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <button 
          onClick={() => {
            setActiveTab('chat');
            // Only reset to portal if not already in an analysis view (chat_session or department)
            // or if the user is on a different tab entirely.
            // But usually "Start New Analysis" implies starting from the beginning.
            // However, the user's request is strict: "Unless I click return to home, don't refresh to home".
            // So if they are in chat_session, we stay in chat_session.
            if (setAnalysisView && activeTab === 'chat' && (analysisView === 'chat_session' || analysisView === 'department')) {
              // Stay here, maybe clear messages? The user didn't ask to clear messages, just not to jump to home.
              // If we want to "Start New", we should probably go to portal. 
              // But the user's request is "Don't jump to home unless I click return to home".
              // So I will respect that.
            } else if (setAnalysisView) {
              setAnalysisView('portal');
            }
            setIsMobileOpen(false);
          }}
          className={`relative group shrink-0 bg-primary text-white rounded-xl font-bold flex items-center justify-center gap-2 mb-6 hover:opacity-90 transition-all active:scale-95 shadow-md shadow-primary/20 ${isCollapsed ? 'w-12 h-12 mx-auto' : 'w-full py-3'}`}
        >
          <Plus className="w-4 h-4" />
          {!isCollapsed && <span>开启新分析</span>}
          {isCollapsed && (
            <div className="absolute left-full ml-4 px-2.5 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-[100] pointer-events-none">
              开启新分析
            </div>
          )}
        </button>
        
        <nav className="shrink-0 space-y-1 mb-6">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                // Removed the conditional reset to 'portal' to respect the user's request
                // to stay in the analysis page unless explicitly returning to home.
                setIsMobileOpen(false);
              }}
              className={`relative group w-full flex items-center gap-3 rounded-lg font-bold transition-all ${
                activeTab === item.id 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-600 hover:bg-slate-200/50'
              } ${isCollapsed ? 'justify-center p-3' : 'px-4 py-3'}`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {!isCollapsed && <span className="text-sm animate-in fade-in duration-300">{item.label}</span>}
              {isCollapsed && (
                <div className="absolute left-full ml-4 px-2.5 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-[100] pointer-events-none">
                  {item.label}
                </div>
              )}
            </button>
          ))}
        </nav>
        
        <div className="flex-1 flex flex-col min-h-0 border-t border-slate-200/50 pt-4 overflow-hidden">
          <div className={`px-2 mb-3 flex items-center shrink-0 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
            <span className="relative group text-xs font-bold text-slate-500 flex items-center gap-1.5 cursor-default">
              <History className="w-3.5 h-3.5" /> 
              {!isCollapsed && <span className="animate-in fade-in duration-300">对话历史</span>}
              {isCollapsed && (
                <div className="absolute left-full ml-4 px-2.5 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-[100] pointer-events-none">
                  对话历史
                </div>
              )}
            </span>
          </div>
          <div className={`flex-1 overflow-y-auto px-2 space-y-1 scrollbar-thin scrollbar-thumb-slate-200 pb-4 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
            {sessions.length > 0 ? (
              sessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => {
                    setActiveTab('chat');
                    if (setAnalysisView) setAnalysisView('chat_session');
                    if (onSendMessage) onSendMessage(session.originalQuery);
                    setIsMobileOpen(false);
                  }}
                  className={`relative group flex items-center gap-2 rounded-lg text-xs text-slate-600 hover:bg-slate-100/50 hover:text-blue-600 transition-colors cursor-pointer ${isCollapsed ? 'w-10 h-10 justify-center' : 'w-full text-left px-3 py-2.5'}`}
                  title={!isCollapsed ? session.title : undefined}
                >
                  <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isCollapsed ? '' : 'opacity-40 group-hover:opacity-100 transition-opacity'}`} />
                  {isCollapsed && (
                    <div className="absolute left-full ml-4 px-2.5 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-[100] pointer-events-none">
                      {session.title}
                    </div>
                  )}
                  {!isCollapsed && (
                    <>
                      {editingId === session.id ? (
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          onBlur={() => handleRenameSubmit(session.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleRenameSubmit(session.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          onClick={(e) => e.stopPropagation()}
                          autoFocus
                          className="flex-1 bg-white border border-blue-300 rounded px-1 py-0.5 outline-none text-slate-700"
                        />
                      ) : (
                        <span className="truncate flex-1 pr-12">{session.title}</span>
                      )}
                      
                      {editingId !== session.id && (
                        <div className="absolute right-2 opacity-0 group-hover:opacity-100 flex items-center gap-0.5 shrink-0 transition-opacity">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingId(session.id);
                              setEditTitle(session.title);
                            }}
                            className="p-1 text-slate-400 hover:text-blue-600 rounded hover:bg-blue-100/50 transition-colors"
                            title="重命名"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button 
                            onClick={(e) => handleDelete(e, session.id)}
                            className="p-1 text-slate-400 hover:text-red-600 rounded hover:bg-red-100/50 transition-colors"
                            title="删除"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))
            ) : (
              !isCollapsed && (
                <div className="text-center text-slate-400 text-xs py-4">
                  暂无匹配记录
                </div>
              )
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

const Header = ({ setIsMobileOpen, onLogout }: any) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <header className="w-full h-14 flex-shrink-0 flex items-center justify-between px-4 md:px-6 bg-white border-b border-slate-200/60 z-50">
      <div className="flex items-center gap-4 flex-1">
        <button className="md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg" onClick={() => setIsMobileOpen(true)}>
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg md:text-xl font-bold tracking-tighter text-slate-900 truncate">财政数据智能分析决策平台</h1>
      </div>
      <div className="flex items-center gap-2 md:gap-4">
        <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-white"></span>
        </button>
        <button className="hidden sm:block p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors">
          <Settings className="w-5 h-5" />
        </button>
        <div className="hidden sm:block h-8 w-px bg-slate-200 mx-2"></div>
        <div className="relative">
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            onBlur={() => setTimeout(() => setIsDropdownOpen(false), 200)}
            className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity p-1 rounded-lg hover:bg-slate-100"
          >
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center border border-slate-200 text-blue-600 font-bold text-xs">
              管
            </div>
            <span className="text-sm font-bold text-slate-700 hidden sm:block">管理员</span>
            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {/* Logout Dropdown */}
          {isDropdownOpen && (
            <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-2xl z-50 overflow-hidden py-1 animate-in fade-in zoom-in duration-200 origin-top-right">
              <div className="px-4 py-3 border-b border-slate-50 mb-1 bg-slate-50/50">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">当前账户</p>
                <p className="text-sm font-bold text-slate-700 mt-0.5">系统管理员</p>
              </div>
              <button 
                onClick={onLogout}
                className="w-full px-4 py-3 text-left text-sm text-slate-600 hover:bg-red-50 hover:text-red-600 flex items-center gap-3 transition-all"
              >
                <LogOut className="w-4 h-4" />
                <span className="font-bold">退出登录</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

const MessageFooter = ({ onSendMessage, suggestions, showDataSource = true }: { onSendMessage?: (msg: string) => void, suggestions?: string[], showDataSource?: boolean }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  
  return (
    <div className="mt-4 flex flex-col gap-3 w-full border-t border-slate-100 pt-3">
      {suggestions && suggestions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {suggestions.slice(0, 3).map((s, i) => (
            <button 
              key={i} 
              onClick={() => onSendMessage && onSendMessage(s)} 
              className="text-[11px] bg-primary/5 text-primary border border-primary/20 px-3 py-1 rounded-full hover:bg-primary/10 hover:border-primary/30 transition-all active:scale-95"
            >
              {s}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-1 text-slate-400">
          <button className="p-1.5 hover:text-primary hover:bg-slate-100 rounded-md transition-colors" title="有用"><ThumbsUp className="w-4 h-4" /></button>
          <button className="p-1.5 hover:text-error hover:bg-slate-100 rounded-md transition-colors" title="无用"><ThumbsDown className="w-4 h-4" /></button>
          <div className="w-px h-3 bg-slate-200 mx-1"></div>
          <button className="p-1.5 hover:text-primary hover:bg-slate-100 rounded-md transition-colors" title="复制"><Copy className="w-4 h-4" /></button>
          <button className="p-1.5 hover:text-primary hover:bg-slate-100 rounded-md transition-colors" title="重新生成"><RefreshCw className="w-4 h-4" /></button>
        </div>
        
        {showDataSource && (
          <div 
            className="flex items-center gap-1.5 cursor-pointer relative text-xs text-slate-400 hover:text-slate-600 transition-colors"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            onClick={() => setShowTooltip(!showTooltip)}
          >
            <Database className={`w-3.5 h-3.5 ${showTooltip ? 'text-blue-500' : ''} transition-colors`} />
            <span>数据来源：市财政局预算管理一体化系统</span>
            
            {/* Tooltip */}
            {showTooltip && (
              <div className="absolute bottom-full right-0 mb-2 w-64 p-3 bg-slate-800 text-white text-xs rounded-lg shadow-xl z-50 text-left cursor-default animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center gap-1.5 mb-1.5 text-blue-300 font-medium">
                  <ShieldCheck className="w-4 h-4" />
                  <span>官方权威数据源</span>
                </div>
                <p className="text-slate-200 mb-1">来源系统：市财政局预算管理一体化系统</p>
                <p className="text-slate-300 mb-1 flex items-center gap-1">
                  同步状态：<span className="text-emerald-400 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>实时同步成功</span>
                </p>
                <p className="text-slate-400 mt-2 text-[10px] leading-relaxed border-t border-slate-700 pt-2">
                  注：数据已通过安全加密通道传输，并进行脱敏聚合处理，确保隐私与信息安全。
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const AnalysisSuggestionsCard = ({ suggestions }: { suggestions: Array<{ id: string, title: string, description: string, type: string }> }) => {
  const [status, setStatus] = useState<Record<string, 'pending' | 'adopted' | 'ignored'>>({});

  const handleAction = (id: string, action: 'adopted' | 'ignored') => {
    setStatus(prev => ({ ...prev, [id]: action }));
  };

  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="mt-5 bg-amber-50/50 border border-amber-100/60 rounded-xl p-4">
      <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
        <Lightbulb className="w-4 h-4 text-amber-500" />
        智能分析建议与应对措施
      </h4>
      <div className="space-y-3">
        {suggestions.map(s => {
          const currentStatus = status[s.id] || 'pending';
          return (
            <div key={s.id} className={`bg-white p-3 rounded-lg border transition-all duration-300 ${currentStatus === 'ignored' ? 'opacity-60 border-slate-100 bg-slate-50/50' : currentStatus === 'adopted' ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200 hover:border-amber-200 hover:shadow-sm'}`}>
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  <h5 className={`text-sm font-medium ${currentStatus === 'ignored' ? 'line-through text-slate-500' : 'text-slate-800'}`}>{s.title}</h5>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{s.description}</p>
                </div>
                {currentStatus === 'pending' ? (
                  <div className="flex items-center gap-2 shrink-0 mt-1">
                    {/* Action buttons removed as requested */}
                  </div>
                ) : (
                  <div className="shrink-0 text-xs font-medium flex items-center gap-1 mt-1">
                    {currentStatus === 'adopted' ? (
                      <span className="text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded-md"><CheckCircle2 className="w-3.5 h-3.5" /> 已采纳</span>
                    ) : (
                      <span className="text-slate-400 flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-md"><X className="w-3.5 h-3.5" /> 已忽略</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const UserMessage = ({ text, time }: { text: string, time: string, key?: React.Key }) => (
  <div className="flex justify-end mb-8 animate-in slide-in-from-right-4 fade-in duration-300">
    <div className="flex flex-col items-end gap-1 max-w-[85%] md:max-w-2xl">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xs text-on-surface-variant font-medium">您 · {time}</span>
      </div>
      <div className="bg-primary text-white px-5 py-3.5 rounded-2xl rounded-tr-none shadow-sm text-sm leading-relaxed break-words">
        {text}
      </div>
    </div>
    <div className="w-8 h-8 rounded-full bg-blue-100 ml-3 flex-shrink-0 flex items-center justify-center overflow-hidden border border-slate-200 mt-6 hidden sm:flex text-blue-600 font-bold text-xs">
      您
    </div>
  </div>
);

const WarningAnalysisMessage = ({ onSendMessage, suggestions, thinkingProcess }: { onSendMessage?: (msg: string) => void, suggestions?: string[], thinkingProcess?: string[], key?: React.Key }) => (
  <div className="flex justify-start items-start gap-3 md:gap-4 animate-in fade-in duration-700 mb-8">
    <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 shadow-sm border border-blue-200 mt-1">
      <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-blue-600" />
    </div>
    <div className="space-y-6 flex-1 max-w-5xl overflow-hidden">
      <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      <div className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-slate-100 space-y-3">
        <h3 className="font-bold text-slate-900 text-base md:text-lg">财政运行预警分析报告 (2024 Q3)</h3>
        <p className="text-on-surface-variant text-sm leading-relaxed">
          根据实时预算系统数据监测，当前的预算执行呈现出<span className="text-error font-bold">结构性差异</span>。人员经费支出超出序时进度，而重点项目建设因手续办理滞后进度略显缓慢。库款保障水平处于健康区间。以下是详细的红黄绿灯分类评估：
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Red Card */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:border-error/20 transition-all flex flex-col justify-between h-full group cursor-default">
          <div>
            <div className="flex justify-between items-start mb-4">
              <span className="text-error bg-error-container/30 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase">高风险</span>
              <div className="w-3 h-3 rounded-full bg-error animate-pulse shadow-[0_0_8px_rgba(186,26,26,0.5)]"></div>
            </div>
            <h4 className="text-base font-bold text-slate-900 mb-2">人员经费支出</h4>
            <div className="space-y-3">
              <div className="flex items-end justify-between">
                <span className="text-xl font-black text-slate-900 tracking-tight">84.2%</span>
                <span className="text-error text-[10px] flex items-center gap-1 font-bold">
                  <TrendingUp className="w-3 h-3" />
                  +12.5% 超支
                </span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-error h-full w-[84.2%] transition-all duration-1000 ease-out group-hover:w-[86%]"></div>
              </div>
              <p className="text-[11px] text-on-surface-variant leading-relaxed mt-3">
                截至9月底已达84.2%，超出75%序时进度。主要受社保基数调整影响。
              </p>
            </div>
          </div>
        </div>

        {/* Yellow Card */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:border-yellow-400/20 transition-all flex flex-col justify-between h-full group cursor-default">
          <div>
            <div className="flex justify-between items-start mb-4">
              <span className="text-yellow-700 bg-yellow-100/50 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase">需关注</span>
              <div className="w-3 h-3 rounded-full bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.5)]"></div>
            </div>
            <h4 className="text-base font-bold text-slate-900 mb-2">重点项目执行</h4>
            <div className="space-y-3">
              <div className="flex items-end justify-between">
                <span className="text-xl font-black text-slate-900 tracking-tight">56.8%</span>
                <span className="text-yellow-600 text-[10px] flex items-center gap-1 font-bold">
                  <PauseCircle className="w-3 h-3" />
                  进度滞后
                </span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-yellow-400 h-full w-[56.8%] transition-all duration-1000 ease-out group-hover:w-[58%]"></div>
              </div>
              <p className="text-[11px] text-on-surface-variant leading-relaxed mt-3">
                重点工程平均进度56.8%，低于65%目标。存在约45天延期风险。
              </p>
            </div>
          </div>
        </div>

        {/* Green Card */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:border-emerald-500/20 transition-all flex flex-col justify-between h-full group cursor-default">
          <div>
            <div className="flex justify-between items-start mb-4">
              <span className="text-emerald-700 bg-emerald-100/50 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase">运行良好</span>
              <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
            </div>
            <h4 className="text-base font-bold text-slate-900 mb-2">国库库款余量</h4>
            <div className="space-y-3">
              <div className="flex items-end justify-between">
                <span className="text-xl font-black text-slate-900 tracking-tight">0.68</span>
                <span className="text-emerald-600 text-[10px] flex items-center gap-1 font-bold">
                  <CheckCircle2 className="w-3 h-3" />
                  保障系数正常
                </span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full w-[100%]"></div>
              </div>
              <p className="text-[11px] text-on-surface-variant leading-relaxed mt-3">
                库款保障系数0.68，处于健康区间。四季度支付能力极其稳健。
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Optimization */}
      <div className="bg-blue-600 p-5 md:p-6 rounded-2xl text-white shadow-xl shadow-blue-500/20 relative overflow-hidden w-full">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1">
            <h4 className="font-bold mb-1 flex items-center gap-2">
              <Lightbulb className="w-5 h-5" />
              蓝色调剂方案
            </h4>
            <p className="text-xs text-blue-100 leading-relaxed">
              检测到人员经费偏差。建议通过压减“非刚性支出”统筹 2.4 亿元以对冲压力。是否需要生成详细调剂方案？
            </p>
          </div>
          <button 
            onClick={() => onSendMessage && onSendMessage("生成人员经费调剂方案")}
            className="flex items-center gap-2 bg-white text-blue-600 px-5 py-2.5 rounded-xl text-xs font-black shadow-sm hover:bg-blue-50 transition-all active:scale-95 shrink-0 self-start md:self-center"
          >
            生成调剂方案
            <Rocket className="w-4 h-4" />
          </button>
        </div>
        <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
      </div>
      
      <AnalysisSuggestionsCard suggestions={[
        { id: 'w1', title: '冻结非刚性支出指标', description: '建议立即冻结一般性支出和非急需非刚性项目支出指标，预计可腾退资金 1,200 万元。', type: 'risk' },
        { id: 'w2', title: '启动预算调剂程序', description: '建议从执行率偏低的项目中调剂 800 万元用于弥补人员经费缺口。', type: 'optimization' }
      ]} />

      <MessageFooter onSendMessage={onSendMessage} suggestions={suggestions} />
    </div>
  </div>
);

const themeConfigs = {
  light: {
    colors: ['#3b82f6', '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e'],
    grid: '#f1f5f9',
    text: '#64748b',
    bg: '#ffffff',
  },
  dark: {
    colors: ['#60a5fa', '#818cf8', '#a78bfa', '#f472b6', '#fb7185'],
    grid: '#334155',
    text: '#94a3b8',
    bg: '#1e293b',
  },
  'high-contrast': {
    colors: ['#000000', '#0044cc', '#008800', '#cc0000', '#880088'],
    grid: '#000000',
    text: '#000000',
    bg: '#ffffff',
  }
};

const AggregationSpatialMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const spatialData = [
    { name: '武汉市', year: '2023', value: 1500, yoy: '+6.5%', percent: '44.7%' },
    { name: '襄阳市', year: '2023', value: 350, yoy: '+5.8%', percent: '10.4%' },
    { name: '宜昌市', year: '2023', value: 320, yoy: '+5.1%', percent: '9.5%' },
    { name: '荆州市', year: '2023', value: 210, yoy: '+4.2%', percent: '6.3%' },
    { name: '其他市州', year: '2023', value: 978, yoy: '+4.5%', percent: '29.1%' },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shadow-inner flex-shrink-0 border border-blue-200">
          <Sparkles className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 空间聚合分析</span>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-4xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <p className="text-sm text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-700">分析结果：</span>从汇总数据来看，湖北省去年一般公共预算收入总计达到 <span className="text-blue-600 font-bold">3,358 亿元</span>，同比增长 5.2%。细看各市州贡献度，武汉市以 1,500 亿元的绝对优势占据了近 45% 的份额，"一主"引领特征非常明显。紧随其后的襄阳和宜昌作为"两翼"，合计贡献约 20%。整体呈现出高度集中的空间分布格局。
        </p>

        <div className="flex bg-slate-100 p-1 rounded-lg w-fit">
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'chart' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('chart')}
          >
            <BarChart3 className="w-3.5 h-3.5 inline mr-1" /> 图表视图
          </button>
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'table' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('table')}
          >
            <Table className="w-3.5 h-3.5 inline mr-1" /> 表格视图
          </button>
        </div>

        {viewMode === 'chart' ? (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={spatialData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <RechartsTooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="value" name="收入 (亿元)" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">市州</th>
                  <th className="px-4 py-3">年度</th>
                  <th className="px-4 py-3 text-right">一般公共预算收入(亿元)</th>
                  <th className="px-4 py-3 text-right">同比增长</th>
                  <th className="px-4 py-3 text-right">占比</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-600">
                {spatialData.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-700">{row.name}</td>
                    <td className="px-4 py-3">{row.year}</td>
                    <td className="px-4 py-3 text-right">{row.value}</td>
                    <td className={`px-4 py-3 text-right ${row.yoy.startsWith('+') ? 'text-emerald-600' : 'text-slate-500'}`}>{row.yoy}</td>
                    <td className="px-4 py-3 text-right">{row.percent}</td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-bold text-slate-800">
                  <td className="px-4 py-3">全省合计</td>
                  <td className="px-4 py-3">2023</td>
                  <td className="px-4 py-3 text-right">3,358</td>
                  <td className="px-4 py-3 text-right text-emerald-600">+5.2%</td>
                  <td className="px-4 py-3 text-right">100%</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
        
        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
          <h4 className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            通过将各区县、市州数据向上汇总（空间聚合），可以看出武汉市发挥了显著的“一主”引领作用，贡献了近半数的收入；襄阳、宜昌作为“两翼”支撑有力，区域协同发展态势良好。
          </p>
        </div>
      </div>
    </div>
  );
};

const AggregationTemporalMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const temporalData = [
    { name: '第一季度', year: '2023', 支出: 1900, cumulative: 1900, qoq: '-' },
    { name: '第二季度', year: '2023', 支出: 2100, cumulative: 4000, qoq: '+10.5%' },
    { name: '第三季度', year: '2023', 支出: 2200, cumulative: 6200, qoq: '+4.8%' },
    { name: '第四季度', year: '2023', 支出: 2700, cumulative: 8900, qoq: '+22.7%' },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-inner flex-shrink-0 border border-emerald-200">
          <Sparkles className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 时间聚合分析</span>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-4xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <p className="text-sm text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-700">分析结果：</span>按季度对全年支出进行聚合后，我们发现去年湖北省一般公共预算支出总计 <span className="text-emerald-600 font-bold">8,900 亿元</span>。从时间分布上看，支出节奏呈现明显的"前低后高、逐季递增"态势。一季度开局较为平稳，随后稳步发力，而到了第四季度，支出规模激增至 2,700 亿元，环比大幅增长了近 23%，这反映出年末财政资金在加速拨付以托底经济运行。
        </p>

        <div className="flex bg-slate-100 p-1 rounded-lg w-fit">
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'chart' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('chart')}
          >
            <LineChartIcon className="w-3.5 h-3.5 inline mr-1" /> 图表视图
          </button>
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'table' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('table')}
          >
            <Table className="w-3.5 h-3.5 inline mr-1" /> 表格视图
          </button>
        </div>

        {viewMode === 'chart' ? (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={temporalData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <RechartsTooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Line type="monotone" dataKey="支出" name="支出 (亿元)" stroke="#10b981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">年度</th>
                  <th className="px-4 py-3">时期</th>
                  <th className="px-4 py-3 text-right">本季度支出(亿元)</th>
                  <th className="px-4 py-3 text-right">累计支出(亿元)</th>
                  <th className="px-4 py-3 text-right">环比增长</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-600">
                {temporalData.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3">{row.year}</td>
                    <td className="px-4 py-3 font-medium text-slate-700">{row.name}</td>
                    <td className="px-4 py-3 text-right">{row.支出}</td>
                    <td className="px-4 py-3 text-right">{row.cumulative}</td>
                    <td className={`px-4 py-3 text-right ${row.qoq.startsWith('+') ? 'text-emerald-600' : 'text-slate-500'}`}>{row.qoq}</td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-bold text-slate-800">
                  <td className="px-4 py-3">2023</td>
                  <td className="px-4 py-3">全年合计</td>
                  <td className="px-4 py-3 text-right">8,900</td>
                  <td className="px-4 py-3 text-right">8,900</td>
                  <td className="px-4 py-3 text-right">-</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
        
        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
          <h4 className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            将月度明细数据按季度分组求和后（时间聚合），全年支出呈现“前低后高”的趋势，四季度支出力度最大。这表明支出进度符合预算安排节奏，并在年末有效发挥了财政资金的逆周期调节作用，保障了重点项目资金需求。
          </p>
        </div>
      </div>
    </div>
  );
};

const AggregationOrgMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const orgData = [
    { name: '综合计划处', year: '2023', budget: 15000, execution: 14400, 执行率: 96, status: '领先' },
    { name: '高新技术处', year: '2023', budget: 32000, execution: 30400, 执行率: 95, status: '领先' },
    { name: '成果转化处', year: '2023', budget: 28000, execution: 25480, 执行率: 91, status: '正常' },
    { name: '直属事业单位', year: '2023', budget: 45000, execution: 40050, 执行率: 89, status: '滞后' },
    { name: '基础研究处', year: '2023', budget: 20000, execution: 17600, 执行率: 88, status: '滞后' },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shadow-inner flex-shrink-0 border border-amber-200">
          <Sparkles className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 组织聚合分析</span>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-4xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <p className="text-sm text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-700">分析结果：</span>通过对科技厅下属 5 个核心处室及直属单位的执行明细进行加权汇总，测算出全厅年度整体预算执行率为 <span className="text-amber-600 font-bold">92.5%</span>，处于优良水平。穿透到具体处室来看，综合计划处（96%）和高新技术处（95%）的资金拨付最为高效；相比之下，基础研究处（88%）和直属单位（89%）略微拖累了整体进度，可能与基础科研项目周期长、跨年结算多有关。
        </p>

        <div className="flex bg-slate-100 p-1 rounded-lg w-fit">
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'chart' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('chart')}
          >
            <BarChart3 className="w-3.5 h-3.5 inline mr-1" /> 图表视图
          </button>
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'table' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('table')}
          >
            <Table className="w-3.5 h-3.5 inline mr-1" /> 表格视图
          </button>
        </div>

        {viewMode === 'chart' ? (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={orgData} layout="vertical" margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} width={100} />
                <RechartsTooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="执行率" name="执行率 (%)" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={24}>
                  {orgData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.执行率 > 90 ? '#f59e0b' : '#fbbf24'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">处室/单位</th>
                  <th className="px-4 py-3">年度</th>
                  <th className="px-4 py-3 text-right">预算数(万元)</th>
                  <th className="px-4 py-3 text-right">执行数(万元)</th>
                  <th className="px-4 py-3 text-right">执行进度</th>
                  <th className="px-4 py-3 text-center">进度评估</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-600">
                {orgData.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-700">{row.name}</td>
                    <td className="px-4 py-3">{row.year}</td>
                    <td className="px-4 py-3 text-right">{row.budget.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right">{row.execution.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right">{row.执行率}%</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        row.status === '领先' ? 'bg-emerald-100 text-emerald-800' : 
                        row.status === '滞后' ? 'bg-rose-100 text-rose-800' : 
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-bold text-slate-800">
                  <td className="px-4 py-3">全厅合计</td>
                  <td className="px-4 py-3">2023</td>
                  <td className="px-4 py-3 text-right">140,000</td>
                  <td className="px-4 py-3 text-right">127,930</td>
                  <td className="px-4 py-3 text-right text-amber-600">91.4%</td>
                  <td className="px-4 py-3 text-center">-</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
        
        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
          <h4 className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            通过对科技厅下属各处室及直属单位的执行数据进行加权汇总（组织聚合），发现综合计划处和高新技术处执行进度较快，资金使用效益良好，体现了对科技创新的大力支持。基础研究处受部分跨年科研项目影响，执行率相对较低，建议后续加强跨期项目资金管理。
          </p>
        </div>
      </div>
    </div>
  );
};

const AggregationCategoryMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b'];
  const categoryData = [
    { name: '教育支出', year: '2023', value: 1780, percent: '20.0%' },
    { name: '社保和就业', year: '2023', value: 1602, percent: '18.0%' },
    { name: '卫生健康', year: '2023', value: 1335, percent: '15.0%' },
    { name: '农林水支出', year: '2023', value: 1068, percent: '12.0%' },
    { name: '交通运输', year: '2023', value: 712, percent: '8.0%' },
    { name: '其他支出', year: '2023', value: 2403, percent: '27.0%' },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 shadow-inner flex-shrink-0 border border-purple-200">
          <Sparkles className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 分类聚合分析</span>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-4xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <p className="text-sm text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-700">分析结果：</span>将数万条底层支出明细按"功能科目大类"重新归集后，去年的支出结构一目了然。在总计 8,900 亿元的支出中，教育（1,780亿元）、社会保障和就业（1,602亿元）、卫生健康（1,335亿元）这三大核心民生板块稳居前三，合计占比高达 <span className="text-purple-600 font-bold">53%</span>。这说明在财政紧平衡状态下，资金依然在向"三保"领域强力倾斜，支出刚性特征显著。
        </p>

        <div className="flex bg-slate-100 p-1 rounded-lg w-fit">
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'chart' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('chart')}
          >
            <PieChartIcon className="w-3.5 h-3.5 inline mr-1" /> 图表视图
          </button>
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'table' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('table')}
          >
            <Table className="w-3.5 h-3.5 inline mr-1" /> 表格视图
          </button>
        </div>

        {viewMode === 'chart' ? (
          <div className="h-80 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  dataKey="value"
                  nameKey="name"
                  label={(props) => `${props.name} ${props.payload.percent}`}
                  labelLine={true}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value: number) => `${value} 亿元`} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">功能分类</th>
                  <th className="px-4 py-3">年度</th>
                  <th className="px-4 py-3 text-right">支出(亿元)</th>
                  <th className="px-4 py-3 text-right">比重</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-600">
                {categoryData.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-700 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                      {row.name}
                    </td>
                    <td className="px-4 py-3">{row.year}</td>
                    <td className="px-4 py-3 text-right">{row.value}</td>
                    <td className="px-4 py-3 text-right">{row.percent}</td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-bold text-slate-800">
                  <td className="px-4 py-3 pl-8">总计</td>
                  <td className="px-4 py-3">2023</td>
                  <td className="px-4 py-3 text-right">8,900</td>
                  <td className="px-4 py-3 text-right">100%</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
        
        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
          <h4 className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            将数万条明细支出科目按功能大类分组汇总后（分类聚合），可以看出湖北省坚持“三保”底线，民生类支出占据绝对主导。财政资金切实惠及民生，支出导向明确，结构持续优化。
          </p>
        </div>
      </div>
    </div>
  );
};

const PensionHistoryMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const [region, setRegion] = useState<'全部' | '襄阳市' | '宜昌市'>('全部');
  
  const rawData = [
    { year: '2021', region: '襄阳市', income: 250.5, expenditure: 230.2 },
    { year: '2021', region: '宜昌市', income: 95.2, expenditure: 85.5 },
    { year: '2022', region: '襄阳市', income: 265.8, expenditure: 275.5 },
    { year: '2022', region: '宜昌市', income: 102.5, expenditure: 98.6 },
    { year: '2023', region: '襄阳市', income: 280.3, expenditure: 270.8 },
    { year: '2023', region: '宜昌市', income: 110.2, expenditure: 105.9 },
    { year: '2024', region: '襄阳市', income: 295.6, expenditure: 310.5 },
    { year: '2024', region: '宜昌市', income: 118.6, expenditure: 125.4 },
    { year: '2025', region: '襄阳市', income: 315.4, expenditure: 345.3 },
    { year: '2025', region: '宜昌市', income: 125.3, expenditure: 142.7 },
  ];

  const chartData = (() => {
    const years = Array.from(new Set(rawData.map(d => d.year)));
    return years.map(year => {
      const yearData = rawData.filter(d => d.year === year && (region === '全部' || d.region === region));
      const income = yearData.reduce((sum, d) => sum + d.income, 0);
      const expenditure = yearData.reduce((sum, d) => sum + d.expenditure, 0);
      const difference = income - expenditure;
      return {
        year,
        收入: parseFloat(income.toFixed(1)),
        支出: parseFloat(expenditure.toFixed(1)),
        差额: parseFloat(difference.toFixed(1)),
      };
    });
  })();

  const tableData = rawData.filter(d => region === '全部' || d.region === region).map(d => ({
    ...d,
    difference: parseFloat((d.income - d.expenditure).toFixed(1))
  }));

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shadow-inner flex-shrink-0 border border-blue-200">
          <Database className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 历史数据查询</span>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-4xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <p className="text-sm text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-700">查询结果：</span>已为您提取 2021-2025 年襄阳市和宜昌市职工养老保险收支数据。从历史数据来看，两市的养老保险收入和支出均呈逐年上升趋势。其中，襄阳市的收支规模整体高于宜昌市。值得注意的是，近年来两市的支出增速均略快于收入增速。
        </p>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex bg-slate-100 p-1 rounded-lg w-fit">
            <button 
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'chart' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('chart')}
            >
              <LineChartIcon className="w-3.5 h-3.5 inline mr-1" /> 图表视图
            </button>
            <button 
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'table' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('table')}
            >
              <Table className="w-3.5 h-3.5 inline mr-1" /> 表格视图
            </button>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">分析区划：</span>
            <select
              className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-md px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
              value={region}
              onChange={(e) => setRegion(e.target.value as any)}
            >
              <option value="全部">全部</option>
              <option value="襄阳市">襄阳市</option>
              <option value="宜昌市">宜昌市</option>
            </select>
          </div>
        </div>

        {viewMode === 'chart' ? (
          <ChartWrapper title="养老保险收支历史趋势分析">
            {(isMaximized) => (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <RechartsTooltip 
                    cursor={{ fill: '#f8fafc' }} 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                  <Bar 
                    dataKey="差额" 
                    name="收支差额(亿元)" 
                    fill="#cbd5e1" 
                    radius={[4, 4, 0, 0]} 
                    barSize={isMaximized ? 40 : 20}
                    onClick={(data) => console.log('Selected Year Gap:', data)}
                    className="cursor-pointer"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.差额 >= 0 ? '#34d399' : '#f87171'} fillOpacity={0.6} className="hover:opacity-80 transition-opacity" />
                    ))}
                  </Bar>
                  <Line type="monotone" dataKey="收入" name="收入(亿元)" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6, strokeWidth: 0 }} />
                  <Line type="monotone" dataKey="支出" name="支出(亿元)" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6, strokeWidth: 0 }} />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </ChartWrapper>
        ) : (
          <SmartDataTable 
            data={tableData} 
            columns={[
              { key: 'year', label: '年份' },
              { key: 'region', label: '地区' },
              { key: 'income', label: '收入(亿元)', align: 'right' },
              { key: 'expenditure', label: '支出(亿元)', align: 'right' },
              { key: 'difference', label: '差额(亿元)', align: 'right' }
            ]} 
            showTotal={true}
            totalKeys={['income', 'expenditure', 'difference']}
          />
        )}

        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mt-4">
          <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            从近五年的历史数据来看，襄阳和宜昌两市的养老保险基金运行总体平稳，但收支剪刀差有缩小的趋势。特别是襄阳市，2024年和2025年出现了当期收不抵支的情况（差额为负），这主要与人口老龄化加剧导致退休人员增加、养老金刚性支出增长较快有关。建议密切关注基金运行态势，加强基金中长期测算，提前谋划应对措施。
          </p>
        </div>
      </div>
    </div>
  );
};

const PensionForecastMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const [region, setRegion] = useState<'全部' | '襄阳市' | '宜昌市'>('全部');
  
  const rawData = [
    { year: '2021', region: '襄阳市', income: 250.5, expenditure: 230.2 },
    { year: '2021', region: '宜昌市', income: 95.2, expenditure: 85.5 },
    { year: '2022', region: '襄阳市', income: 265.8, expenditure: 275.5 },
    { year: '2022', region: '宜昌市', income: 102.5, expenditure: 98.6 },
    { year: '2023', region: '襄阳市', income: 280.3, expenditure: 270.8 },
    { year: '2023', region: '宜昌市', income: 110.2, expenditure: 105.9 },
    { year: '2024', region: '襄阳市', income: 295.6, expenditure: 310.5 },
    { year: '2024', region: '宜昌市', income: 118.6, expenditure: 125.4 },
    { year: '2025', region: '襄阳市', income: 315.4, expenditure: 345.3 },
    { year: '2025', region: '宜昌市', income: 125.3, expenditure: 142.7 },
    { year: '2026(预测)', region: '襄阳市', income: 330.5, expenditure: 385.6, isForecast: true },
    { year: '2026(预测)', region: '宜昌市', income: 132.4, expenditure: 160.5, isForecast: true },
  ];

  const chartData = (() => {
    const years = Array.from(new Set(rawData.map(d => d.year)));
    return years.map(year => {
      const yearData = rawData.filter(d => d.year === year && (region === '全部' || d.region === region));
      const income = yearData.reduce((sum, d) => sum + d.income, 0);
      const expenditure = yearData.reduce((sum, d) => sum + d.expenditure, 0);
      const difference = income - expenditure;
      return {
        year,
        收入: parseFloat(income.toFixed(1)),
        支出: parseFloat(expenditure.toFixed(1)),
        差额: parseFloat(difference.toFixed(1)),
        isForecast: yearData.some(d => d.isForecast)
      };
    });
  })();

  const tableData = rawData.filter(d => region === '全部' || d.region === region).map(d => ({
    ...d,
    difference: parseFloat((d.income - d.expenditure).toFixed(1))
  }));

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 shadow-inner flex-shrink-0 border border-purple-200">
          <TrendingUp className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 数据预测与风险研判</span>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-4xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <p className="text-sm text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-700">预测与风险研判：</span>基于 ARIMA 时间序列模型对 2021-2025 年数据的拟合预测，2026年两市的养老保险支出压力将进一步加剧。
          <br/><br/>
          <span className="text-rose-600 font-medium">风险提示：</span><br/>
          1. 襄阳市预计 2026 年支出将达到 385.6 亿元，而收入预测为 330.5 亿元，当期收支缺口可能扩大至 <span className="font-bold">55.1 亿元</span>。<br/>
          2. 宜昌市预计 2026 年支出将达到 160.5 亿元，收入预测为 132.4 亿元，当期缺口预计为 <span className="font-bold">28.1 亿元</span>。<br/>
          两市均面临“支出增长率持续高于收入增长率”的结构性风险，建议提前谋划省级统筹调剂金申请或拓宽基金收入渠道。
        </p>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex bg-slate-100 p-1 rounded-lg w-fit">
            <button 
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'chart' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('chart')}
            >
              <LineChartIcon className="w-3.5 h-3.5 inline mr-1" /> 图表视图
            </button>
            <button 
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'table' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('table')}
            >
              <Table className="w-3.5 h-3.5 inline mr-1" /> 表格视图
            </button>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">分析区划：</span>
            <select
              className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-md px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 cursor-pointer"
              value={region}
              onChange={(e) => setRegion(e.target.value as any)}
            >
              <option value="全部">全部</option>
              <option value="襄阳市">襄阳市</option>
              <option value="宜昌市">宜昌市</option>
            </select>
          </div>
        </div>

        {viewMode === 'chart' ? (
          <ChartWrapper title="养老保险收支预测分析">
            {(isMaximized) => (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <RechartsTooltip 
                    cursor={{ fill: '#f8fafc' }} 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                  <ReferenceArea x1="2025" x2="2026(预测)" />
                  <Bar 
                    dataKey="差额" 
                    name="收支差额(亿元)" 
                    fill="#cbd5e1" 
                    radius={[4, 4, 0, 0]} 
                    barSize={isMaximized ? 40 : 20}
                    onClick={(data) => console.log('Selected Forecast Year Gap:', data)}
                    className="cursor-pointer"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.差额 >= 0 ? '#34d399' : '#f87171'} fillOpacity={0.6} className="hover:opacity-80 transition-opacity" />
                    ))}
                  </Bar>
                  <Line type="monotone" dataKey="收入" name="预测收入(亿元)" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4, fill: '#fff', strokeWidth: 2 }} />
                  <Line type="monotone" dataKey="支出" name="预测支出(亿元)" stroke="#f43f5e" strokeWidth={3} dot={{ r: 4, fill: '#fff', strokeWidth: 2 }} />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </ChartWrapper>
        ) : (
          <SmartDataTable 
            data={tableData} 
            columns={[
              { key: 'year', label: '年份' },
              { key: 'region', label: '区划' },
              { key: 'income', label: '预测收入 (亿元)', align: 'right' },
              { key: 'expenditure', label: '预测支出 (亿元)', align: 'right' },
              { key: 'difference', label: '收支差额 (亿元)', align: 'right' }
            ]} 
            showTotal={false}
          />
        )}

        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mt-4">
          <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            基于历史数据趋势，襄阳和宜昌两市的养老保险基金支出增速均快于收入增速。特别是襄阳市，预测在2026年将面临较大的收支缺口。建议加强基金精算分析，优化支出结构，并积极争取上级财政补助，确保基金平稳运行。
          </p>
        </div>
      </div>
    </div>
  );
};

const DrilldownTemporalMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const data = [
    { region: '武汉市', month: '7月', value: 45.2 },
    { region: '武汉市', month: '8月', value: 38.5 },
    { region: '武汉市', month: '9月', value: 52.8 },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 shadow-inner flex-shrink-0 border border-teal-200">
          <CalendarDays className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 时间展开分析</span>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-4xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <p className="text-sm text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-700">分析结果：</span>第三季度各月收入情况已展开。9月份收入最高（52.8亿元），8月份出现回落（38.5亿元）。
        </p>

        <div className="flex bg-slate-100 p-1 rounded-lg w-fit">
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'chart' ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('chart')}
          >
            <BarChart2 className="w-3.5 h-3.5 inline mr-1" /> 图表视图
          </button>
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'table' ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('table')}
          >
            <Table className="w-3.5 h-3.5 inline mr-1" /> 表格视图
          </button>
        </div>

        {viewMode === 'chart' ? (
          <ChartWrapper title="第三季度月度收入趋势分析">
            {(isMaximized) => (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <RechartsTooltip 
                    cursor={{ fill: '#f8fafc' }} 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                  />
                  <Bar 
                    dataKey="value" 
                    name="收入 (亿元)" 
                    fill="#14b8a6" 
                    radius={[4, 4, 0, 0]} 
                    barSize={isMaximized ? 60 : 40}
                    onClick={(data) => console.log('Selected Month:', data)}
                    className="cursor-pointer"
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} className="hover:opacity-80 transition-opacity" />
                    ))}
                  </Bar>
                  {isMaximized && <Legend verticalAlign="top" height={36} />}
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartWrapper>
        ) : (
          <SmartDataTable 
            data={data} 
            columns={[
              { key: 'region', label: '区划' },
              { key: 'month', label: '月份' },
              { key: 'value', label: '收入 (亿元)', align: 'right' }
            ]} 
            showTotal={true}
            totalKeys={['value']}
          />
        )}

        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mt-4">
          <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teal-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            将第三季度数据下钻至月度后发现，9月份呈现显著的“季末冲刺”特征，收入规模大幅领先。而8月份受高温假及部分行业淡季影响，收入出现阶段性低谷。建议在后续月份平滑征收节奏，避免过度依赖季末集中入库。
          </p>
        </div>
      </div>
    </div>
  );
};

const DrilldownOrgMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const data = [
    { name: '办公室', budget: 12.5, actual: 11.8, rate: 94.4 },
    { name: '规划财务处', budget: 8.2, actual: 7.9, rate: 96.3 },
    { name: '基础教育处', budget: 45.0, actual: 42.5, rate: 94.4 },
    { name: '高等教育处', budget: 38.5, actual: 32.1, rate: 83.4 },
    { name: '职业教育处', budget: 25.0, actual: 23.5, rate: 94.0 },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 shadow-inner flex-shrink-0 border border-rose-200">
          <Building2 className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 组织展开分析</span>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-4xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <p className="text-sm text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-700">分析结果：</span>部门汇总数据已展开至各处室。规划财务处执行率最高（96.3%），高等教育处执行率偏低（83.4%）。
        </p>

        <div className="flex bg-slate-100 p-1 rounded-lg w-fit">
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'chart' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('chart')}
          >
            <BarChart2 className="w-3.5 h-3.5 inline mr-1" /> 图表视图
          </button>
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'table' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('table')}
          >
            <Table className="w-3.5 h-3.5 inline mr-1" /> 表格视图
          </button>
        </div>

        {viewMode === 'chart' ? (
          <ChartWrapper title="部门汇总数据展开分析">
            {(isMaximized) => (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} domain={[0, 100]} />
                  <RechartsTooltip 
                    cursor={{ fill: '#f8fafc' }} 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                  <Bar 
                    yAxisId="left" 
                    dataKey="budget" 
                    name="预算金额 (万元)" 
                    fill="#fecdd3" 
                    radius={[4, 4, 0, 0]} 
                    barSize={isMaximized ? 30 : 20}
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-budget-${index}`} className="hover:opacity-80 transition-opacity" />
                    ))}
                  </Bar>
                  <Bar 
                    yAxisId="left" 
                    dataKey="actual" 
                    name="实际支出 (万元)" 
                    fill="#fb7185" 
                    radius={[4, 4, 0, 0]} 
                    barSize={isMaximized ? 30 : 20}
                    onClick={(data) => console.log('Selected Actual:', data)}
                    className="cursor-pointer"
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-actual-${index}`} className="hover:opacity-80 transition-opacity" />
                    ))}
                  </Bar>
                  <Line 
                    yAxisId="right" 
                    type="monotone" 
                    dataKey="rate" 
                    name="执行率 (%)" 
                    stroke="#e11d48" 
                    strokeWidth={3} 
                    dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} 
                    activeDot={{ r: 6, strokeWidth: 0 }} 
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </ChartWrapper>
        ) : (
          <SmartDataTable 
            data={data} 
            columns={[
              { key: 'name', label: '处室' },
              { key: 'budget', label: '预算金额 (万元)', align: 'right' },
              { key: 'actual', label: '实际支出 (万元)', align: 'right' },
              { key: 'rate', label: '执行率 (%)', align: 'right' }
            ]} 
            showTotal={true}
            totalKeys={['budget', 'actual']}
          />
        )}

        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mt-4">
          <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-rose-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            下钻到处室层级后，暴露出高等教育处执行进度滞后的问题（83.4%），拉低了部门整体执行率。经初步排查，可能与部分高校科研设备采购项目招投标流程延期有关。建议重点督办该处室的重大项目执行进度。
          </p>
        </div>
      </div>
    </div>
  );
};

const DrilldownCategoryMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const data = [
    { name: '基础教育', value: 185.6, percent: 45.2 },
    { name: '高等教育', value: 120.4, percent: 29.3 },
    { name: '职业教育', value: 65.8, percent: 16.0 },
    { name: '特殊教育', value: 25.5, percent: 6.2 },
    { name: '其他教育', value: 13.2, percent: 3.3 },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shadow-inner flex-shrink-0 border border-amber-200">
          <BookOpen className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 分类展开分析</span>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-4xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <p className="text-sm text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-700">分析结果：</span>教育支出大类已展开至明细科目。基础教育支出占比最大（45.2%），其次是高等教育（29.3%）。
        </p>

        <div className="flex bg-slate-100 p-1 rounded-lg w-fit">
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'chart' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('chart')}
          >
            <PieChartIcon className="w-3.5 h-3.5 inline mr-1" /> 图表视图
          </button>
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'table' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('table')}
          >
            <Table className="w-3.5 h-3.5 inline mr-1" /> 表格视图
          </button>
        </div>

        {viewMode === 'chart' ? (
          <ChartWrapper title="收入科目分类构成分析">
            {(isMaximized) => (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={isMaximized ? 100 : 60}
                    outerRadius={isMaximized ? 180 : 100}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                    labelLine={true}
                    onClick={(data) => console.log('Selected:', data)}
                    className="cursor-pointer"
                  >
                    {data.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={['#f59e0b', '#fbbf24', '#fcd34d', '#fde68a', '#fef3c7'][index % 5]} 
                        className="hover:opacity-80 transition-opacity"
                      />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    formatter={(value: number) => [`${value} 亿元`, '支出']} 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                  />
                  {isMaximized && <Legend verticalAlign="bottom" height={36} />}
                </PieChart>
              </ResponsiveContainer>
            )}
          </ChartWrapper>
        ) : (
          <SmartDataTable 
            data={data} 
            columns={[
              { key: 'name', label: '明细科目' },
              { key: 'value', label: '支出 (亿元)', align: 'right' },
              { key: 'percent', label: '占比 (%)', align: 'right' }
            ]} 
            showTotal={true}
            totalKeys={['value', 'percent']}
          />
        )}

        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mt-4">
          <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            教育支出结构显示，基础教育占据了近半壁江山，体现了财政对义务教育阶段的重点保障。同时，职业教育支出占比（16.0%）稳步提升，反映出当前产教融合及技能型人才培养的政策导向正在落地见效。
          </p>
        </div>
      </div>
    </div>
  );
};

const DrilldownSpatialMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const data = [
    { region: '武汉市', value: 450.2, percent: 35.2 },
    { region: '襄阳市', value: 280.5, percent: 21.9 },
    { region: '宜昌市', value: 245.8, percent: 19.2 },
    { region: '黄石市', value: 120.4, percent: 9.4 },
    { region: '十堰市', value: 115.2, percent: 9.0 },
    { region: '其他', value: 68.5, percent: 5.3 },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 shadow-inner flex-shrink-0 border border-indigo-200">
          <MapPin className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 空间展开分析</span>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-4xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <p className="text-sm text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-700">分析结果：</span>全省收入空间分布已展开。武汉市作为核心增长极，贡献了全省 35.2% 的财政收入，区域集中度较高。
        </p>

        <div className="flex bg-slate-100 p-1 rounded-lg w-fit">
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'chart' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('chart')}
          >
            <BarChart2 className="w-3.5 h-3.5 inline mr-1" /> 图表视图
          </button>
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'table' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('table')}
          >
            <Table className="w-3.5 h-3.5 inline mr-1" /> 表格视图
          </button>
        </div>

        {viewMode === 'chart' ? (
          <ChartWrapper title="全省财政收入空间分布分析">
            {(isMaximized) => (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="region" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <RechartsTooltip 
                    cursor={{ fill: '#f8fafc' }} 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                  />
                  <Bar 
                    dataKey="value" 
                    name="收入 (亿元)" 
                    fill="#6366f1" 
                    radius={[4, 4, 0, 0]} 
                    barSize={isMaximized ? 60 : 40}
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} className="hover:opacity-80 transition-opacity" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartWrapper>
        ) : (
          <SmartDataTable 
            data={data} 
            columns={[
              { key: 'region', label: '区划' },
              { key: 'value', label: '收入 (亿元)', align: 'right' },
              { key: 'percent', label: '占比 (%)', align: 'right' }
            ]} 
            showTotal={true}
            totalKeys={['value', 'percent']}
          />
        )}

        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mt-4">
          <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            空间分布显示，我省财政收入呈现明显的“一主两副”格局，武汉、襄阳、宜昌三市合计占比超过 75%。这种高度集中的空间结构有利于发挥规模效应，但也意味着全省财政稳增长对核心城市的依赖度较高。建议继续实施区域协调发展战略，培育更多新的增长极。
          </p>
        </div>
      </div>
    </div>
  );
};

const ComparisonYoYMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const data = [
    { category: '税收收入', current: 450.2, previous: 420.5, growth: 7.1, status: 'up' },
    { category: '非税收入', current: 120.5, previous: 135.2, growth: -10.9, status: 'down' },
    { category: '转移性收入', current: 85.6, previous: 80.1, growth: 6.9, status: 'up' },
    { category: '债务收入', current: 50.0, previous: 45.0, growth: 11.1, status: 'up' },
    { category: '其他收入', current: 12.4, previous: 11.8, growth: 5.1, status: 'up' },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-cyan-100 flex items-center justify-center text-cyan-600 shadow-inner flex-shrink-0 border border-cyan-200">
          <CalendarDays className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 数据对比分析</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">时间对比 (同比)</span>
        </div>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-5xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-cyan-500 rounded-full"></span>
              今年收入跟去年比怎么样
            </h3>
            <p className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <Activity className="w-3 h-3" />
              分析动作：当期值 vs 去年同期值
            </p>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-lg w-fit shrink-0">
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'chart' ? 'bg-white text-cyan-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('chart')}
            >
              <BarChart2 className="w-3.5 h-3.5 inline mr-1" /> 图表
            </button>
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'table' ? 'bg-white text-cyan-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('table')}
            >
              <Table className="w-3.5 h-3.5 inline mr-1" /> 表格
            </button>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-xl border-l-4 border-slate-200">
          <span className="font-black text-slate-800">分析结果：</span>今年各项收入与去年同期相比，整体呈增长态势。其中，税收收入同比增长 7.1%，债务收入增长最快，达到 11.1%。但非税收入出现了 10.9% 的负增长。
        </p>

        <div className="min-h-[350px]">
          {viewMode === 'chart' ? (
            <ChartWrapper title="时间对比 (同比)可视化">
              {(isMaximized) => (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b', fontWeight: 600 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <RechartsTooltip 
                      cursor={{ fill: '#f8fafc' }} 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 600, paddingTop: '20px' }} />
                    <Bar dataKey="current" name="今年收入 (亿元)" fill="#06b6d4" radius={[6, 6, 0, 0]} barSize={isMaximized ? 40 : 30} />
                    <Bar dataKey="previous" name="去年收入 (亿元)" fill="#cbd5e1" radius={[6, 6, 0, 0]} barSize={isMaximized ? 40 : 30} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartWrapper>
          ) : (
            <SmartDataTable 
              data={data} 
              columns={[
                { key: 'category', label: '收入类别' },
                { key: 'current', label: '今年收入 (亿元)', align: 'right' },
                { key: 'previous', label: '去年收入 (亿元)', align: 'right' },
                { key: 'growth', label: '同比增幅 (%)', align: 'right' }
              ]} 
              showTotal={true}
              totalKeys={['current', 'previous']}
            />
          )}
        </div>

        <div className="bg-cyan-50/50 rounded-2xl p-6 border border-cyan-100 mt-4 relative overflow-hidden">
          <div className="relative z-10">
            <h4 className="text-cyan-900 font-black mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              深度解读与决策建议
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed font-medium">
              同比数据显示，税收收入发挥了“压舱石”作用，保持了7.1%的稳健增长，说明实体经济恢复态势良好。非税收入的下降（-10.9%）主要受减费让利政策及一次性收入减少影响，属于主动调控的合理回落. 整体收入结构进一步优化，财政收入质量稳步提升。
            </p>
          </div>
          <div className="absolute -right-8 -bottom-8 opacity-10 text-cyan-500">
            <BrainCircuit className="w-32 h-32" />
          </div>
        </div>
      </div>
    </div>
  );
};

const ComparisonMoMMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const data = [
    { category: '社会保障', current: 85.4, previous: 76.0, change: 9.4, rate: 12.4 },
    { category: '教育支出', current: 62.1, previous: 58.5, change: 3.6, rate: 6.2 },
    { category: '医疗卫生', current: 45.8, previous: 43.2, change: 2.6, rate: 6.0 },
    { category: '一般公共服务', current: 30.5, previous: 31.5, change: -1.0, rate: -3.2 },
    { category: '城乡社区', current: 28.2, previous: 27.5, change: 0.7, rate: 2.5 },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shadow-inner flex-shrink-0 border border-blue-200">
          <TrendingUp className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 数据对比分析</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">时间对比 (环比)</span>
        </div>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-5xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-blue-500 rounded-full"></span>
              这个月比上个月变化多少
            </h3>
            <p className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <Activity className="w-3 h-3" />
              分析动作：当期值 vs 上期值
            </p>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-lg w-fit shrink-0">
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'chart' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('chart')}
            >
              <BarChart2 className="w-3.5 h-3.5 inline mr-1" /> 图表
            </button>
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'table' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('table')}
            >
              <Table className="w-3.5 h-3.5 inline mr-1" /> 表格
            </button>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-xl border-l-4 border-slate-200">
          <span className="font-black text-slate-800">分析结果：</span>本月财政支出环比上月增长 5.8%。其中，社会保障支出环比大幅增加 12.4%，主要由于季节性补贴发放；而一般公共服务支出环比下降 3.2%，体现了紧日子要求。
        </p>

        <div className="min-h-[350px]">
          {viewMode === 'chart' ? (
            <ChartWrapper title="时间对比 (环比)可视化">
              {(isMaximized) => (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b', fontWeight: 600 }} />
                    <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <RechartsTooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 600, paddingTop: '20px' }} />
                    <Bar yAxisId="left" dataKey="current" name="本月支出 (亿元)" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={isMaximized ? 40 : 30} />
                    <Bar yAxisId="left" dataKey="previous" name="上月支出 (亿元)" fill="#94a3b8" radius={[6, 6, 0, 0]} barSize={isMaximized ? 40 : 30} />
                    <Line yAxisId="right" type="monotone" dataKey="rate" name="环比增长 (%)" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, fill: '#fff', strokeWidth: 2 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </ChartWrapper>
          ) : (
            <SmartDataTable 
              data={data} 
              columns={[
                { key: 'category', label: '支出类别' },
                { key: 'current', label: '本月支出 (亿元)', align: 'right' },
                { key: 'previous', label: '上月支出 (亿元)', align: 'right' },
                { key: 'change', label: '环比变动 (亿元)', align: 'right' },
                { key: 'rate', label: '环比增长 (%)', align: 'right' }
              ]} 
              showTotal={true}
              totalKeys={['current', 'previous', 'change']}
            />
          )}
        </div>

        <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100 mt-4 relative overflow-hidden">
          <div className="relative z-10">
            <h4 className="text-blue-900 font-black mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              深度解读与决策建议
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed font-medium">
              环比分析揭示了财政支出的短期波动规律。社保支出的季节性增长符合预期，反映了民生保障的及时性。一般公共服务支出的环比下降，说明行政运行成本得到了有效控制。建议继续监控后续月份的支出波动，确保全年预算平稳运行。
            </p>
          </div>
          <div className="absolute -right-8 -bottom-8 opacity-10 text-blue-500">
            <BrainCircuit className="w-32 h-32" />
          </div>
        </div>
      </div>
    </div>
  );
};

const ComparisonSpatialMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const data = [
    { category: '教育支出', fuzhou: 125.4, xiamen: 138.2, diff: -12.8, ratio: 0.91 },
    { category: '科技研发', fuzhou: 45.2, xiamen: 62.5, diff: -17.3, ratio: 0.72 },
    { category: '社会保障', fuzhou: 156.8, xiamen: 142.5, diff: 14.3, ratio: 1.10 },
    { category: '基础设施', fuzhou: 210.5, xiamen: 185.0, diff: 25.5, ratio: 1.14 },
    { category: '环境保护', fuzhou: 35.6, xiamen: 38.4, diff: -2.8, ratio: 0.93 },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 shadow-inner flex-shrink-0 border border-indigo-200">
          <Building2 className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 数据对比分析</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">空间对比</span>
        </div>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-5xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-indigo-500 rounded-full"></span>
              福州和厦门的支出对比
            </h3>
            <p className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <Activity className="w-3 h-3" />
              分析动作：A 地区值 vs B 地区值
            </p>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-lg w-fit shrink-0">
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'chart' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('chart')}
            >
              <BarChart2 className="w-3.5 h-3.5 inline mr-1" /> 图表
            </button>
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'table' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('table')}
            >
              <Table className="w-3.5 h-3.5 inline mr-1" /> 表格
            </button>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-xl border-l-4 border-slate-200">
          <span className="font-black text-slate-800">分析结果：</span>福州市与厦门市在重点领域支出上呈现不同侧重。福州市在基础设施建设上投入更高，而厦门市在科技研发和教育领域的生均投入处于领先地位。
        </p>

        <div className="min-h-[350px]">
          {viewMode === 'chart' ? (
            <ChartWrapper title="空间对比可视化">
              {(isMaximized) => (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis dataKey="category" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b', fontWeight: 600 }} width={80} />
                    <RechartsTooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 600, paddingTop: '20px' }} />
                    <Bar dataKey="fuzhou" name="福州市 (亿元)" fill="#6366f1" radius={[0, 6, 6, 0]} barSize={20} />
                    <Bar dataKey="xiamen" name="厦门市 (亿元)" fill="#818cf8" radius={[0, 6, 6, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartWrapper>
          ) : (
            <SmartDataTable 
              data={data} 
              columns={[
                { key: 'category', label: '支出领域' },
                { key: 'fuzhou', label: '福州市 (亿元)', align: 'right' },
                { key: 'xiamen', label: '厦门市 (亿元)', align: 'right' },
                { key: 'diff', label: '差值 (亿元)', align: 'right' },
                { key: 'ratio', label: '投入比 (福/厦)', align: 'right' }
              ]} 
              showTotal={true}
              totalKeys={['fuzhou', 'xiamen', 'diff']}
            />
          )}
        </div>

        <div className="bg-indigo-50/50 rounded-2xl p-6 border border-indigo-100 mt-4 relative overflow-hidden">
          <div className="relative z-10">
            <h4 className="text-indigo-900 font-black mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              深度解读与决策建议
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed font-medium">
              空间对比分析有助于发现区域发展的差异化特征。福州作为省会，承担了更多的全省性基础设施补短板任务；厦门则充分发挥经济特区优势，在创新驱动和人才培养上投入强度更大。两市应加强经验交流，实现优势互补，共同提升财政资金使用效益。
            </p>
          </div>
          <div className="absolute -right-8 -bottom-8 opacity-10 text-indigo-500">
            <BrainCircuit className="w-32 h-32" />
          </div>
        </div>
      </div>
    </div>
  );
};

const ComparisonTargetMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const data = [
    { category: '民生工程', actual: 185.2, budget: 217.4, variance: -32.2, rate: 85.2 },
    { category: '基础设施', actual: 142.5, budget: 180.0, variance: -37.5, rate: 79.2 },
    { category: '科技创新', actual: 85.6, budget: 110.5, variance: -24.9, rate: 77.5 },
    { category: '产业扶持', actual: 65.4, budget: 104.8, variance: -39.4, rate: 62.4 },
    { category: '环境保护', actual: 49.7, budget: 62.3, variance: -12.6, rate: 79.8 },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-inner flex-shrink-0 border border-emerald-200">
          <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 数据对比分析</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">目标对比</span>
        </div>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-5xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
              实际支出和预算比差多少
            </h3>
            <p className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <Activity className="w-3 h-3" />
              分析动作：实际值 vs 计划值
            </p>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-lg w-fit shrink-0">
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'chart' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('chart')}
            >
              <BarChart2 className="w-3.5 h-3.5 inline mr-1" /> 图表
            </button>
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'table' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('table')}
            >
              <Table className="w-3.5 h-3.5 inline mr-1" /> 表格
            </button>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-xl border-l-4 border-slate-200">
          <span className="font-black text-slate-800">分析结果：</span>截至目前，重点项目实际支出 528.4 亿元，占年度预算的 78.5%，略高于序时进度。其中，民生工程执行最快，达到 85.2%；产业扶持资金执行进度 62.4%，需加快拨付。
        </p>

        <div className="min-h-[350px]">
          {viewMode === 'chart' ? (
            <ChartWrapper title="目标对比可视化">
              {(isMaximized) => (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b', fontWeight: 600 }} />
                    <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} domain={[0, 100]} />
                    <RechartsTooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 600, paddingTop: '20px' }} />
                    <Bar yAxisId="left" dataKey="actual" name="实际支出 (亿元)" fill="#10b981" radius={[6, 6, 0, 0]} barSize={isMaximized ? 40 : 30} />
                    <Bar yAxisId="left" dataKey="budget" name="年度预算 (亿元)" fill="#d1fae5" radius={[6, 6, 0, 0]} barSize={isMaximized ? 40 : 30} />
                    <Line yAxisId="right" type="monotone" dataKey="rate" name="执行进度 (%)" stroke="#059669" strokeWidth={3} dot={{ r: 4, fill: '#fff', strokeWidth: 2 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </ChartWrapper>
          ) : (
            <SmartDataTable 
              data={data} 
              columns={[
                { key: 'category', label: '项目类别' },
                { key: 'actual', label: '实际支出 (亿元)', align: 'right' },
                { key: 'budget', label: '年度预算 (亿元)', align: 'right' },
                { key: 'variance', label: '预算偏差 (亿元)', align: 'right' },
                { key: 'rate', label: '执行进度 (%)', align: 'right' }
              ]} 
              showTotal={true}
              totalKeys={['actual', 'budget', 'variance']}
            />
          )}
        </div>

        <div className="bg-emerald-50/50 rounded-2xl p-6 border border-emerald-100 mt-4 relative overflow-hidden">
          <div className="relative z-10">
            <h4 className="text-emerald-900 font-black mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              深度解读与决策建议
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed font-medium">
              目标对比分析是预算执行监控的核心。民生工程的高执行率体现了“民生优先”的财政导向。产业扶持资金进度偏慢，主要是受项目评审和验收周期影响。建议相关部门优化流程，在确保资金安全的前提下，加快资金下达进度，充分发挥财政资金的宏观调控作用。
            </p>
          </div>
          <div className="absolute -right-8 -bottom-8 opacity-10 text-emerald-500">
            <BrainCircuit className="w-32 h-32" />
          </div>
        </div>
      </div>
    </div>
  );
};

const ComparisonStructuralMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const data = [
    { category: '项目支出', current: 65.2, previous: 60.5, diff: 4.7 },
    { category: '人员经费', current: 22.4, previous: 25.0, diff: -2.6 },
    { category: '公用经费', current: 12.4, previous: 14.5, diff: -2.1 },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shadow-inner flex-shrink-0 border border-amber-200">
          <PieChartIcon className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 数据对比分析</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">结构对比</span>
        </div>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-5xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-amber-500 rounded-full"></span>
              今年的支出结构跟去年比有什么变化
            </h3>
            <p className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <Activity className="w-3 h-3" />
              分析动作：当期占比分布 vs 历史占比分布
            </p>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-lg w-fit shrink-0">
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'chart' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('chart')}
            >
              <BarChart2 className="w-3.5 h-3.5 inline mr-1" /> 图表
            </button>
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'table' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('table')}
            >
              <Table className="w-3.5 h-3.5 inline mr-1" /> 表格
            </button>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-xl border-l-4 border-slate-200">
          <span className="font-black text-slate-800">分析结果：</span>支出结构呈现“一升一降”特征：项目支出占比由去年的 60.5% 提升至 65.2%，增加了 4.7 个百分点；公用经费占比下降 2.1 个百分点，支出结构持续优化。
        </p>

        <div className="min-h-[350px]">
          {viewMode === 'chart' ? (
            <ChartWrapper title="结构对比可视化">
              {(isMaximized) => (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b', fontWeight: 600 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <RechartsTooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 600, paddingTop: '20px' }} />
                    <Bar dataKey="current" name="今年占比 (%)" fill="#f59e0b" radius={[6, 6, 0, 0]} barSize={isMaximized ? 60 : 40} />
                    <Bar dataKey="previous" name="去年占比 (%)" fill="#fef3c7" radius={[6, 6, 0, 0]} barSize={isMaximized ? 60 : 40} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartWrapper>
          ) : (
            <SmartDataTable 
              data={data} 
              columns={[
                { key: 'category', label: '支出性质' },
                { key: 'current', label: '今年占比 (%)', align: 'right' },
                { key: 'previous', label: '去年占比 (%)', align: 'right' },
                { key: 'diff', label: '占比变动 (pct)', align: 'right' }
              ]} 
              showTotal={false}
              totalKeys={[]}
            />
          )}
        </div>

        <div className="bg-amber-50/50 rounded-2xl p-6 border border-amber-100 mt-4 relative overflow-hidden">
          <div className="relative z-10">
            <h4 className="text-amber-900 font-black mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              深度解读与决策建议
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed font-medium">
              结构对比分析反映了财政政策的转型方向。项目支出占比的提升，说明财政资金更加聚焦于促发展、补短板的重点领域。公用经费占比的持续下降，是落实“过紧日子”要求的直接体现。这种结构性的优化，有助于提高财政资源的配置效率和政策实施效果。
            </p>
          </div>
          <div className="absolute -right-8 -bottom-8 opacity-10 text-amber-500">
            <BrainCircuit className="w-32 h-32" />
          </div>
        </div>
      </div>
    </div>
  );
};

const CalcProportionMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const data = [
    { region: '武昌区', income: 450.2, proportion: 25.4 },
    { region: '江汉区', income: 380.5, proportion: 21.5 },
    { region: '洪山区', income: 320.8, proportion: 18.1 },
    { region: '汉阳区', income: 260.4, proportion: 14.7 },
    { region: '其他区县', income: 358.1, proportion: 20.3 },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shadow-inner flex-shrink-0 border border-blue-200">
          <PieChartIcon className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 衍生指标计算</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">占比计算</span>
        </div>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-5xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-blue-500 rounded-full"></span>
              各区县收入占全市的比重
            </h3>
            <p className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <Calculator className="w-3 h-3" />
              计算方式：部分值 / 整体值 × 100%
            </p>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-lg w-fit shrink-0">
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'chart' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('chart')}
            >
              <PieChartIcon className="w-3.5 h-3.5 inline mr-1" /> 图表
            </button>
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'table' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('table')}
            >
              <Table className="w-3.5 h-3.5 inline mr-1" /> 表格
            </button>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-xl border-l-4 border-slate-200">
          <span className="font-black text-slate-800">计算结果：</span>武昌区收入占比最高，达到 25.4%，其次是江汉区（21.5%）和洪山区（18.1%）。前三区县合计贡献了全市 65% 的收入。
        </p>

        <div className="min-h-[350px]">
          {viewMode === 'chart' ? (
            <ChartWrapper title="占比分布可视化">
              {(isMaximized) => (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data}
                      cx="50%"
                      cy="50%"
                      innerRadius={isMaximized ? 100 : 60}
                      outerRadius={isMaximized ? 140 : 80}
                      paddingAngle={5}
                      dataKey="proportion"
                      nameKey="region"
                      label={({ region, proportion }) => `${region} ${proportion}%`}
                    >
                      {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][index % 5]} />
                      ))}
                    </Pie>
                    <RechartsTooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 600, paddingTop: '20px' }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </ChartWrapper>
          ) : (
            <SmartDataTable 
              data={data} 
              columns={[
                { key: 'region', label: '区县' },
                { key: 'income', label: '收入 (亿元)', align: 'right' },
                { key: 'proportion', label: '占比 (%)', align: 'right' }
              ]} 
              showTotal={true}
              totalKeys={['income', 'proportion']}
            />
          )}
        </div>
        
        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mt-4">
          <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            通过计算“占比”指标，可以直观反映各区县对全市财政收入的贡献度。武昌区、江汉区作为核心城区，经济体量大，收入占比领先。建议在后续资源配置中，既要巩固核心城区的财源基础，也要加大对占比偏低区县的产业扶持力度，促进区域均衡发展。
          </p>
        </div>
      </div>
    </div>
  );
};

const CalcGrowthMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const data = [
    { month: '1月', current: 120.5, previous: 110.2, growth: 9.3 },
    { month: '2月', current: 105.2, previous: 98.5, growth: 6.8 },
    { month: '3月', current: 145.8, previous: 130.4, growth: 11.8 },
    { month: '4月', current: 132.4, previous: 125.6, growth: 5.4 },
    { month: '5月', current: 150.6, previous: 138.2, growth: 9.0 },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-inner flex-shrink-0 border border-emerald-200">
          <TrendingUp className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 衍生指标计算</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">增长率计算</span>
        </div>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-5xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
              收入增长了多少
            </h3>
            <p className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <Calculator className="w-3 h-3" />
              计算方式：(当期 - 基期) / 基期 × 100%
            </p>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-lg w-fit shrink-0">
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'chart' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('chart')}
            >
              <BarChart2 className="w-3.5 h-3.5 inline mr-1" /> 图表
            </button>
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'table' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('table')}
            >
              <Table className="w-3.5 h-3.5 inline mr-1" /> 表格
            </button>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-xl border-l-4 border-slate-200">
          <span className="font-black text-slate-800">计算结果：</span>各月收入均实现正增长。其中 3 月份增长最为强劲，同比增长率达到 11.8%；4 月份增速有所放缓，为 5.4%。
        </p>

        <div className="min-h-[350px]">
          {viewMode === 'chart' ? (
            <ChartWrapper title="增长率趋势可视化">
              {(isMaximized) => (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b', fontWeight: 600 }} />
                    <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <RechartsTooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 600, paddingTop: '20px' }} />
                    <Bar yAxisId="left" dataKey="current" name="当期收入 (亿元)" fill="#10b981" radius={[6, 6, 0, 0]} barSize={isMaximized ? 40 : 30} />
                    <Bar yAxisId="left" dataKey="previous" name="基期收入 (亿元)" fill="#d1fae5" radius={[6, 6, 0, 0]} barSize={isMaximized ? 40 : 30} />
                    <Line yAxisId="right" type="monotone" dataKey="growth" name="增长率 (%)" stroke="#059669" strokeWidth={3} dot={{ r: 4, fill: '#fff', strokeWidth: 2 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </ChartWrapper>
          ) : (
            <SmartDataTable 
              data={data} 
              columns={[
                { key: 'month', label: '月份' },
                { key: 'current', label: '当期收入 (亿元)', align: 'right' },
                { key: 'previous', label: '基期收入 (亿元)', align: 'right' },
                { key: 'growth', label: '增长率 (%)', align: 'right' }
              ]} 
            />
          )}
        </div>
        
        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mt-4">
          <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            “增长率”指标揭示了收入变动的动态趋势。整体来看，上半年收入保持稳健增长态势。3月份的显著增长可能与一季度末企业集中缴税有关；4月份增速回落则提示我们需要关注后续经济动能变化，提前做好财源培植工作。
          </p>
        </div>
      </div>
    </div>
  );
};

const CalcExecutionMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const data = [
    { department: '教育局', budget: 1250, actual: 1050, rate: 84.0 },
    { department: '科技局', budget: 450, actual: 320, rate: 71.1 },
    { department: '公安局', budget: 850, actual: 790, rate: 92.9 },
    { department: '民政局', budget: 620, actual: 540, rate: 87.1 },
    { department: '卫健委', budget: 980, actual: 860, rate: 87.8 },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 shadow-inner flex-shrink-0 border border-indigo-200">
          <Activity className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 衍生指标计算</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">执行率计算</span>
        </div>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-5xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-indigo-500 rounded-full"></span>
              预算执行率是多少
            </h3>
            <p className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <Calculator className="w-3 h-3" />
              计算方式：实际支出 / 预算金额 × 100%
            </p>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-lg w-fit shrink-0">
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'chart' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('chart')}
            >
              <BarChart2 className="w-3.5 h-3.5 inline mr-1" /> 图表
            </button>
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'table' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('table')}
            >
              <Table className="w-3.5 h-3.5 inline mr-1" /> 表格
            </button>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-xl border-l-4 border-slate-200">
          <span className="font-black text-slate-800">计算结果：</span>各部门预算执行率计算完毕。公安局执行率最高（92.9%），科技局执行率偏低（71.1%），建议关注其预算执行进度。
        </p>

        <div className="min-h-[350px]">
          {viewMode === 'chart' ? (
            <ChartWrapper title="执行率可视化">
              {(isMaximized) => (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="department" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b', fontWeight: 600 }} />
                    <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} domain={[0, 100]} />
                    <RechartsTooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 600, paddingTop: '20px' }} />
                    <Bar yAxisId="left" dataKey="actual" name="实际支出 (万元)" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={isMaximized ? 40 : 30} />
                    <Bar yAxisId="left" dataKey="budget" name="预算金额 (万元)" fill="#e0e7ff" radius={[6, 6, 0, 0]} barSize={isMaximized ? 40 : 30} />
                    <Line yAxisId="right" type="monotone" dataKey="rate" name="执行率 (%)" stroke="#4338ca" strokeWidth={3} dot={{ r: 4, fill: '#fff', strokeWidth: 2 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </ChartWrapper>
          ) : (
            <SmartDataTable 
              data={data} 
              columns={[
                { key: 'department', label: '部门' },
                { key: 'budget', label: '预算金额 (万元)', align: 'right' },
                { key: 'actual', label: '实际支出 (万元)', align: 'right' },
                { key: 'rate', label: '执行率 (%)', align: 'right' }
              ]} 
              showTotal={true}
              totalKeys={['budget', 'actual']}
            />
          )}
        </div>
        
        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mt-4">
          <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            通过计算衍生指标“预算执行率”，可以直观评估各部门资金使用效率。公安局、卫健委执行率较高，资金拨付与项目推进匹配度好。科技局执行率（71.1%）偏低，可能受部分科研项目验收进度滞后影响，建议财政部门加强跟踪督导，避免资金沉淀。
          </p>
        </div>
      </div>
    </div>
  );
};

const CalcPerCapitaMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const data = [
    { city: '武汉市', income: 2540.5, population: 1373.9, perCapita: 1.85 },
    { city: '襄阳市', income: 580.2, population: 527.6, perCapita: 1.10 },
    { city: '宜昌市', income: 520.8, population: 392.4, perCapita: 1.33 },
    { city: '十堰市', income: 210.5, population: 315.2, perCapita: 0.67 },
    { city: '荆州市', income: 285.4, population: 513.5, perCapita: 0.56 },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 shadow-inner flex-shrink-0 border border-purple-200">
          <Users className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 衍生指标计算</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">人均值计算</span>
        </div>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-5xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-purple-500 rounded-full"></span>
              人均财政收入多少
            </h3>
            <p className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <Calculator className="w-3 h-3" />
              计算方式：总量 / 人口数
            </p>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-lg w-fit shrink-0">
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'chart' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('chart')}
            >
              <BarChart2 className="w-3.5 h-3.5 inline mr-1" /> 图表
            </button>
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'table' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('table')}
            >
              <Table className="w-3.5 h-3.5 inline mr-1" /> 表格
            </button>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-xl border-l-4 border-slate-200">
          <span className="font-black text-slate-800">计算结果：</span>武汉市人均财政收入最高，达 1.85 万元/人；宜昌市紧随其后，为 1.33 万元/人。荆州市人均财力相对薄弱。
        </p>

        <div className="min-h-[350px]">
          {viewMode === 'chart' ? (
            <ChartWrapper title="人均值可视化">
              {(isMaximized) => (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="city" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b', fontWeight: 600 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <RechartsTooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 600, paddingTop: '20px' }} />
                    <Bar dataKey="perCapita" name="人均收入 (万元/人)" fill="#a855f7" radius={[6, 6, 0, 0]} barSize={isMaximized ? 60 : 40} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartWrapper>
          ) : (
            <SmartDataTable 
              data={data} 
              columns={[
                { key: 'city', label: '地市' },
                { key: 'income', label: '总收入 (亿元)', align: 'right' },
                { key: 'population', label: '常住人口 (万人)', align: 'right' },
                { key: 'perCapita', label: '人均收入 (万元/人)', align: 'right' }
              ]} 
              showTotal={true}
              totalKeys={['income', 'population']}
            />
          )}
        </div>
        
        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mt-4">
          <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            “人均值”指标剔除了人口规模差异的影响，更真实地反映了各地的实际财力水平。武汉市作为省会，人均财力优势明显。对于十堰、荆州等人均财力较低的地区，省级财政在转移支付分配时应予以适当倾斜，以保障基本公共服务均等化。
          </p>
        </div>
      </div>
    </div>
  );
};

const CalcDifferenceMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const data = [
    { year: '2020', income: 850.2, expenditure: 920.5, difference: -70.3 },
    { year: '2021', income: 910.5, expenditure: 950.2, difference: -39.7 },
    { year: '2022', income: 980.4, expenditure: 1020.8, difference: -40.4 },
    { year: '2023', income: 1050.6, expenditure: 1080.5, difference: -29.9 },
    { year: '2024', income: 1120.8, expenditure: 1105.4, difference: 15.4 },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 shadow-inner flex-shrink-0 border border-rose-200">
          <ArrowUpDown className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 衍生指标计算</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">差额计算</span>
        </div>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-5xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-rose-500 rounded-full"></span>
              收支差额是多少
            </h3>
            <p className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <Calculator className="w-3 h-3" />
              计算方式：收入 - 支出
            </p>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-lg w-fit shrink-0">
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'chart' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('chart')}
            >
              <BarChart2 className="w-3.5 h-3.5 inline mr-1" /> 图表
            </button>
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'table' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('table')}
            >
              <Table className="w-3.5 h-3.5 inline mr-1" /> 表格
            </button>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-xl border-l-4 border-slate-200">
          <span className="font-black text-slate-800">计算结果：</span>2020-2023年均存在收支逆差，但逆差规模逐年缩小。2024年首次实现收支顺差，差额为 15.4 亿元，财政收支状况显著改善。
        </p>

        <div className="min-h-[350px]">
          {viewMode === 'chart' ? (
            <ChartWrapper title="收支差额可视化">
              {(isMaximized) => (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b', fontWeight: 600 }} />
                    <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <RechartsTooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 600, paddingTop: '20px' }} />
                    <Bar yAxisId="left" dataKey="income" name="收入 (亿元)" fill="#fb7185" radius={[6, 6, 0, 0]} barSize={isMaximized ? 40 : 30} />
                    <Bar yAxisId="left" dataKey="expenditure" name="支出 (亿元)" fill="#ffe4e6" radius={[6, 6, 0, 0]} barSize={isMaximized ? 40 : 30} />
                    <Line yAxisId="right" type="monotone" dataKey="difference" name="差额 (亿元)" stroke="#e11d48" strokeWidth={3} dot={{ r: 4, fill: '#fff', strokeWidth: 2 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </ChartWrapper>
          ) : (
            <SmartDataTable 
              data={data} 
              columns={[
                { key: 'year', label: '年份' },
                { key: 'income', label: '收入 (亿元)', align: 'right' },
                { key: 'expenditure', label: '支出 (亿元)', align: 'right' },
                { key: 'difference', label: '差额 (亿元)', align: 'right' }
              ]} 
              showTotal={true}
              totalKeys={['income', 'expenditure', 'difference']}
            />
          )}
        </div>
        
        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mt-4">
          <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-rose-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            “差额”指标直接反映了财政收支平衡状态。从历史数据看，经过连续几年的开源节流和结构优化，收支差额由负转正，表明财政自给能力增强，财政运行风险得到有效控制。
          </p>
        </div>
      </div>
    </div>
  );
};

const CalcCompletionMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const data = [
    { category: '税收收入', target: 3500, completed: 2850, rate: 81.4 },
    { category: '非税收入', target: 800, completed: 720, rate: 90.0 },
    { category: '转移性收入', target: 1200, completed: 1150, rate: 95.8 },
    { category: '政府性基金', target: 1500, completed: 980, rate: 65.3 },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shadow-inner flex-shrink-0 border border-amber-200">
          <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 衍生指标计算</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">完成度计算</span>
        </div>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-5xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-amber-500 rounded-full"></span>
              收入完成进度
            </h3>
            <p className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <Calculator className="w-3 h-3" />
              计算方式：已完成 / 年度目标 × 100%
            </p>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-lg w-fit shrink-0">
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'chart' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('chart')}
            >
              <BarChart2 className="w-3.5 h-3.5 inline mr-1" /> 图表
            </button>
            <button 
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === 'table' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
              onClick={() => setViewMode('table')}
            >
              <Table className="w-3.5 h-3.5 inline mr-1" /> 表格
            </button>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-xl border-l-4 border-slate-200">
          <span className="font-black text-slate-800">计算结果：</span>各项收入完成进度不一。转移性收入完成度最高（95.8%），政府性基金收入进度滞后（65.3%），需重点关注土地出让情况。
        </p>

        <div className="min-h-[350px]">
          {viewMode === 'chart' ? (
            <ChartWrapper title="完成度可视化">
              {(isMaximized) => (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis dataKey="category" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b', fontWeight: 600 }} width={80} />
                    <RechartsTooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 600, paddingTop: '20px' }} />
                    <Bar dataKey="completed" name="已完成 (亿元)" fill="#f59e0b" radius={[0, 6, 6, 0]} barSize={20} />
                    <Bar dataKey="target" name="年度目标 (亿元)" fill="#fef3c7" radius={[0, 6, 6, 0]} barSize={20} />
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </ChartWrapper>
          ) : (
            <SmartDataTable 
              data={data} 
              columns={[
                { key: 'category', label: '收入类别' },
                { key: 'target', label: '年度目标 (亿元)', align: 'right' },
                { key: 'completed', label: '已完成 (亿元)', align: 'right' },
                { key: 'rate', label: '完成度 (%)', align: 'right' }
              ]} 
              showTotal={true}
              totalKeys={['target', 'completed']}
            />
          )}
        </div>
        
        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mt-4">
          <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            “完成度”指标用于追踪年度目标的实现进度。当前政府性基金收入完成度仅为65.3%，远低于时间进度要求。建议相关部门加快土地出让节奏，同时积极盘活存量资产，确保全年收入目标顺利实现。
          </p>
        </div>
      </div>
    </div>
  );
};

const AnalysisFilterSortMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const data = [
    { rank: 1, district: '武昌区', revenue: 125.4 },
    { rank: 2, district: '江汉区', revenue: 98.2 },
    { rank: 3, district: '洪山区', revenue: 85.6 },
    { rank: 4, district: '江岸区', revenue: 76.3 },
    { rank: 5, district: '汉阳区', revenue: 65.8 },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shadow-inner flex-shrink-0 border border-amber-200">
          <Filter className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 数据排序与筛选</span>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-4xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 ml-0 md:ml-12 overflow-hidden">
        <p className="text-sm text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-700">分析结果：</span>已为您筛选出收入最高的前 5 个区县。武昌区以 125.4 亿元位居榜首，前 5 名区县的收入总和占全市比重较大。
        </p>

        <div className="flex bg-slate-100 p-1 rounded-lg w-fit">
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'chart' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('chart')}
          >
            <BarChart2 className="w-3.5 h-3.5 inline mr-1" /> 图表视图
          </button>
          <button 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'table' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`} 
            onClick={() => setViewMode('table')}
          >
            <Table className="w-3.5 h-3.5 inline mr-1" /> 表格视图
          </button>
        </div>

        {viewMode === 'chart' ? (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout="vertical" margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis dataKey="district" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <RechartsTooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="revenue" name="收入 (亿元)" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={24}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#f59e0b' : '#fbbf24'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <SmartDataTable 
            data={data} 
            columns={[
              { key: 'rank', label: '排名', align: 'center' },
              { key: 'district', label: '区县' },
              { key: 'revenue', label: '收入 (亿元)', align: 'right' }
            ]} 
            showTotal={true}
            totalKeys={['revenue']}
          />
        )}

        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mt-4">
          <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            通过对各区县收入进行降序排列并提取Top 5，可以清晰识别出全市财源建设的“主力军”。武昌区、江汉区等老牌强区依然保持领先优势。建议在资源配置上，既要保障头部区县的持续增长动力，也要通过转移支付等手段加大对排名靠后区县的扶持力度，促进区域均衡发展。
          </p>
        </div>
      </div>
    </div>
  );
};

const TrendBaseMessage = ({ 
  thinkingProcess, 
  title, 
  subTitle,
  summary, 
  data, 
  columns, 
  dataKey,
  name,
  interpretation,
  xAxisKey = 'month',
  defaultChartType = 'area',
  mode = 'trend',
  extraContent
}: { 
  thinkingProcess?: string[], 
  title: string, 
  subTitle: string,
  summary: React.ReactNode, 
  data: any[], 
  columns: any[], 
  dataKey: string | string[],
  name: string | string[],
  interpretation: { trend: string, structure: string, advice: string },
  xAxisKey?: string,
  defaultChartType?: 'bar' | 'line' | 'area' | 'pie',
  mode?: 'trend' | 'prediction',
  extraContent?: React.ReactNode
}) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const [chartType, setChartType] = useState<'bar' | 'line' | 'area' | 'pie'>(defaultChartType);
  const [isInterpretationOpen, setIsInterpretationOpen] = useState(true);

  const renderChart = () => {
    const keys = Array.isArray(dataKey) ? dataKey : [dataKey];
    const names = Array.isArray(name) ? name : [name];
    const colors = mode === 'prediction' 
      ? ['#8b5cf6', '#f43f5e', '#10b981', '#f59e0b'] 
      : ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b'];

    if (chartType === 'area') {
      return (
        <AreaChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <defs>
            {keys.map((key, idx) => (
              <linearGradient key={key} id={`color${key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={colors[idx % colors.length]} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={colors[idx % colors.length]} stopOpacity={0}/>
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey={xAxisKey} 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: '#94a3b8' }} 
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: '#94a3b8' }} 
          />
          <RechartsTooltip 
            cursor={{ stroke: '#e2e8f0', strokeWidth: 2 }} 
            contentStyle={{ 
              borderRadius: '16px', 
              border: '1px solid #f1f5f9', 
              boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)', 
              padding: '12px',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(8px)'
            }}
            itemStyle={{ fontSize: '12px', fontWeight: 600 }}
            labelStyle={{ fontSize: '12px', fontWeight: 700, marginBottom: '4px', color: '#1e293b' }}
          />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            iconType="circle" 
            iconSize={8}
            wrapperStyle={{ fontSize: '12px', fontWeight: 500, paddingTop: '20px' }} 
          />
          {keys.map((key, idx) => (
            <Area 
              key={key}
              type="monotone" 
              dataKey={key} 
              name={names[idx]} 
              stroke={colors[idx % colors.length]} 
              strokeWidth={3} 
              strokeDasharray={key.toLowerCase().includes('forecast') ? "5 5" : undefined}
              fillOpacity={1} 
              fill={`url(#color${key})`} 
              activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff', fill: colors[idx % colors.length] }} 
              animationDuration={1500}
            />
          ))}
        </AreaChart>
      );
    } else if (chartType === 'line') {
      return (
        <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey={xAxisKey} 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: '#94a3b8' }} 
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: '#94a3b8' }} 
          />
          <RechartsTooltip 
            cursor={{ stroke: '#e2e8f0', strokeWidth: 2 }} 
            contentStyle={{ 
              borderRadius: '16px', 
              border: '1px solid #f1f5f9', 
              boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)', 
              padding: '12px',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(8px)'
            }}
            itemStyle={{ fontSize: '12px', fontWeight: 600 }}
            labelStyle={{ fontSize: '12px', fontWeight: 700, marginBottom: '4px', color: '#1e293b' }}
          />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            iconType="circle" 
            iconSize={8}
            wrapperStyle={{ fontSize: '12px', fontWeight: 500, paddingTop: '20px' }} 
          />
          {keys.map((key, idx) => (
            <Line 
              key={key}
              type="monotone" 
              dataKey={key} 
              name={names[idx]} 
              stroke={colors[idx % colors.length]} 
              strokeWidth={3} 
              strokeDasharray={key.toLowerCase().includes('forecast') ? "5 5" : undefined}
              dot={{ r: 4, strokeWidth: 2, fill: '#fff', stroke: colors[idx % colors.length] }}
              activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff', fill: colors[idx % colors.length] }} 
              animationDuration={1500}
            />
          ))}
        </LineChart>
      );
    } else if (chartType === 'bar') {
      return (
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} barGap={8}>
          <defs>
            {keys.map((key, idx) => (
              <linearGradient key={`barColor${key}`} id={`barColor${key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors[idx % colors.length]} stopOpacity={1}/>
                <stop offset="100%" stopColor={colors[idx % colors.length]} stopOpacity={0.7}/>
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey={xAxisKey} 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: '#94a3b8' }} 
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: '#94a3b8' }} 
          />
          <RechartsTooltip 
            cursor={{ fill: '#f8fafc', opacity: 0.4 }} 
            contentStyle={{ 
              borderRadius: '16px', 
              border: '1px solid #f1f5f9', 
              boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)', 
              padding: '12px',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(8px)'
            }}
            itemStyle={{ fontSize: '12px', fontWeight: 600 }}
            labelStyle={{ fontSize: '12px', fontWeight: 700, marginBottom: '4px', color: '#1e293b' }}
          />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            iconType="circle" 
            iconSize={8}
            wrapperStyle={{ fontSize: '12px', fontWeight: 500, paddingTop: '20px' }} 
          />
          {keys.map((key, idx) => (
            <Bar 
              key={key}
              dataKey={key} 
              name={names[idx]} 
              fill={`url(#barColor${key})`} 
              radius={[6, 6, 0, 0]}
              barSize={32}
              animationDuration={1500}
              activeBar={{ 
                fill: colors[idx % colors.length], 
                stroke: colors[idx % colors.length], 
                strokeWidth: 1,
                filter: 'drop-shadow(0px 4px 8px rgba(0, 0, 0, 0.1))'
              }}
            />
          ))}
        </BarChart>
      );
    } else if (chartType === 'pie') {
      return (
        <PieChart margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <RechartsTooltip 
            contentStyle={{ 
              borderRadius: '16px', 
              border: '1px solid #f1f5f9', 
              boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)', 
              padding: '12px',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(8px)'
            }}
          />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            iconType="circle" 
            iconSize={8}
            wrapperStyle={{ fontSize: '12px', fontWeight: 500, paddingTop: '20px' }} 
          />
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={70}
            outerRadius={100}
            paddingAngle={4}
            dataKey={keys[0]}
            nameKey={xAxisKey}
            stroke="none"
            animationDuration={1500}
          >
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={colors[index % colors.length]} 
              />
            ))}
          </Pie>
        </PieChart>
      );
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mb-12">
      <div className="flex items-center gap-4">
        <div className={`relative w-12 h-12 md:w-14 md:h-14 rounded-full bg-white flex items-center justify-center shadow-lg flex-shrink-0 group overflow-hidden border-2 ${mode === 'trend' ? 'border-violet-100 shadow-violet-100/50' : 'border-blue-100 shadow-blue-100/50'}`}>
          <div className={`absolute inset-0 opacity-10 ${mode === 'trend' ? 'bg-violet-500' : 'bg-blue-500'}`} />
          <div className={`absolute inset-2 rounded-full opacity-20 blur-md ${mode === 'trend' ? 'bg-violet-400' : 'bg-blue-400'}`} />
          {mode === 'trend' ? <TrendingUp className="w-6 h-6 md:w-7 md:h-7 text-violet-600 relative z-10" /> : <CalendarDays className="w-6 h-6 md:w-7 md:h-7 text-blue-600 relative z-10" />}
        </div>
        <div className="flex flex-col">
          <h3 className="text-sm md:text-lg font-black text-slate-800 tracking-tight leading-tight">{title}</h3>
          <div className="flex items-center gap-2 mt-0.5">
            <div className={`px-2 py-0.5 rounded-md ${mode === 'trend' ? 'bg-violet-50 text-violet-600' : 'bg-blue-50 text-blue-600'} text-[10px] font-black uppercase tracking-wider border ${mode === 'trend' ? 'border-violet-100' : 'border-blue-100'}`}>
              {subTitle}
            </div>
            <span className="w-1 h-1 rounded-full bg-slate-300" />
            <span className={`text-[10px] ${mode === 'trend' ? 'text-violet-500' : 'text-blue-400'} font-bold uppercase tracking-widest flex items-center gap-1`}>
              <Sparkles className="w-3 h-3" />
              {mode === 'trend' ? 'AI 智能趋势解析' : 'AI 预测建模分析'}
            </span>
          </div>
        </div>
      </div>
      
      <div className="ml-0 md:ml-16 max-w-5xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="ml-0 md:ml-16 max-w-5xl space-y-6">
        {/* Top Summary Box */}
        <div className="bg-white/40 backdrop-blur-md rounded-[32px] p-8 border border-white shadow-xl shadow-slate-200/20 relative overflow-hidden group">
          <div className={`absolute top-0 left-0 w-1.5 h-full ${mode === 'trend' ? 'bg-violet-500' : 'bg-blue-500'} opacity-80`} />
          <div className="flex items-start gap-4">
            <div className={`w-10 h-10 rounded-xl ${mode === 'trend' ? 'bg-violet-100 text-violet-600' : 'bg-blue-100 text-blue-600'} flex items-center justify-center flex-shrink-0`}>
              <Zap className="w-5 h-5" />
            </div>
            <p className="text-sm md:text-base text-slate-700 leading-relaxed font-medium">
              {summary}
            </p>
          </div>
        </div>

        {/* Prediction Factors Panel */}
        {extraContent && (
          <div className="animate-in fade-in slide-in-from-top-4 duration-500">
            {extraContent}
          </div>
        )}

        {/* Chart Box */}
        <div className="bg-white rounded-[32px] p-6 md:p-8 border border-slate-200 shadow-xl shadow-slate-200/40 flex flex-col transition-all hover:shadow-2xl hover:shadow-slate-200/50">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div className="flex bg-slate-100/80 backdrop-blur-sm p-1 rounded-xl w-fit border border-slate-200/50">
              <button 
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${chartType === 'bar' ? 'bg-white text-violet-600 shadow-md scale-105' : 'text-slate-500 hover:text-slate-700'}`} 
                onClick={() => { setChartType('bar'); setViewMode('chart'); }}
              >
                柱状图
              </button>
              <button 
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${chartType === 'line' ? 'bg-white text-violet-600 shadow-md scale-105' : 'text-slate-500 hover:text-slate-700'}`} 
                onClick={() => { setChartType('line'); setViewMode('chart'); }}
              >
                折线图
              </button>
              <button 
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${chartType === 'area' ? 'bg-white text-violet-600 shadow-md scale-105' : 'text-slate-500 hover:text-slate-700'}`} 
                onClick={() => { setChartType('area'); setViewMode('chart'); }}
              >
                面积图
              </button>
              <button 
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${chartType === 'pie' ? 'bg-white text-violet-600 shadow-md scale-105' : 'text-slate-500 hover:text-slate-700'}`} 
                onClick={() => { setChartType('pie'); setViewMode('chart'); }}
              >
                饼图
              </button>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex bg-slate-100/80 p-1 rounded-2xl border border-slate-200/50 shadow-inner">
                <button 
                  className={`flex items-center gap-2 px-5 py-2 rounded-xl transition-all duration-300 ${viewMode === 'chart' ? 'bg-white text-[#2c7a9b] shadow-md' : 'text-slate-500 hover:text-slate-700'}`} 
                  onClick={() => setViewMode('chart')}
                >
                  <BarChart2 className="w-5 h-5" />
                  <span className="text-sm font-bold">图表</span>
                </button>
                <button 
                  className={`flex items-center gap-2 px-5 py-2 rounded-xl transition-all duration-300 ${viewMode === 'table' ? 'bg-white text-[#2c7a9b] shadow-md' : 'text-slate-500 hover:text-slate-700'}`} 
                  onClick={() => setViewMode('table')}
                >
                  <Table className="w-5 h-5" />
                  <span className="text-sm font-bold">表格</span>
                </button>
              </div>
              <button className="p-2.5 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-xl transition-all border border-transparent hover:border-violet-100">
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="h-[350px] w-full">
            {viewMode === 'chart' ? (
              <ResponsiveContainer width="100%" height="100%">
                {renderChart() as any}
              </ResponsiveContainer>
            ) : (
              <div className="h-full overflow-hidden rounded-2xl border border-slate-100">
                <SmartDataTable 
                  data={data} 
                  columns={columns} 
                />
              </div>
            )}
          </div>
        </div>

        {/* Interpretation Box */}
        <div className="bg-white rounded-[32px] border border-slate-200 shadow-lg shadow-slate-100 overflow-hidden transition-all hover:shadow-xl">
          <button 
            className="w-full flex items-center justify-between p-6 hover:bg-slate-50/50 transition-colors"
            onClick={() => setIsInterpretationOpen(!isInterpretationOpen)}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center text-violet-600">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-base font-bold text-slate-800 tracking-tight">深度解读报告</span>
            </div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform duration-300 ${isInterpretationOpen ? 'rotate-180 bg-slate-100' : 'bg-slate-50'}`}>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </div>
          </button>
          
          <AnimatePresence>
            {isInterpretationOpen && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div className="p-8 pt-0 border-t border-slate-50 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-5 rounded-2xl bg-blue-50/50 border border-blue-100/50 group hover:bg-blue-50 transition-colors">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xl">📈</span>
                        <span className="text-sm font-bold text-blue-900">趋势性分析</span>
                      </div>
                      <p className="text-sm text-blue-800/80 leading-relaxed font-medium">{interpretation.trend}</p>
                    </div>
                    <div className="p-5 rounded-2xl bg-purple-50/50 border border-purple-100/50 group hover:bg-purple-50 transition-colors">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xl">📊</span>
                        <span className="text-sm font-bold text-purple-900">结构性分析</span>
                      </div>
                      <p className="text-sm text-purple-800/80 leading-relaxed font-medium">{interpretation.structure}</p>
                    </div>
                    <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100/50 group hover:bg-emerald-50 transition-colors">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xl">💡</span>
                        <span className="text-sm font-bold text-emerald-900">意见建议</span>
                      </div>
                      <p className="text-sm text-emerald-800/80 leading-relaxed font-medium">{interpretation.advice}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
};

const PredictionFactorsPanel = ({ 
  factors, 
  onChange,
  onAdd,
  onDelete,
  selectedModel = 'multi_factor',
  onModelChange
}: { 
  factors: { label: string, value: number, min: number, max: number, unit: string, id: string }[],
  onChange: (id: string, value: number) => void,
  onAdd: (label: string, unit: '%' | '亿') => void,
  onDelete: (id: string) => void,
  selectedModel?: string,
  onModelChange?: (modelId: string) => void
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newUnit, setNewUnit] = useState<'%' | '亿'>('%');

  const models = [
    { id: 'multi_factor', name: '多因子回归', icon: <BrainCircuit className="w-4 h-4" /> },
    { id: 'exp_smoothing', name: '指数平滑', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'moving_avg', name: '移动平均', icon: <Activity className="w-4 h-4" /> },
    { id: 'linear_reg', name: '线性回归', icon: <LineChartIcon className="w-4 h-4" /> }
  ];

  return (
    <div className="bg-white rounded-[24px] p-6 text-slate-800 shadow-lg border border-slate-100">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shadow-sm">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-base font-black tracking-tight">预测模型与因子调整</h4>
            <p className="text-[11px] text-slate-400 font-medium tracking-wide">切换不同算法模型并动态调整核心参数</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
          {models.map(model => (
            <button
              key={model.id}
              onClick={() => onModelChange?.(model.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-black transition-all duration-300 ${
                selectedModel === model.id 
                  ? 'bg-white text-blue-600 shadow-md border border-blue-50' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {model.icon}
              {model.name}
            </button>
          ))}
        </div>

        {selectedModel === 'multi_factor' && (
          <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-[11px] font-black rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
          >
            <Plus className="w-3.5 h-3.5" />
            新增因子
          </button>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
        {factors.map(factor => (
          <div key={factor.id} className="space-y-3 group relative">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-600">{factor.label}</span>
                <button 
                  onClick={() => onDelete(factor.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-red-500 transition-all"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
              <span className="text-xs font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                {factor.value > 0 ? '+' : ''}{factor.value}{factor.unit}
              </span>
            </div>
            <input 
              type="range" 
              min={factor.min} 
              max={factor.max} 
              step={factor.unit === '%' ? 0.1 : 1}
              value={factor.value}
              onChange={(e) => onChange(factor.id, parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-500 hover:accent-blue-600 transition-all"
            />
            <div className="flex justify-between text-[9px] text-slate-400 font-bold uppercase tracking-widest">
              <span>{factor.min}{factor.unit}</span>
              <span className="text-slate-300">基准</span>
              <span>{factor.max}{factor.unit}</span>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4"
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-black text-slate-700">配置新影响因子</span>
              <button onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input 
                type="text" 
                placeholder="因子名称 (如: 政策性补贴)" 
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                className="col-span-1 sm:col-span-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <select 
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value as '%' | '亿')}
                className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="%">百分比 (%)</option>
                <option value="亿">绝对值 (亿)</option>
              </select>
            </div>
            <button 
              onClick={() => {
                if (newLabel.trim()) {
                  onAdd(newLabel, newUnit);
                  setNewLabel('');
                  setIsAdding(false);
                }
              }}
              className="w-full py-2 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 transition-all shadow-md shadow-blue-50"
            >
              确认添加
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const PredictionTreasuryMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [selectedModel, setSelectedModel] = useState('multi_factor');
  const [factors, setFactors] = useState([
    { id: 'revenue', label: '收入节奏', value: 0, min: -10, max: 10, unit: '%' },
    { id: 'expenditure', label: '支出节奏', value: 0, min: -10, max: 10, unit: '%' },
    { id: 'bonds', label: '专项债发行', value: 0, min: -50, max: 150, unit: '亿' },
  ]);

  const modelDefaultFactors: Record<string, any[]> = {
    multi_factor: [
      { id: 'revenue', label: '收入节奏', value: 0, min: -10, max: 10, unit: '%' },
      { id: 'expenditure', label: '支出节奏', value: 0, min: -10, max: 10, unit: '%' },
      { id: 'bonds', label: '专项债发行', value: 0, min: -50, max: 150, unit: '亿' },
    ],
    exp_smoothing: [
      { id: 'alpha', label: '平滑系数 (Alpha)', value: 0.5, min: 0.1, max: 0.9, unit: '' },
      { id: 'volatility', label: '波动率修正', value: 1.0, min: 0.8, max: 1.2, unit: 'x' },
    ],
    moving_avg: [
      { id: 'window', label: '移动窗口大小', value: 3, min: 2, max: 6, unit: '月' },
      { id: 'buffer', label: '安全库款缓冲', value: 5, min: 0, max: 20, unit: '亿' },
    ],
    linear_reg: [
      { id: 'slope', label: '趋势斜率修正', value: 1.0, min: 0.5, max: 1.5, unit: 'x' },
      { id: 'intercept', label: '截距平移量', value: 0, min: -30, max: 30, unit: '亿' },
    ]
  };

  const handleModelChange = (modelId: string) => {
    setSelectedModel(modelId);
    setFactors(modelDefaultFactors[modelId]);
  };

  const handleFactorChange = (id: string, value: number) => {
    setFactors(prev => prev.map(f => f.id === id ? { ...f, value } : f));
  };

  const handleAddFactor = (label: string, unit: '%' | '亿') => {
    const newFactor = {
      id: `custom-${Date.now()}`,
      label,
      value: 0,
      min: unit === '%' ? -20 : -100,
      max: unit === '%' ? 20 : 200,
      unit
    };
    setFactors(prev => [...prev, newFactor]);
  };

  const handleDeleteFactor = (id: string) => {
    setFactors(prev => prev.filter(f => f.id !== id));
  };

  const baseForecast = 148;
  const historicalData = [110, 118, 125, 120, 115, 130, 145, 138, 142];
  let adjustedForecast = baseForecast;
  
  if (selectedModel === 'multi_factor') {
    factors.forEach(f => {
      if (f.id === 'expenditure') {
        adjustedForecast *= (1 - f.value / 100);
      } else if (f.unit === '%') {
        adjustedForecast *= (1 + f.value / 100);
      } else {
        adjustedForecast += f.value;
      }
    });
  } else if (selectedModel === 'exp_smoothing') {
    const alpha = factors.find(f => f.id === 'alpha')?.value || 0.5;
    const volatility = factors.find(f => f.id === 'volatility')?.value || 1.0;
    let s = historicalData[0];
    for (let i = 1; i < historicalData.length; i++) {
      s = alpha * historicalData[i] + (1 - alpha) * s;
    }
    adjustedForecast = s * volatility;
  } else if (selectedModel === 'moving_avg') {
    const window = factors.find(f => f.id === 'window')?.value || 3;
    const buffer = factors.find(f => f.id === 'buffer')?.value || 5;
    const subset = historicalData.slice(-window);
    const avg = subset.reduce((a, b) => a + b, 0) / subset.length;
    adjustedForecast = avg + buffer;
  } else if (selectedModel === 'linear_reg') {
    const slopeMod = factors.find(f => f.id === 'slope')?.value || 1.0;
    const intercept = factors.find(f => f.id === 'intercept')?.value || 0;
    const n = historicalData.length;
    const xSum = (n * (n - 1)) / 2;
    const ySum = historicalData.reduce((a, b) => a + b, 0);
    const xySum = historicalData.reduce((sum, y, x) => sum + x * y, 0);
    const xSqSum = historicalData.reduce((sum, _, x) => sum + x * x, 0);
    const m = (n * xySum - xSum * ySum) / (n * xSqSum - xSum * xSum);
    const b = (ySum - m * xSum) / n;
    adjustedForecast = (m * n * slopeMod + b) + intercept;
  }

  const data = [
    { month: '23年7月', actual: 110 },
    { month: '23年8月', actual: 118 },
    { month: '23年9月', actual: 125 },
    { month: '23年10月', actual: 120 },
    { month: '23年11月', actual: 115 },
    { month: '23年12月', actual: 130 },
    { month: '24年1月', actual: 145 },
    { month: '24年2月', actual: 138 },
    { month: '24年3月', actual: 142, forecast: 142 },
    { month: '24年4月', forecast: parseFloat(adjustedForecast.toFixed(1)), upper: parseFloat((adjustedForecast * 1.05).toFixed(1)), lower: parseFloat((adjustedForecast * 0.95).toFixed(1)) },
  ];

  const columns = [
    { key: 'month', label: '月份' },
    { key: 'actual', label: '实际余额 (亿元)', align: 'right' },
    { key: 'forecast', label: '预测余额 (亿元)', align: 'right' }
  ];

  return (
    <TrendBaseMessage
      thinkingProcess={thinkingProcess}
      title="下个月国库余额预测"
      subTitle="库款预测建模"
      mode="prediction"
      extraContent={
        <PredictionFactorsPanel 
          factors={factors} 
          onChange={handleFactorChange} 
          onAdd={handleAddFactor} 
          onDelete={handleDeleteFactor}
          selectedModel={selectedModel}
          onModelChange={handleModelChange}
        />
      }
      summary={
        <>
          基于历史库款调度规律、收入节奏及支出刚性需求，结合季节性波动因子，预测 2024年4月 湖北省国库余额约为 <b className="text-blue-600 text-lg mx-1">{data[data.length - 1].forecast}亿元</b>。模型显示，受二季度重点项目集中拨付影响，库款将面临小幅下行压力，但整体处于安全预警线以上。
        </>
      }
      data={data}
      columns={columns}
      dataKey={['actual', 'forecast']}
      name={['实际值', '预测值']}
      interpretation={{
        trend: "库款余额在经历年初高峰后趋于平稳，预测下月受季节性支出影响略有回升。",
        structure: "收入节奏保持稳定，但支出端受重大项目调度影响，库款日均余额波动率有所上升。",
        advice: "建议提前做好库款调度预案，确保重点民生支出及债务付息资金需求，维持库款在合理区间运行。"
      }}
      defaultChartType="line"
    />
  );
};

const PredictionRevenueMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [selectedModel, setSelectedModel] = useState('multi_factor');
  const [factors, setFactors] = useState([
    { id: 'gdp', label: 'GDP增速预期', value: 5.5, min: 3, max: 8, unit: '%' },
    { id: 'policy', label: '减税降费力度', value: 0, min: -5, max: 5, unit: '%' },
    { id: 'nontax', label: '非税收入强度', value: 0, min: -10, max: 10, unit: '%' },
  ]);

  const modelDefaultFactors: Record<string, any[]> = {
    multi_factor: [
      { id: 'gdp', label: 'GDP增速预期', value: 5.5, min: 3, max: 8, unit: '%' },
      { id: 'policy', label: '减税降费力度', value: 0, min: -5, max: 5, unit: '%' },
      { id: 'nontax', label: '非税收入强度', value: 0, min: -10, max: 10, unit: '%' },
    ],
    exp_smoothing: [
      { id: 'alpha', label: '平滑系数 (Alpha)', value: 0.35, min: 0.1, max: 0.9, unit: '' },
      { id: 'growth', label: '预期增长修正', value: 1.06, min: 0.9, max: 1.2, unit: 'x' },
    ],
    moving_avg: [
      { id: 'window', label: '移动窗口大小', value: 3, min: 2, max: 5, unit: '年' },
      { id: 'adjustment', label: '宏观政策调整项', value: 1.5, min: -5, max: 10, unit: '%' },
    ],
    linear_reg: [
      { id: 'slope', label: '趋势斜率修正', value: 1.0, min: 0.5, max: 2.0, unit: 'x' },
      { id: 'intercept', label: '截距平移量', value: 0, min: -100, max: 100, unit: '亿' },
    ]
  };

  const handleModelChange = (modelId: string) => {
    setSelectedModel(modelId);
    setFactors(modelDefaultFactors[modelId]);
  };

  const handleFactorChange = (id: string, value: number) => {
    setFactors(prev => prev.map(f => f.id === id ? { ...f, value } : f));
  };

  const handleAddFactor = (label: string, unit: '%' | '亿') => {
    setFactors(prev => [...prev, {
      id: `custom-${Date.now()}`,
      label,
      value: 0,
      min: unit === '%' ? -15 : -200,
      max: unit === '%' ? 15 : 500,
      unit
    }]);
  };

  const handleDeleteFactor = (id: string) => {
    setFactors(prev => prev.filter(f => f.id !== id));
  };

  const baseRevenue = 3100;
  const historicalData = [2650, 2820, 2980, 3100];
  let adjustedRevenue = baseRevenue;
  
  if (selectedModel === 'multi_factor') {
    factors.forEach(f => {
      if (f.id === 'gdp') {
        adjustedRevenue *= (1 + (f.value - 5.5) / 100);
      } else if (f.id === 'policy') {
        adjustedRevenue *= (1 - f.value / 100);
      } else if (f.unit === '%') {
        adjustedRevenue *= (1 + f.value / 100);
      } else {
        adjustedRevenue += f.value;
      }
    });
  } else if (selectedModel === 'exp_smoothing') {
    const alpha = factors.find(f => f.id === 'alpha')?.value || 0.35;
    const growth = factors.find(f => f.id === 'growth')?.value || 1.06;
    let s = historicalData[0];
    for (let i = 1; i < historicalData.length; i++) {
      s = alpha * historicalData[i] + (1 - alpha) * s;
    }
    adjustedRevenue = s * growth;
  } else if (selectedModel === 'moving_avg') {
    const window = factors.find(f => f.id === 'window')?.value || 3;
    const adjustment = factors.find(f => f.id === 'adjustment')?.value || 1.5;
    const subset = historicalData.slice(-window);
    const avg = subset.reduce((a, b) => a + b, 0) / subset.length;
    adjustedRevenue = avg * (1 + adjustment / 100);
  } else if (selectedModel === 'linear_reg') {
    const slopeMod = factors.find(f => f.id === 'slope')?.value || 1.0;
    const intercept = factors.find(f => f.id === 'intercept')?.value || 0;
    const n = historicalData.length;
    const xSum = (n * (n - 1)) / 2;
    const ySum = historicalData.reduce((a, b) => a + b, 0);
    const xySum = historicalData.reduce((sum, y, x) => sum + x * y, 0);
    const xSqSum = historicalData.reduce((sum, _, x) => sum + x * x, 0);
    const m = (n * xySum - xSum * ySum) / (n * xSqSum - xSum * xSum);
    const b = (ySum - m * xSum) / n;
    adjustedRevenue = (m * n * slopeMod + b) + intercept;
  }

  const completionRate = (1250 / adjustedRevenue * 100).toFixed(1);

  const data = [
    { month: '1月', actual: 150 },
    { month: '2月', actual: 140 },
    { month: '3月', actual: 165 },
    { month: '4月', actual: 155 },
    { month: '5月', actual: 148 },
    { month: '6月', actual: 170 },
    { month: '7月', actual: 158 },
    { month: '8月', actual: 162, forecast: 162 },
    { month: '9月 (预)', forecast: parseFloat((adjustedRevenue / 12 * 0.95).toFixed(1)) },
    { month: '10月 (预)', forecast: parseFloat((adjustedRevenue / 12 * 1.05).toFixed(1)) },
    { month: '11月 (预)', forecast: parseFloat((adjustedRevenue / 12 * 0.98).toFixed(1)) },
    { month: '12月 (预)', forecast: parseFloat((adjustedRevenue / 12 * 1.12).toFixed(1)) },
  ];

  const columns = [
    { key: 'month', label: '月份' },
    { key: 'actual', label: '实际收入 (亿元)', align: 'right' },
    { key: 'forecast', label: '预测收入 (亿元)', align: 'right' }
  ];

  return (
    <TrendBaseMessage
      thinkingProcess={thinkingProcess}
      title="今年一般公共预算收入完成预测"
      subTitle="年度收入目标预测"
      mode="prediction"
      extraContent={
        <PredictionFactorsPanel 
          factors={factors} 
          onChange={handleFactorChange} 
          onAdd={handleAddFactor} 
          onDelete={handleDeleteFactor}
          selectedModel={selectedModel}
          onModelChange={handleModelChange}
        />
      }
      summary={
        <>
          基于前8个月实际收入数据（累计 1,250 亿元）及历史季节性权重，预测 9-12 月份收入走势。预计全年一般公共预算收入将达到 <b className="text-blue-600 text-lg mx-1">{adjustedRevenue.toFixed(0)}亿元</b>，完成进度约为 <b className="text-blue-600 text-lg mx-1">{completionRate}%</b>，呈现“前稳后升”的运行态势。
        </>
      }
      data={data}
      columns={columns}
      dataKey={['actual', 'forecast']}
      name={['实际收入', '预测收入']}
      interpretation={{
        trend: "收入进度与历史同期基本持平，下半年受经济回升向好带动，增量税源有望进一步释放。",
        structure: "税收收入占比预计保持在75%以上，收入质量稳步提升，非税收入规模控制在合理范围。",
        advice: "需关注重点行业税源变化，加强财税部门联动，确保应收尽收，同时落实好减税降费政策，培育优质税源。"
      }}
      defaultChartType="line"
    />
  );
};

const PredictionExpenditureMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [selectedModel, setSelectedModel] = useState('multi_factor');
  const [factors, setFactors] = useState([
    { id: 'pop', label: '人口增长率', value: 0.5, min: -2, max: 3, unit: '%' },
    { id: 'cpi', label: '物价涨幅 (CPI)', value: 2.1, min: 0, max: 5, unit: '%' },
    { id: 'subsidy', label: '政策性补贴标准', value: 0, min: -10, max: 20, unit: '%' },
  ]);

  const modelDefaultFactors: Record<string, any[]> = {
    multi_factor: [
      { id: 'pop', label: '人口增长率', value: 0.5, min: -2, max: 3, unit: '%' },
      { id: 'cpi', label: '物价涨幅 (CPI)', value: 2.1, min: 0, max: 5, unit: '%' },
      { id: 'subsidy', label: '政策性补贴标准', value: 0, min: -10, max: 20, unit: '%' },
    ],
    exp_smoothing: [
      { id: 'alpha', label: '平滑系数 (Alpha)', value: 0.3, min: 0.1, max: 0.9, unit: '' },
      { id: 'trend', label: '趋势调整项', value: 1.05, min: 0.8, max: 1.5, unit: 'x' },
    ],
    moving_avg: [
      { id: 'window', label: '移动窗口大小', value: 3, min: 2, max: 5, unit: '年' },
      { id: 'weight', label: '末期权重补偿', value: 0, min: -10, max: 10, unit: '%' },
    ],
    linear_reg: [
      { id: 'slope', label: '趋势斜率修正', value: 1.0, min: 0.5, max: 2.0, unit: 'x' },
      { id: 'intercept', label: '截距平移量', value: 0, min: -50, max: 50, unit: '亿' },
    ]
  };

  const handleModelChange = (modelId: string) => {
    setSelectedModel(modelId);
    setFactors(modelDefaultFactors[modelId]);
  };

  const handleFactorChange = (id: string, value: number) => {
    setFactors(prev => prev.map(f => f.id === id ? { ...f, value } : f));
  };

  const handleAddFactor = (label: string, unit: '%' | '亿') => {
    setFactors(prev => [...prev, {
      id: `custom-${Date.now()}`,
      label,
      value: 0,
      min: unit === '%' ? -10 : -100,
      max: unit === '%' ? 30 : 300,
      unit
    }]);
  };

  const handleDeleteFactor = (id: string) => {
    setFactors(prev => prev.filter(f => f.id !== id));
  };

  const base2025 = 610;
  const historicalData = [485, 520, 565, 610];
  let adjusted2026 = base2025;

  if (selectedModel === 'multi_factor') {
    factors.forEach(f => {
      if (f.id === 'pop') {
        adjusted2026 *= (1 + (f.value - 0.5) / 100);
      } else if (f.id === 'cpi') {
        adjusted2026 *= (1 + (f.value - 2.1) / 100);
      } else if (f.unit === '%') {
        adjusted2026 *= (1 + f.value / 100);
      } else {
        adjusted2026 += f.value;
      }
    });
  } else if (selectedModel === 'exp_smoothing') {
    const alpha = factors.find(f => f.id === 'alpha')?.value || 0.3;
    const trend = factors.find(f => f.id === 'trend')?.value || 1.05;
    // Simple exponential smoothing: S_t = alpha * Y_t + (1 - alpha) * S_{t-1}
    let s = historicalData[0];
    for (let i = 1; i < historicalData.length; i++) {
      s = alpha * historicalData[i] + (1 - alpha) * s;
    }
    adjusted2026 = s * trend;
  } else if (selectedModel === 'moving_avg') {
    const window = factors.find(f => f.id === 'window')?.value || 3;
    const weight = factors.find(f => f.id === 'weight')?.value || 0;
    const subset = historicalData.slice(-window);
    const avg = subset.reduce((a, b) => a + b, 0) / subset.length;
    adjusted2026 = avg * (1 + weight / 100);
  } else if (selectedModel === 'linear_reg') {
    const slopeMod = factors.find(f => f.id === 'slope')?.value || 1.0;
    const intercept = factors.find(f => f.id === 'intercept')?.value || 0;
    // Simple linear trend: y = mx + b
    const n = historicalData.length;
    const xSum = (n * (n - 1)) / 2;
    const ySum = historicalData.reduce((a, b) => a + b, 0);
    const xySum = historicalData.reduce((sum, y, x) => sum + x * y, 0);
    const xSqSum = historicalData.reduce((sum, _, x) => sum + x * x, 0);
    const m = (n * xySum - xSum * ySum) / (n * xSqSum - xSum * xSum);
    const b = (ySum - m * xSum) / n;
    adjusted2026 = (m * n * slopeMod + b) + intercept;
  }

  const data = [
    { year: '2022', actual: 485 },
    { year: '2023', actual: 520 },
    { year: '2024', actual: 565 },
    { year: '2025', actual: 610, forecast: 610 },
    { year: '2026 (预)', forecast: parseFloat(adjusted2026.toFixed(1)) },
  ];

  const columns = [
    { key: 'year', label: '年份' },
    { key: 'actual', label: '实际支出 (亿元)', align: 'right' },
    { key: 'forecast', label: '预测支出 (亿元)', align: 'right' }
  ];

  return (
    <TrendBaseMessage
      thinkingProcess={thinkingProcess}
      title="明年教育支出需求预计"
      subTitle="支出需求预测"
      mode="prediction"
      extraContent={
        <PredictionFactorsPanel 
          factors={factors} 
          onChange={handleFactorChange} 
          onAdd={handleAddFactor} 
          onDelete={handleDeleteFactor}
          selectedModel={selectedModel}
          onModelChange={handleModelChange}
        />
      }
      summary={
        <>
          考虑人口结构变化、物价因素及政策性提标要求，预测 2025年 全省教育支出需求约为 <b className="text-blue-600 text-lg mx-1">{data[data.length - 1].forecast}亿元</b>，较上年增长约 <b className="text-blue-600 text-lg mx-1">{((data[data.length - 1].forecast / 610 - 1) * 100).toFixed(1)}%</b>。主要增量集中在义务教育均衡发展及职业教育提质增效领域。
        </>
      }
      data={data}
      columns={columns}
      xAxisKey="year"
      dataKey={['actual', 'forecast']}
      name={['实际支出', '预测支出']}
      interpretation={{
        trend: "教育支出呈刚性增长态势，增长率高于同期一般公共预算支出平均水平。",
        structure: "人员经费占比趋于稳定，公用经费及项目支出向农村薄弱学校及数字化转型倾斜。",
        advice: "建议优化支出结构，建立基于生均标准的动态调整机制，提高资金使用效益，确保教育优先发展战略落地。"
      }}
      defaultChartType="line"
    />
  );
};

const PredictionTaxMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const [selectedModel, setSelectedModel] = useState('multi_factor');
  const [factors, setFactors] = useState([
    { id: 'industry', label: '工业增加值增速', value: 6.2, min: 2, max: 10, unit: '%' },
    { id: 'consumption', label: '社零总额增速', value: 7.5, min: 3, max: 12, unit: '%' },
    { id: 'efficiency', label: '征管效能提升', value: 0, min: -2, max: 5, unit: '%' },
  ]);

  const modelDefaultFactors: Record<string, any[]> = {
    multi_factor: [
      { id: 'industry', label: '工业增加值增速', value: 6.2, min: 2, max: 10, unit: '%' },
      { id: 'consumption', label: '社零总额增速', value: 7.5, min: 3, max: 12, unit: '%' },
      { id: 'efficiency', label: '征管效能提升', value: 0, min: -2, max: 5, unit: '%' },
    ],
    exp_smoothing: [
      { id: 'alpha', label: '平滑系数 (Alpha)', value: 0.4, min: 0.1, max: 0.9, unit: '' },
      { id: 'seasonal', label: '季节性修正因子', value: 1.02, min: 0.9, max: 1.2, unit: 'x' },
    ],
    moving_avg: [
      { id: 'window', label: '移动窗口大小', value: 3, min: 2, max: 6, unit: '月' },
      { id: 'momentum', label: '增长动能补偿', value: 0.5, min: -5, max: 5, unit: '%' },
    ],
    linear_reg: [
      { id: 'slope', label: '趋势斜率修正', value: 1.0, min: 0.5, max: 1.5, unit: 'x' },
      { id: 'intercept', label: '截距平移量', value: 0, min: -20, max: 20, unit: '亿' },
    ]
  };

  const handleModelChange = (modelId: string) => {
    setSelectedModel(modelId);
    setFactors(modelDefaultFactors[modelId]);
  };

  const handleFactorChange = (id: string, value: number) => {
    setFactors(prev => prev.map(f => f.id === id ? { ...f, value } : f));
  };

  const handleAddFactor = (label: string, unit: '%' | '亿') => {
    setFactors(prev => [...prev, {
      id: `custom-${Date.now()}`,
      label,
      value: 0,
      min: unit === '%' ? -10 : -100,
      max: unit === '%' ? 10 : 200,
      unit
    }]);
  };

  const handleDeleteFactor = (id: string) => {
    setFactors(prev => prev.filter(f => f.id !== id));
  };

  const baseQ2 = 795;
  const historicalData = [245, 230, 275, 260, 255, 280];
  let adjustedQ2 = baseQ2;

  if (selectedModel === 'multi_factor') {
    factors.forEach(f => {
      if (f.id === 'industry') {
        adjustedQ2 *= (1 + (f.value - 6.2) / 100);
      } else if (f.id === 'consumption') {
        adjustedQ2 *= (1 + (f.value - 7.5) / 100);
      } else if (f.unit === '%') {
        adjustedQ2 *= (1 + f.value / 100);
      } else {
        adjustedQ2 += f.value;
      }
    });
  } else if (selectedModel === 'exp_smoothing') {
    const alpha = factors.find(f => f.id === 'alpha')?.value || 0.4;
    const seasonal = factors.find(f => f.id === 'seasonal')?.value || 1.02;
    let s = historicalData[0];
    for (let i = 1; i < historicalData.length; i++) {
      s = alpha * historicalData[i] + (1 - alpha) * s;
    }
    adjustedQ2 = s * 3 * seasonal;
  } else if (selectedModel === 'moving_avg') {
    const window = factors.find(f => f.id === 'window')?.value || 3;
    const momentum = factors.find(f => f.id === 'momentum')?.value || 0.5;
    const subset = historicalData.slice(-window);
    const avg = subset.reduce((a, b) => a + b, 0) / subset.length;
    adjustedQ2 = avg * 3 * (1 + momentum / 100);
  } else if (selectedModel === 'linear_reg') {
    const slopeMod = factors.find(f => f.id === 'slope')?.value || 1.0;
    const intercept = factors.find(f => f.id === 'intercept')?.value || 0;
    const n = historicalData.length;
    const xSum = (n * (n - 1)) / 2;
    const ySum = historicalData.reduce((a, b) => a + b, 0);
    const xySum = historicalData.reduce((sum, y, x) => sum + x * y, 0);
    const xSqSum = historicalData.reduce((sum, _, x) => sum + x * x, 0);
    const m = (n * xySum - xSum * ySum) / (n * xSqSum - xSum * xSum);
    const b = (ySum - m * xSum) / n;
    adjustedQ2 = (m * n * slopeMod + b) * 3 + intercept;
  }

  const data = [
    { month: '1月', actual: 245 },
    { month: '2月', actual: 230 },
    { month: '3月', actual: 275 },
    { month: '4月', actual: 260 },
    { month: '5月', actual: 255 },
    { month: '6月', actual: 280 },
    { month: '7月', actual: 265 },
    { month: '8月', actual: 272 },
    { month: '9月', actual: 285, forecast: 285 },
    { month: '10月 (预)', forecast: parseFloat((adjustedQ2 / 3 * 0.98).toFixed(1)) },
    { month: '11月 (预)', forecast: parseFloat((adjustedQ2 / 3 * 1.02).toFixed(1)) },
    { month: '12月 (预)', forecast: parseFloat((adjustedQ2 / 3 * 1.15).toFixed(1)) },
  ];

  const columns = [
    { key: 'month', label: '月份' },
    { key: 'actual', label: '实际税收 (亿元)', align: 'right' },
    { key: 'forecast', label: '预测税收 (亿元)', align: 'right' }
  ];

  return (
    <TrendBaseMessage
      thinkingProcess={thinkingProcess}
      title="下个季度税收收入走势预测"
      subTitle="短期收入预测"
      mode="prediction"
      extraContent={
        <PredictionFactorsPanel 
          factors={factors} 
          onChange={handleFactorChange} 
          onAdd={handleAddFactor} 
          onDelete={handleDeleteFactor}
          selectedModel={selectedModel}
          onModelChange={handleModelChange}
        />
      }
      summary={
        <>
          基于前三季度逐月税收实绩，预测第四季度走势。模型显示，10-12 月份税收收入将延续回升态势，预计四季度累计实现税收约 <b className="text-blue-600 text-lg mx-1">{adjustedQ2.toFixed(1)}亿元</b>。其中，12 月份受年底清缴因素影响，预计将出现明显的季节性峰值。
        </>
      }
      data={data}
      columns={columns}
      dataKey={['actual', 'forecast']}
      name={['实际税收', '预测税收']}
      interpretation={{
        trend: "税收收入进入上升通道，季度环比增幅逐季扩大，显示经济活力持续增强。",
        structure: "主体税种贡献度提升，新兴产业税收占比有所增加，税源结构持续优化。",
        advice: "密切关注重点税源企业的生产经营状况，加强税收分析研判，提升征管效能，防范税源流失风险。"
      }}
      defaultChartType="area"
    />
  );
};

const TrendTimeSeriesMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const data = [
    { month: '23年2月', revenue: 310 },
    { month: '23年3月', revenue: 325 },
    { month: '23年4月', revenue: 318 },
    { month: '23年5月', revenue: 330 },
    { month: '23年6月', revenue: 365 },
    { month: '23年7月', revenue: 340 },
    { month: '23年8月', revenue: 335 },
    { month: '23年9月', revenue: 350 },
    { month: '23年10月', revenue: 338 },
    { month: '23年11月', revenue: 345 },
    { month: '23年12月', revenue: 382 },
    { month: '24年1月', revenue: 415 },
  ];

  const columns = [
    { key: 'month', label: '月份' },
    { key: 'revenue', label: '收入 (亿元)', align: 'right' }
  ];

  return (
    <TrendBaseMessage
      thinkingProcess={thinkingProcess}
      title="近12个月的收入走势"
      subTitle="时间序列展示"
      summary={
        <>
          根据最新监测数据，湖北省过去12个月非税收入呈现稳健上升态势，整体波动不大，运行相对稳定。期间月均收入保持在346亿元左右，其中最低点出现在2023年2月（310亿元），最高点出现在2024年1月（415亿元），上下波动幅度控制在合理区间。以下是为您整理的月度增长趋势对比及深度解读。
        </>
      }
      data={data}
      columns={columns}
      dataKey="revenue"
      name="收入 (亿元)"
      defaultChartType="area"
      interpretation={{
        trend: "过去12个月湖北省非税收入整体呈现波动上升趋势。其中，6月份和12月份出现明显的局部高峰，主要受年中和年底集中清缴入库因素带动。特别是进入2024年1月，收入规模突破415亿元，创下近一年新高，反映了开年非税收入征管的良好势头。",
        structure: "增长动力主要来自国有资源（资产）有偿使用收入的集中入库，以及部分行政事业性收费的季节性增长。同比数据的显著提升显示了非税收入对地方财力的有力支撑。",
        advice: "建议继续关注收入质量，在保持规模增长的同时，优化非税收入结构。同时，针对1月份的开门红态势，应加强后续月份的收入均衡性研判，确保全年财力平稳运行。"
      }}
    />
  );
};

const TrendDirectionMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const data = [
    { month: '23年8月', growth: 5.2 },
    { month: '23年9月', growth: 6.1 },
    { month: '23年10月', growth: 7.5 },
    { month: '23年11月', growth: 8.8 },
    { month: '23年12月', growth: 10.2 },
    { month: '24年1月', growth: 12.5 },
  ];

  const columns = [
    { key: 'month', label: '月份' },
    { key: 'growth', label: '支出增速 (%)', align: 'right' }
  ];

  return (
    <TrendBaseMessage
      thinkingProcess={thinkingProcess}
      title="支出增速是在加快还是放缓"
      subTitle="趋势方向判断"
      summary={
        <>
          从近半年的数据来看，全省一般公共预算支出增速呈现明显的<span className="font-bold text-rose-600">加快</span>趋势。增速从去年8月的5.2%一路攀升至今年1月的12.5%，连续6个月保持加速扩张态势。
        </>
      }
      data={data}
      columns={columns}
      dataKey="growth"
      name="支出增速 (%)"
      defaultChartType="line"
      interpretation={{
        trend: "支出增速呈现单边上扬的加速态势，斜率逐渐变陡，表明财政支出力度正在持续加大，宏观调控的逆周期调节作用正在显现。",
        structure: "增速加快主要由基建类支出和民生保障类支出前置发力带动，特别是交通运输、农林水等领域支出进度明显快于序时进度。",
        advice: "在支出增速加快的背景下，需重点关注财政收支平衡压力。建议加强库款监测，合理安排债券发行节奏，确保重点项目资金需求的同时防范流动性风险。"
      }}
    />
  );
};

const TrendInflectionMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const data = [
    { month: '23年5月', revenue: 152 },
    { month: '23年6月', revenue: 168 },
    { month: '23年7月', revenue: 175 },
    { month: '23年8月', revenue: 172 },
    { month: '23年9月', revenue: 165 },
    { month: '23年10月', revenue: 158 },
  ];

  const columns = [
    { key: 'month', label: '月份' },
    { key: 'revenue', label: '专项收入 (亿元)', align: 'right' }
  ];

  return (
    <TrendBaseMessage
      thinkingProcess={thinkingProcess}
      title="哪个月开始出现下降"
      subTitle="拐点识别"
      summary={
        <>
          经过对历史数据的扫描，专项收入的下降拐点出现在 <span className="font-bold text-violet-600">2023年8月</span>。在经历5-7月的连续上涨并于7月达到峰值（175亿元）后，8月份首次出现环比回落（172亿元），并在此后延续了下降趋势。
        </>
      }
      data={data}
      columns={columns}
      dataKey="revenue"
      name="专项收入 (亿元)"
      defaultChartType="bar"
      interpretation={{
        trend: "数据在7月至8月间形成了明显的倒V型反转（拐点）。7月为阶段性顶部，8月确立下行趋势，打破了前期的上升通道。",
        structure: "拐点的出现主要受特定专项政策到期退出以及部分一次性收入因素消退的影响，导致相关专项收入缺乏持续增长的支撑。",
        advice: "针对已经确立的下降趋势，需深入剖析具体减收项目，评估其对全年预算目标的冲击。建议提前谋划弥补减收的对策，必要时启动预算调整程序。"
      }}
    />
  );
};

const TrendPredictionMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const data = [
    { month: '1月', actual: 415, predicted: 415 },
    { month: '2月', actual: 320, predicted: 320 },
    { month: '3月', actual: 350, predicted: 350 },
    { month: '4月', actual: null, predicted: 330 },
    { month: '5月', actual: null, predicted: 345 },
    { month: '6月', actual: null, predicted: 380 },
    { month: '7月', actual: null, predicted: 355 },
    { month: '8月', actual: null, predicted: 340 },
    { month: '9月', actual: null, predicted: 365 },
    { month: '10月', actual: null, predicted: 350 },
    { month: '11月', actual: null, predicted: 360 },
    { month: '12月', actual: null, predicted: 400 },
  ];

  const columns = [
    { key: 'month', label: '月份' },
    { key: 'actual', label: '实际收入 (亿元)', align: 'right' },
    { key: 'predicted', label: '预测收入 (亿元)', align: 'right' }
  ];

  return (
    <TrendBaseMessage
      thinkingProcess={thinkingProcess}
      title="按这个趋势年底能完成多少"
      subTitle="趋势外推预测"
      summary={
        <>
          基于一季度的实际收入完成情况（累计1085亿元）及历史季节性规律，采用时间序列ARIMA模型进行外推预测：预计全年非税收入总规模将达到 <span className="font-bold text-emerald-600">4,310亿元</span> 左右，预计可超额完成年初预算目标（4,200亿元）约2.6%。
        </>
      }
      data={data}
      columns={columns}
      dataKey={['actual', 'predicted']}
      name={['实际收入', '预测收入']}
      defaultChartType="line"
      interpretation={{
        trend: "预测曲线显示，下半年收入走势将基本复刻往年形态，呈现季末冲高的特征。全年整体呈现前高、中稳、后翘的运行态势。",
        structure: "预测增量主要依赖于下半年部分重大资产处置收入的预期入库，以及四季度各项费税的集中清缴。常规性收入预计保持平稳低速增长。",
        advice: "虽然预测结果乐观，但仍存在一定的不确定性。建议将预测模型与实际业务进度相结合，特别是紧盯重大资产处置等一次性大额收入的落地情况，做好预案，确保全年目标顺利实现。"
      }}
    />
  );
};

const AttributionBaseMessage = ({ 
  thinkingProcess, 
  title, 
  subTitle,
  summary,
  directAttribution,
  structuralAttribution,
  recommendations,
  knowledgeSources,
  contributionData
}: { 
  thinkingProcess?: string[], 
  title: string, 
  subTitle: string,
  summary: string,
  directAttribution: { label: string, value: string, description: string, icon: React.ReactNode }[],
  structuralAttribution: { title: string, content: string, icon: React.ReactNode }[],
  recommendations: string[],
  knowledgeSources?: (string | { name: string, details: string[] })[],
  contributionData?: { name: string, value: number, color: string }[]
}) => {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mb-12">
      <div className="flex items-center gap-4">
        <div className="relative w-12 h-12 md:w-14 md:h-14 rounded-full bg-white flex items-center justify-center shadow-lg flex-shrink-0 group overflow-hidden border-2 border-indigo-100 shadow-indigo-100/50">
          <div className="absolute inset-0 opacity-10 bg-indigo-500" />
          <div className="absolute inset-2 rounded-full opacity-20 blur-md bg-indigo-400" />
          <BrainCircuit className="w-6 h-6 md:w-7 md:h-7 text-indigo-600 relative z-10" />
        </div>
        <div className="flex flex-col">
          <h3 className="text-sm md:text-lg font-black text-slate-800 tracking-tight leading-tight">{title}</h3>
          <div className="flex items-center gap-2 mt-0.5">
            <div className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-wider border border-indigo-100">
              {subTitle}
            </div>
            <span className="w-1 h-1 rounded-full bg-slate-300" />
            <span className="text-[10px] text-indigo-500 font-bold uppercase tracking-widest flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              AI 深度归因分析
            </span>
          </div>
        </div>
      </div>
      
      <div className="ml-0 md:ml-16 max-w-5xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="ml-0 md:ml-16 max-w-5xl space-y-8">
        {/* Summary */}
        <div className="bg-white/40 backdrop-blur-md rounded-[32px] p-8 border border-white shadow-xl shadow-slate-200/20 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500 opacity-80" />
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0">
              <Info className="w-5 h-5" />
            </div>
            <p className="text-sm md:text-lg text-slate-700 leading-relaxed font-medium">
              {summary}
            </p>
          </div>
        </div>

        {/* Contribution Chart */}
        {contributionData && (
          <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-xl shadow-slate-200/20">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                <BarChart2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-black tracking-tight">因素贡献度量化分析</h4>
                <p className="text-[10px] text-slate-400 font-medium tracking-wide">各影响因子对变动总额的贡献占比 (亿元)</p>
              </div>
            </div>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={contributionData} layout="vertical" margin={{ left: 20, right: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fontWeight: 700, fill: '#64748b' }}
                    width={100}
                  />
                  <RechartsTooltip 
                    cursor={{ fill: '#f8fafc' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white p-3 rounded-xl shadow-xl border border-slate-100">
                            <div className="text-xs font-black text-slate-800 mb-1">{payload[0].payload.name}</div>
                            <div className="text-lg font-black text-indigo-600">{payload[0].value} 亿元</div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={32}>
                    {contributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Knowledge Sources */}
        <div className="flex flex-wrap gap-2">
          {knowledgeSources?.map((source, idx) => {
            const name = typeof source === 'string' ? source : source.name;
            const details = typeof source === 'string' ? [] : source.details;
            
            return (
              <div key={idx} className="group relative">
                <span className="px-3 py-1 bg-slate-100 text-slate-500 text-[10px] font-bold rounded-full border border-slate-200 uppercase tracking-wider cursor-help hover:bg-slate-200 hover:text-slate-700 transition-colors flex items-center gap-1.5">
                  <Database className="w-3 h-3" />
                  数据源: {name}
                </span>
                {details.length > 0 && (
                  <div className="absolute bottom-full left-0 mb-2 w-64 p-3 bg-slate-900 text-white text-[10px] rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                    <div className="font-black mb-2 text-indigo-400 border-b border-white/10 pb-1 flex items-center gap-1.5">
                      <Info className="w-3 h-3" />
                      来源详情: {name}
                    </div>
                    <ul className="space-y-1.5">
                      {details.map((detail, dIdx) => (
                        <li key={dIdx} className="flex items-start gap-1.5">
                          <div className="w-1 h-1 rounded-full bg-indigo-500 mt-1 flex-shrink-0" />
                          <span className="leading-relaxed opacity-90">{detail}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="absolute top-full left-6 -mt-1 border-8 border-transparent border-t-slate-900" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Layer 1: Direct Attribution */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-500 text-white flex items-center justify-center text-xs font-black">1</div>
            <h4 className="text-base font-black text-slate-800 tracking-tight">第一层：直接归因 (数据驱动)</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {directAttribution.map((item, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                    {item.icon}
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">{item.label}</div>
                    <div className="text-lg font-black text-slate-900">{item.value}</div>
                  </div>
                </div>
                <p className="text-sm text-slate-500 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Layer 2: Structural Attribution */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 text-white flex items-center justify-center text-xs font-black">2</div>
            <h4 className="text-base font-black text-slate-800 tracking-tight">第二层：结构归因 (深层逻辑)</h4>
          </div>
          <div className="space-y-4">
            {structuralAttribution.map((item, idx) => (
              <div key={idx} className="bg-gradient-to-r from-indigo-50 to-transparent rounded-2xl p-6 border-l-4 border-indigo-500 flex gap-6">
                <div className="w-12 h-12 rounded-xl bg-white text-indigo-600 flex items-center justify-center shadow-sm flex-shrink-0">
                  {item.icon}
                </div>
                <div className="space-y-1">
                  <h5 className="font-bold text-indigo-900">{item.title}</h5>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.content}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Layer 3: Policy Recommendations */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center text-xs font-black">3</div>
            <h4 className="text-base font-black text-slate-800 tracking-tight">第三层：政策建议 (决策辅助)</h4>
          </div>
          <div className="bg-emerald-900 rounded-[32px] p-8 text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl" />
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                  <Lightbulb className="w-5 h-5" />
                </div>
                <h5 className="text-lg font-black tracking-tight">行动对策建议</h5>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recommendations.map((rec, idx) => (
                  <div key={idx} className="flex gap-3 bg-white/5 p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                    <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-black flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </div>
                    <p className="text-sm text-emerald-50 leading-relaxed font-medium">{rec}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AttributionVATMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const contributionData = [
    { name: '留抵退税', value: 85, color: '#6366f1' },
    { name: '制造业波动', value: 35, color: '#8b5cf6' },
    { name: '基数效应', value: 20, color: '#a855f7' },
    { name: '其他因素', value: 10, color: '#cbd5e1' },
  ];

  return (
    <AttributionBaseMessage
      thinkingProcess={thinkingProcess}
      title="增值税下降归因分析"
      subTitle="收入异动分析"
      summary="今年全省增值税收入同比下降 8%，总减收规模约 150 亿元。其中，留抵退税政策性减收贡献了 56.7% 的降幅，是导致收入下滑的核心因素。"
      contributionData={contributionData}
      directAttribution={[
        { label: '留抵退税', value: '85 亿元', description: '大规模留抵退税政策持续落实，其中制造业退税占比达 65%。', icon: <Receipt className="w-5 h-5" /> },
        { label: '制造业PMI', value: '49.2', description: '制造业景气度连续 3 个月低于荣枯线，导致进项抵扣额增加而产出端乏力。', icon: <Building2 className="w-5 h-5" /> }
      ]}
      structuralAttribution={[
        { 
          title: "产业结构转型阵痛", 
          content: "传统支柱产业如钢铁、建材等重工业占比由 45% 下降至 38%，而新兴数字经济、现代物流业虽快速增长，但其增值税抵扣链条（如研发投入、软件授权）尚在完善期，进项税额抵扣充分但销项端尚未形成规模效应，导致税基出现‘新旧动能转换期’的结构性收缩。", 
          icon: <Layers className="w-6 h-6" /> 
        },
        { 
          title: "市场预期与景气度", 
          content: "制造业 PMI 连续 5 个月在 49.0 左右徘徊，特别是‘新订单’指数持续走低，反映出下游需求不足。企业为维持运转增加库存积压，导致进项抵扣额被动抬升，而产出端价格（PPI）持续低迷，挤压了增值税税基空间。", 
          icon: <Activity className="w-6 h-6" /> 
        }
      ]}
      recommendations={[
        "加强对重点行业税源的实时监控，建立减税降费政策效果动态评估机制。",
        "优化营商环境，引导制造业企业向高端化、智能化转型，培育长期税源。",
        "完善跨部门数据共享，提升税收征管效能，防范政策性减税背景下的税收流失。",
        "积极争取中央专项转移支付，缓解政策性减收带来的基层财政压力。"
      ]}
      knowledgeSources={[
        { name: '政策法规库', details: ['《关于进一步加大增值税留抵退税政策实施力度的公告》', '《增值税暂行条例实施细则》'] },
        { name: '经济指标', details: ['2024年1-8月制造业PMI指数', '全省工业增加值统计月报'] },
        { name: '行业信息', details: ['重点制造业企业留抵退税情况调研'] }
      ]}
    />
  );
};

const AttributionLandMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const contributionData = [
    { name: '成交面积萎缩', value: 420, color: '#f59e0b' },
    { name: '溢价率消失', value: 180, color: '#fbbf24' },
    { name: '地价结构调整', value: 120, color: '#fcd34d' },
    { name: '其他', value: 30, color: '#cbd5e1' },
  ];

  return (
    <AttributionBaseMessage
      thinkingProcess={thinkingProcess}
      title="土地出让收入下降归因分析"
      subTitle="非税收入深度解析"
      summary="土地出让收入同比下滑 52%，总减收规模达 750 亿元。成交面积的大幅萎缩（-52%）直接导致了 56% 的收入缺口。"
      contributionData={contributionData}
      directAttribution={[
        { label: '成交面积', value: '2,450 万方', description: '全省土地成交总面积较去年同期减少 2,650 万方。', icon: <MapPin className="w-5 h-5" /> },
        { label: '平均溢价率', value: '0.5%', description: '较去年同期的 8.2% 大幅下降，底价成交成为市场常态。', icon: <TrendingDown className="w-5 h-5" /> }
      ]}
      structuralAttribution={[
        { 
          title: "房地产行业周期性调整", 
          content: "市场进入‘去杠杆’深水区，全国性头部房企在省内的拿地金额同比下降 68%。房企普遍采取‘保交楼、稳现金’策略，对非核心地块的溢价意愿降至冰点，导致土地出让从‘竞价溢价’转向‘底价成交’，平均溢价率由 8.2% 骤降至 0.5%。", 
          icon: <RefreshCw className="w-6 h-6" /> 
        },
        { 
          title: "融资环境与城投转型", 
          content: "随着化债政策落地，城投平台融资受到严格穿透式监管，过去依靠城投托底的‘虚假繁荣’被打破。城投公司正向‘城市运营商’市场化转型，拿地逻辑回归项目收益率，不再盲目承接低效地块，导致非核心区域土地流拍率上升至 25%。", 
          icon: <Landmark className="w-6 h-6" /> 
        }
      ]}
      recommendations={[
        "加快构建房地产发展新模式，坚持“以需定供”，优化土地供应结构与节奏。",
        "拓宽地方政府融资渠道，降低对土地财政的依赖，培育多元化财源。",
        "盘活存量土地与资产，通过城市更新、产业升级等方式提升土地价值。",
        "加强对城投平台债务风险的动态监测，平稳推进平台市场化转型。"
      ]}
      knowledgeSources={[
        { name: '时政动态', details: ['2024年全省自然资源工作会议', '房地产市场平稳健康发展长效机制调研'] },
        { name: '行业信息', details: ['克而瑞房地产市场监测报告', '中指研究院土地市场月报'] },
        { name: '地方事件', details: ['某某市土地出让计划调整公告'] }
      ]}
    />
  );
};

const AttributionTransferMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const contributionData = [
    { name: '均衡性转移', value: 85, color: '#10b981' },
    { name: '生态环保专项', value: 45, color: '#34d399' },
    { name: '乡村振兴专项', value: 40, color: '#6ee7b7' },
    { name: '基建专项', value: 30, color: '#a7f3d0' },
  ];

  return (
    <AttributionBaseMessage
      thinkingProcess={thinkingProcess}
      title="转移支付增长归因分析"
      subTitle="上级补助资金解析"
      summary="转移支付比去年增加 200 亿元。其中，均衡性转移支付增加 85 亿元，旨在保障基层财力平稳运行。"
      contributionData={contributionData}
      directAttribution={[
        { label: '均衡性补助', value: '+85 亿元', description: '中央加大对全省 42 个困难区县的财力补助力度。', icon: <ShieldCheck className="w-5 h-5" /> },
        { label: '专项资金', value: '115 亿元', description: '涵盖 12 个重大民生领域，其中生态环保占比最高。', icon: <PlusCircle className="w-5 h-5" /> }
      ]}
      structuralAttribution={[
        { 
          title: "中央财政政策导向", 
          content: "为应对地方财政‘紧平衡’状态，中央加大财力下沉力度。均衡性转移支付增量主要投向‘三保’（保工资、保运转、保基本民生）底线保障，确保基层财政不发生系统性风险。", 
          icon: <Landmark className="w-6 h-6" /> 
        },
        { 
          title: "省以下财力分配调整", 
          content: "省级财政实施‘精准滴灌’，将 70% 的增量资金定向分配给生态功能区及资源枯竭型城市。通过建立‘财力调节系数’，对税收贡献下降明显的区县进行阶段性补偿，有效缓解了区域间财力不均问题。", 
          icon: <ArrowUpDown className="w-6 h-6" /> 
        }
      ]}
      recommendations={[
        "建立转移支付资金全过程监控机制，确保资金直达基层、发挥实效。",
        "加强项目库建设，提升专项资金申报质量，积极争取更多政策性增量。",
        "完善省以下财政体制改革，建立权责清晰、财力协调的分配体系。",
        "强化资金绩效评估，将评估结果作为后续资金分配的重要参考依据。"
      ]}
      knowledgeSources={[
        { name: '政策法规库', details: ['《关于2024年中央对地方转移支付预算的说明》', '《省对下均衡性转移支付办法》'] },
        { name: '时政动态', details: ['财政部关于支持地方做好“三保”工作的通知', '全省财政工作会议纪要'] }
      ]}
    />
  );
};

const AttributionSelfSufficiencyMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {
  const contributionData = [
    { name: '税收收入萎缩', value: 45, color: '#ef4444' },
    { name: '刚性支出扩张', value: 35, color: '#f87171' },
    { name: '政策性减收', value: 20, color: '#fca5a5' },
  ];

  return (
    <AttributionBaseMessage
      thinkingProcess={thinkingProcess}
      title="财政自给率下降归因分析"
      subTitle="县域财政健康度分析"
      summary="该区县财政自给率下降至 38.5%，主要受税收收入萎缩（贡献 45%）与支出刚性扩张（贡献 35%）的双重挤压。"
      contributionData={contributionData}
      directAttribution={[
        { label: '财政自给率', value: '38.5%', description: '较三年前下降 12 个百分点，收支缺口扩大至 15 亿元。', icon: <TrendingDown className="w-5 h-5" /> },
        { label: '劳动力外流', value: '2.1 万人', description: '近三年劳动力人口净流出，直接导致个税与消费税基数收缩。', icon: <Users className="w-5 h-5" /> }
      ]}
      structuralAttribution={[
        { 
          title: "产业结构空心化", 
          content: "主导产业高度依赖传统采矿业（占比65%）及初级农产品加工，均处于价值链底端，附加值极低（平均毛利率不足8%）。受环保政策收紧影响，传统支柱产业产能受限，而电子信息、生物医药等高附加值新兴产业仍处于起步阶段，尚未形成有效的财源支撑，导致产业结构呈现‘传统产业萎缩、新兴产业未立’的空心化特征。", 
          icon: <Layers className="w-6 h-6" /> 
        },
        { 
          title: "刚性支出持续扩张", 
          content: "民生、债务付息等刚性支出不降反升，收入端增长乏力，导致收支缺口不断扩大。", 
          icon: <TrendingUp className="w-6 h-6" /> 
        }
      ]}
      recommendations={[
        "实施精准招商，围绕产业链补链强链，培育具有地方特色的支柱产业。",
        "优化人才引进政策，改善营商环境，吸引劳动力回流，激活地方消费市场。",
        "严控非刚性支出，深化预算绩效管理，提高财政资金的“产出比”。",
        "探索跨区域产业协作模式，通过共建园区等方式实现财源共享。"
      ]}
      knowledgeSources={[
        { name: '经济指标', details: ['2023年度县域经济统计公报', '全省产业结构监测月报'] },
        { name: '行业信息', details: ['传统采矿业转型升级路径研究', '新兴产业培育专项调研'] },
        { name: '地方事件', details: ['某某县劳动力资源普查报告'] }
      ]}
    />
  );
};
const AttributionAnalysisMessage = ({ onSendMessage, suggestions, thinkingProcess }: { onSendMessage?: (msg: string) => void, suggestions?: string[], thinkingProcess?: string[], key?: React.Key }) => {
  const factors = [
    { name: '政策性工资调整', value: '1.2 亿', percent: 50, color: 'bg-blue-500' },
    { name: '社保公积金基数调整', value: '0.8 亿', percent: 33.3, color: 'bg-indigo-500' },
    { name: '人员编制净增', value: '0.3 亿', percent: 12.5, color: 'bg-purple-500' },
    { name: '其他零星变动', value: '0.1 亿', percent: 4.2, color: 'bg-slate-400' },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shadow-inner flex-shrink-0 border border-blue-200">
          <Sparkles className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · 支出归因报告</span>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-4xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 md:space-y-8 ml-0 md:ml-12 overflow-hidden">
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-indigo-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            支出变动归因分析 (2024 Q3)
          </h3>
          <p className="text-slate-600 leading-relaxed text-sm">
            通过对 <span className="text-slate-900 font-bold">人员经费支出</span> 的深度归因分析，我们发现本季度支出较去年同期增长了 <span className="text-red-600 font-bold underline decoration-2 underline-offset-4">12.5% (约 2.4 亿元)</span>。主要增长驱动因素包括政策性调资、社保基数调整以及人员编制变动。
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Factors */}
          <div className="bg-slate-50/50 rounded-2xl p-6 border border-slate-100 space-y-6">
            <h4 className="text-sm font-bold text-slate-800">增长因素贡献度</h4>
            <div className="space-y-5">
              {factors.map((factor, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-600">{factor.name}</span>
                    <span className="text-slate-900">{factor.value} ({factor.percent}%)</span>
                  </div>
                  <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${factor.percent}%` }}
                      transition={{ duration: 1, delay: idx * 0.1 }}
                      className={`h-full ${factor.color} rounded-full`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Conclusions */}
          <div className="flex flex-col gap-4">
            <div className="bg-indigo-50/50 rounded-2xl p-6 border border-indigo-100 flex-1">
              <h4 className="text-sm font-bold text-indigo-900 flex items-center gap-2 mb-4">
                <Zap className="w-4 h-4 text-indigo-600" />
                核心结论
              </h4>
              <ul className="space-y-4">
                {[
                  '50% 的增长源于 7 月份启动的政策性工资普调，属于刚性增长。',
                  '社保基数上调贡献了约 1/3 的增量，符合年度调整预期。',
                  '人员编制变动主要集中在教育和医疗卫生领域。'
                ].map((item, idx) => (
                  <li key={idx} className="flex gap-3 text-xs text-indigo-800 leading-relaxed">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            
            <button 
              onClick={() => onSendMessage && onSendMessage("查看部门对比分析")}
              className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-sm shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              查看部门对比分析
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mt-4">
          <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-500" />
            深度解读
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            本次人员经费支出增长主要由政策性调资（刚性）和社保基数调整（合规性）驱动，两者合计贡献了超过80%的增量。这表明支出增长具有较强的合理性和不可压缩性。建议在下一年度预算编制时，充分考虑这些基数效应，合理测算人员经费需求，确保“三保”底线。
          </p>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
              <ThumbsUp className="w-4 h-4" />
            </button>
            <button className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
              <ThumbsDown className="w-4 h-4" />
            </button>
            <div className="w-px h-4 bg-slate-200 mx-1" />
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
              <Copy className="w-4 h-4" />
            </button>
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium">
            <Database className="w-3 h-3" />
            数据来源：市财政局预算管理一体化系统
          </div>
        </div>
      </div>
      
      <MessageFooter onSendMessage={onSendMessage} suggestions={suggestions} />
    </div>
  );
};

const ForecastAnalysisMessage = ({ onSendMessage, suggestions, thinkingProcess, chartTheme = 'light' }: { onSendMessage?: (msg: string) => void, suggestions?: string[], thinkingProcess?: string[], chartTheme?: 'light' | 'dark' | 'high-contrast', key?: React.Key }) => {
  const currentTheme = themeConfigs[chartTheme];
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationAmount, setSimulationAmount] = useState('500,000,000');
  
  const initialForecastData = [
    { name: '1', balance: 14.2, isPredict: false },
    { name: '2', balance: 13.5, isPredict: false },
    { name: '3', balance: 15.8, isPredict: false },
    { name: '4', balance: 14.5, isPredict: false },
    { name: '5', balance: 13.0, isPredict: false },
    { name: '6', balance: 12.2, isPredict: false },
    { name: '7', balance: 12.5, isPredict: false },
    { name: '8', balance: 11.8, isPredict: false },
    { name: '9', balance: 13.2, isPredict: false },
    { name: '10', balance: 10.5, isPredict: false },
    { name: '11', balance: 8.5, isPredict: true },
    { name: '12', balance: 9.2, isPredict: true },
  ];

  const [forecastData, setForecastData] = useState(initialForecastData);

  const handleRunSimulation = () => {
    setIsSimulating(true);
    // Simulate a deeper dip due to extra spending
    const amountInBillion = parseFloat(simulationAmount.replace(/,/g, '')) / 1000000000;
    
    setTimeout(() => {
      const newData = initialForecastData.map(item => {
        if (item.name === '11' || item.name === '12') {
          return {
            ...item,
            simulatedBalance: item.balance - amountInBillion * (item.name === '11' ? 1.2 : 0.8)
          };
        }
        return { ...item, simulatedBalance: item.balance };
      });
      setForecastData(newData);
      setIsSimulating(false);
    }, 800);
  };

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700 mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shadow-inner flex-shrink-0 border border-blue-200">
          <Sparkles className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <span className="text-xs text-slate-500 font-medium tracking-wide">智能分析助手 · Q4预测报告</span>
      </div>
      
      <div className="ml-0 md:ml-12 max-w-4xl">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
      </div>
      
      <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm border border-slate-100 space-y-6 md:space-y-8 ml-0 md:ml-12 overflow-hidden">
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            库款预测综合分析
          </h3>
          <p className="text-slate-600 leading-relaxed text-sm">
            基于历史库款规律及季节性支出模型，预计 <span className="text-slate-900 font-bold">Q4 库款整体平稳</span>，但在 <span className="text-red-600 font-bold underline decoration-2 underline-offset-4">11月中旬</span> 由于专项债还本付息及刚性三保支出集中到期，可能出现局部缺口。建议提前做好库款调度准备。
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-slate-50/50 rounded-2xl p-6 border border-slate-100 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-base font-bold text-slate-800">库款余额预测 (亿元)</h4>
              <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-wider">
                <div className="flex items-center gap-1.5 text-blue-600">
                  <div className="w-3 h-0.5 bg-blue-600"></div>
                  实际值
                </div>
                <div className="flex items-center gap-1.5 text-blue-400">
                  <div className="w-3 h-0.5 bg-blue-400 border-t border-dashed"></div>
                  预测值
                </div>
                {forecastData[0].hasOwnProperty('simulatedBalance') && (
                  <div className="flex items-center gap-1.5 text-rose-500">
                    <div className="w-3 h-0.5 bg-rose-500 border-t border-dotted"></div>
                    模拟值
                  </div>
                )}
              </div>
            </div>
            
            <ChartWrapper title="库款余额预测分析" height="h-64">
              {(isMaximized) => (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={forecastData} margin={{ top: 5, right: 20, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSolid" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="81.8%" stopColor={chartTheme === 'dark' ? '#60a5fa' : '#2563eb'} />
                        <stop offset="81.8%" stopColor="transparent" />
                      </linearGradient>
                      <linearGradient id="colorDashed" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="81.8%" stopColor="transparent" />
                        <stop offset="81.8%" stopColor={chartTheme === 'dark' ? '#60a5fa' : '#2563eb'} />
                      </linearGradient>
                      <linearGradient id="colorSimulated" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="81.8%" stopColor="transparent" />
                        <stop offset="81.8%" stopColor="#f43f5e" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={currentTheme.grid} />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: currentTheme.text, fontSize: 11, fontWeight: 500 }}
                      dy={10}
                      allowDuplicatedCategory={false}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: currentTheme.text, fontSize: 11, fontWeight: 500 }}
                    />
                    <RechartsTooltip 
                      content={<ChartCustomTooltip theme={chartTheme} />}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="balance" 
                      stroke="url(#colorSolid)" 
                      strokeWidth={3}
                      dot={false}
                      activeDot={false}
                      name="余额"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="balance" 
                      stroke="url(#colorDashed)" 
                      strokeWidth={3}
                      strokeDasharray="5 5"
                      dot={false}
                      activeDot={false}
                      name="余额"
                    />
                    {forecastData[0].hasOwnProperty('simulatedBalance') && (
                      <Line 
                        type="monotone" 
                        dataKey="simulatedBalance" 
                        stroke="url(#colorSimulated)" 
                        strokeWidth={3}
                        strokeDasharray="3 3"
                        dot={false}
                        activeDot={false}
                        name="模拟余额"
                        animationDuration={1000}
                      />
                    )}
                    <Line 
                      type="monotone" 
                      dataKey="balance" 
                      stroke="none" 
                      dot={(props: any) => {
                        const { cx, cy, index } = props;
                        const isPredict = forecastData[index].isPredict;
                        return (
                          <circle 
                            key={index}
                            cx={cx} 
                            cy={cy} 
                            r={4} 
                            fill={isPredict ? currentTheme.bg : (chartTheme === 'dark' ? '#60a5fa' : '#2563eb')} 
                            stroke={chartTheme === 'dark' ? '#60a5fa' : '#2563eb'} 
                            strokeWidth={2} 
                            className="cursor-pointer hover:r-6 transition-all"
                            onClick={() => console.log('Selected Point:', forecastData[index])}
                          />
                        );
                      }}
                      activeDot={{ r: 6, fill: chartTheme === 'dark' ? '#60a5fa' : '#2563eb', strokeWidth: 0 }}
                      name="余额点"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </ChartWrapper>
            
            <p className="text-xs text-slate-500 mt-4 text-center">
              系统预测 11 月份库款余额将出现季节性下降，预计降至 8.5 亿元左右，低于预警线 10 亿元。
            </p>
          </div>

          <div className="bg-red-50/50 rounded-2xl p-4 md:p-6 border border-red-100 flex flex-col">
            <div className="flex items-center gap-2 mb-4 text-red-600">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm font-bold">缺口风险点</span>
            </div>
            <div className="space-y-4 flex-1">
              <div className="bg-white p-3 rounded-xl border border-slate-100">
                <div className="text-[10px] text-slate-500 mb-1 uppercase font-bold tracking-wider">预计缺口金额</div>
                <div className="text-xl font-black text-red-600">¥ 4.2 <span className="text-xs font-medium">亿</span></div>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-100">
                <div className="text-[10px] text-slate-500 mb-1 uppercase font-bold tracking-wider">预测发生概率</div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-red-500 rounded-full" style={{ width: '82%' }}></div>
                  </div>
                  <span className="text-xs font-bold text-red-600">82%</span>
                </div>
              </div>
            </div>
            <div className="mt-4 p-3 bg-white rounded-xl border border-red-100 text-[10px] text-red-500 leading-relaxed italic">
              * 检测到潜在支付风险，请及时关注库款水位变动。
            </div>
          </div>
        </div>
      </div>

      <div className="bg-primary/5 rounded-2xl p-4 md:p-6 border-l-4 border-primary ml-0 md:ml-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-on-surface">“若增加5亿三保支出”模拟分析</h4>
            <p className="text-xs text-on-surface-variant">实时计算额外支出对未来水位曲线的扰动影响</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-outline-variant/30 shadow-sm flex-1 md:flex-none">
              <span className="text-xs text-slate-400">金额:</span>
              <input 
                className="border-none p-0 text-sm font-bold text-primary w-24 md:w-28 focus:ring-0 outline-none bg-transparent" 
                type="text" 
                value={simulationAmount}
                onChange={(e) => setSimulationAmount(e.target.value)}
              />
              <span className="text-xs text-slate-400">RMB</span>
            </div>
            <button 
              onClick={handleRunSimulation}
              disabled={isSimulating}
              className="bg-primary text-white px-4 md:px-6 py-2 rounded-xl text-xs font-bold hover:shadow-md transition-all flex items-center justify-center gap-1 flex-1 md:flex-none active:scale-95 disabled:opacity-50"
            >
              {isSimulating ? (
                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Play className="w-3 h-3" />
              )}
              {isSimulating ? '模拟中...' : '运行模拟'}
            </button>
          </div>
        </div>
      </div>
      
      <div className="ml-0 md:ml-12">
        <AnalysisSuggestionsCard suggestions={[
          { id: 'f1', title: '提前安排库款调度', description: '预计下月15日将出现库款低谷，建议提前向省厅申请资金调度 5,000 万元。', type: 'prediction' },
          { id: 'f2', title: '暂缓部分基建项目拨款', description: '为保障“三保”支出，建议将“市体育中心改造项目”的本期拨款暂缓至下季度。', type: 'optimization' }
        ]} />
      </div>

      <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mt-4 ml-0 md:ml-12">
        <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-500" />
          深度解读
        </h4>
        <p className="text-sm text-slate-600 leading-relaxed">
          模型预测显示，尽管前三季度库款运行平稳，但受四季度专项债集中还本付息及年底“三保”刚性支出叠加影响，11月库款水位将面临严峻考验。模拟分析表明，若额外增加5亿元支出，库款余额将跌破安全警戒线。建议财政部门提前制定应急预案，加强与税务部门的收入协调，必要时启动库款统筹调度机制，确保不发生支付风险。
        </p>
      </div>

      <div className="ml-0 md:ml-12 mt-4">
        <MessageFooter onSendMessage={onSendMessage} suggestions={suggestions} />
      </div>
    </div>
  );
};

interface SanBaoRiskProps {
  onSendMessage?: (msg: string) => void;
  suggestions?: string[];
  thinkingProcess?: string[];
}

const SanBaoRiskAnalysisMessage: React.FC<SanBaoRiskProps> = ({ onSendMessage, suggestions, thinkingProcess }) => {
  const [viewMode, setViewMode] = useState<'table' | 'chart'>('table');
  const riskData = [
    { region: '江汉区', expenditure: 0.8, balance: 1.2, ratio: 1.5, status: 'green', trend: 'stable', advice: '库款保障水平良好，建议继续保持现有的库款调度节奏。' },
    { region: '武昌区', expenditure: 1.1, balance: 0.9, ratio: 0.82, status: 'red', trend: 'down', advice: '库款已低于月均三保需求，建议立即申请省级调度资金，并暂缓非刚性支出项目拨款。' },
    { region: '洪山区', expenditure: 1.4, balance: 1.5, ratio: 1.07, status: 'yellow', trend: 'down', advice: '库款处于预警边缘，建议加强日常监测，优先保障人员工资发放。' },
    { region: '东西湖区', expenditure: 1.2, balance: 2.1, ratio: 1.75, status: 'green', trend: 'up', advice: '库款储备充足，可适当加快重点建设项目资金拨付进度。' },
    { region: '蔡甸区', expenditure: 0.7, balance: 0.6, ratio: 0.85, status: 'red', trend: 'stable', advice: '三保支付压力巨大，建议启动应急调度预案，压减一般性支出。' },
  ];

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'green': return '运行良好';
      case 'yellow': return '需关注';
      case 'red': return '高风险';
      default: return '未知';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'green': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'yellow': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'red': return 'bg-rose-50 text-rose-600 border-rose-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700 mb-12">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-sm flex-shrink-0 border border-indigo-100">
          <ShieldAlert className="w-4 h-4 md:w-5 md:h-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Decision Support</span>
          <span className="text-sm text-slate-700 font-bold">三保风险研判报告</span>
        </div>
      </div>

      <div className="ml-0 md:ml-12 max-w-5xl space-y-10">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />

        {/* Part 1: Technical Table / Chart */}
        <section className="space-y-4">
          <div className="flex items-end justify-between px-1">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Table className="w-5 h-5 text-indigo-500" />
                第一部分：各地区“三保”运行监测
              </h3>
              <p className="text-xs text-slate-500">实时穿透全省各行政区划库款水位与刚性支出需求</p>
            </div>
            <div className="flex flex-col items-end gap-3">
              <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
                <button 
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${viewMode === 'table' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  表格视图
                </button>
                <button 
                  onClick={() => setViewMode('chart')}
                  className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${viewMode === 'chart' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  图形视图
                </button>
              </div>
              <div className="flex items-center gap-3 text-[10px] font-mono text-slate-400 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> 正常</span>
                <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div> 关注</span>
                <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div> 风险</span>
                <span className="ml-2 border-l border-slate-200 pl-2 italic">单位：亿元</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden min-h-[300px] flex flex-col">
            {viewMode === 'table' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="px-8 py-3 text-slate-500 font-medium">行政区划</th>
                      <th className="px-8 py-3 text-slate-500 font-medium">支出需求</th>
                      <th className="px-8 py-3 text-slate-500 font-medium">库款余额</th>
                      <th className="px-8 py-3 text-slate-500 font-medium">保障系数</th>
                      <th className="px-8 py-3 text-slate-500 font-medium text-center">风险状态</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {riskData.map((item, idx) => (
                      <tr key={idx} className="group hover:bg-slate-50/30 transition-all duration-200">
                        <td className="px-8 py-3 font-bold text-slate-700">
                          {item.region}
                        </td>
                        <td className="px-8 py-3 text-slate-500">
                          {item.expenditure.toFixed(2)}
                        </td>
                        <td className="px-8 py-3 text-slate-500">
                          {item.balance.toFixed(2)}
                        </td>
                        <td className={`px-8 py-3 font-bold ${
                          item.status === 'green' ? 'text-emerald-600' : 
                          item.status === 'yellow' ? 'text-slate-600' : 
                          'text-rose-600'
                        }`}>
                          {item.ratio.toFixed(2)}
                          {item.ratio < 1 && <span>!</span>}
                        </td>
                        <td className="px-8 py-3">
                          <div className="flex justify-center">
                            <span className={`px-4 py-1 rounded-full text-[10px] font-bold border ${getStatusBadge(item.status)} shadow-sm tracking-wide`}>
                              {getStatusLabel(item.status)}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 flex-1 flex flex-col items-center justify-center">
                <div className="w-full h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={riskData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="region" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }}
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8', fontSize: 10 }}
                        domain={[0, 2]}
                      />
                      <RechartsTooltip 
                        cursor={{ fill: '#f8fafc' }}
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            return (
                              <div className="bg-white p-3 border border-slate-200 shadow-xl rounded-lg">
                                <p className="text-xs font-bold text-slate-900 mb-1">{data.region}</p>
                                <div className="space-y-1">
                                  <p className="text-[10px] text-slate-500 flex justify-between gap-4">保障系数: <span className="font-bold text-slate-900">{data.ratio.toFixed(2)}</span></p>
                                  <p className="text-[10px] text-slate-500 flex justify-between gap-4">风险状态: <span className={`font-bold ${data.status === 'red' ? 'text-rose-600' : data.status === 'yellow' ? 'text-blue-600' : 'text-emerald-600'}`}>{getStatusLabel(data.status)}</span></p>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <ReferenceLine y={1.0} stroke="#fda4af" strokeDasharray="3 3" label={{ position: 'right', value: '警戒线(1.0)', fill: '#f43f5e', fontSize: 10, fontWeight: 'bold' }} />
                      <Bar dataKey="ratio" radius={[4, 4, 0, 0]} barSize={40} isAnimationActive={false}>
                        {riskData.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry.status === 'red' ? '#fb7185' : entry.status === 'yellow' ? '#60a5fa' : '#34d399'} 
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-8 flex justify-center gap-8">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-emerald-400"></div>
                    <span className="text-[10px] text-slate-500 font-medium">运行良好 (&gt;1.2)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-blue-400"></div>
                    <span className="text-[10px] text-slate-500 font-medium">需关注 (1.0-1.2)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-rose-400"></div>
                    <span className="text-[10px] text-slate-500 font-medium">高风险 (&lt;1.0)</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Part 2: Analysis */}
        <section className="bg-indigo-900 rounded-2xl p-8 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32 group-hover:bg-white/10 transition-all duration-700"></div>
          <div className="relative space-y-6">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-300" />
              第二部分：数据深度研判
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2 p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="text-[10px] text-indigo-200 font-bold uppercase tracking-wider">总体态势</div>
                <p className="text-xs text-slate-100 leading-relaxed">
                  纳入监测的5个核心区中，平均保障系数为 <span className="text-white font-bold">1.20</span>，整体库款水位较上月环比下降 <span className="text-rose-300 font-bold">4.2%</span>。
                </p>
              </div>
              <div className="space-y-2 p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="text-[10px] text-rose-200 font-bold uppercase tracking-wider">风险识别</div>
                <p className="text-xs text-slate-100 leading-relaxed">
                  <span className="text-white font-bold">武昌区、蔡甸区</span> 系数跌破1.0，主要受专项债付息压力集中释放影响，库款水位处于阶段性低位。
                </p>
              </div>
              <div className="space-y-2 p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="text-[10px] text-amber-200 font-bold uppercase tracking-wider">趋势预警</div>
                <p className="text-xs text-slate-100 leading-relaxed">
                  <span className="text-white font-bold">洪山区</span> 虽在安全线以上，但受土地出让收入不及预期影响，库款呈现持续下行趋势。
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Part 3: Action Plan */}
        <section className="space-y-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 ml-1">
            <Lightbulb className="w-5 h-5 text-indigo-500" />
            第三部分：差异化处置建议
          </h3>
          <div className="space-y-3">
            {riskData.filter(d => d.status !== 'green').map((item, idx) => (
              <div key={idx} className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 bg-white hover:border-indigo-200 hover:shadow-sm transition-all group">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 font-bold text-sm border ${getStatusBadge(item.status)}`}>
                  {item.region.substring(0, 1)}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-800">{item.region} · 处置方案</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadge(item.status)}`}>
                      {getStatusLabel(item.status)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {item.advice}
                  </p>
                </div>
              </div>
            ))}
            <div className="p-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span className="text-xs text-slate-500 italic">江汉区、东西湖区等其他地区目前运行平稳，建议执行常态化监测。</span>
            </div>
          </div>
        </section>

        <MessageFooter onSendMessage={onSendMessage} suggestions={suggestions} />
      </div>
    </div>
  );
};

interface ChatInputProps {
  onSendMessage: (msg: string) => void;
  selectedSkill?: string;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, selectedSkill: initialSkill = '' }) => {
  const [input, setInput] = useState('');
  const [skill, setSkill] = useState(initialSkill);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    setSkill(initialSkill);
  }, [initialSkill]);

  // Helper to get current filtered suggestions count
  const getFilteredCount = () => {
    if (!input.trim()) return 0;
    const allKeywords = [...SUGGESTION_DATA.dimensions, ...SUGGESTION_DATA.measures].sort((a, b) => b.length - a.length);
    const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${allKeywords.map(escape).join('|')}|[\\s,，。？?！!；;：:（）()])`, 'g');
    const parts = input.split(regex);
    const lastChunk = parts[parts.length - 1] || '';
    if (!lastChunk.trim()) return 0;
    
    const dCount = SUGGESTION_DATA.dimensions.filter(d => d.includes(lastChunk)).length;
    const mCount = SUGGESTION_DATA.measures.filter(m => m.includes(lastChunk)).length;
    return dCount + mCount;
  };

  const handleSend = () => {
    const fullText = skill ? `【${skill}】${input}` : input;
    if (fullText.trim()) {
      onSendMessage(fullText);
      setInput('');
      setActiveIndex(-1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const count = getFilteredCount();
    
    if (showSuggestions && count > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(prev => (prev + 1) % count);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(prev => (prev - 1 + count) % count);
        return;
      }
      if (e.key === 'Enter' && activeIndex !== -1) {
        e.preventDefault();
        // Get the actual value at activeIndex
        const allKeywords = [...SUGGESTION_DATA.dimensions, ...SUGGESTION_DATA.measures].sort((a, b) => b.length - a.length);
        const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${allKeywords.map(escape).join('|')}|[\\s,，。？?！!；;：:（）()])`, 'g');
        const parts = input.split(regex);
        const lastChunk = parts[parts.length - 1] || '';
        const filteredDimensions = SUGGESTION_DATA.dimensions.filter(d => d.includes(lastChunk));
        const filteredMeasures = SUGGESTION_DATA.measures.filter(m => m.includes(lastChunk));
        const allFiltered = [...filteredDimensions, ...filteredMeasures];
        
        if (allFiltered[activeIndex]) {
          setInput(replaceLastChunk(input, allFiltered[activeIndex]));
          setShowSuggestions(false);
          setActiveIndex(-1);
        }
        return;
      }
      if (e.key === 'Escape') {
        setShowSuggestions(false);
        setActiveIndex(-1);
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="absolute bottom-8 left-0 right-0 p-4 md:p-6 bg-gradient-to-t from-surface via-surface to-transparent z-40 pointer-events-none">
      <div className="max-w-4xl mx-auto space-y-3 md:space-y-4 pointer-events-auto">
        <div className="relative group">
          <SuggestionDropdown 
            input={input} 
            isVisible={showSuggestions} 
            position="above"
            activeIndex={activeIndex}
            onSelect={(val) => {
              setInput(replaceLastChunk(input, val));
              setShowSuggestions(false);
              setActiveIndex(-1);
            }} 
          />
          <div className="absolute inset-0 bg-primary/5 rounded-2xl blur-xl group-focus-within:bg-primary/10 transition-all"></div>
          <div className="relative rounded-2xl p-[1.5px] overflow-hidden shadow-lg transition-all">
            {/* Animated gradient border background */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#3b82f6,#8b5cf6,#ec4899,#3b82f6)] bg-[length:200%_auto] animate-gradient opacity-30 group-focus-within:opacity-100 transition-opacity duration-500"></div>
            
            {/* Inner content container */}
            <div className="relative flex items-center gap-1 md:gap-2 bg-white rounded-[14.5px] p-1.5 md:p-2">
              <button className="p-2 text-slate-400 hover:text-primary transition-colors hidden sm:block">
              <Paperclip className="w-5 h-5" />
            </button>
            {skill && (
              <div className="flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-blue-100 whitespace-nowrap">
                {skill}
                <button onClick={() => setSkill('')} className="hover:bg-blue-200 p-0.5 rounded-full transition-colors">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <div className="relative flex-1 min-w-[100px] h-9">
              {/* Highlighter Overlay */}
              <div className="absolute inset-0 flex items-center text-sm px-2 md:px-1 pointer-events-none whitespace-pre overflow-hidden">
                <span className="text-slate-700">
                  <KeywordHighlighter text={input} />
                </span>
                {!input && <span className="text-slate-400">{skill ? "在此输入您想追问的问题..." : "输入您想咨询的财政业务或问题..."}</span>}
              </div>
              <input 
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                onKeyDown={handleKeyDown}
                className="w-full h-full border-none focus:ring-0 text-sm py-2 px-2 md:px-1 outline-none bg-transparent relative z-10 text-transparent caret-slate-900" 
                type="text"
              />
            </div>
            <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors hidden sm:block">
              <Mic className="w-5 h-5" />
            </button>
            <button 
              onClick={handleSend}
              disabled={!input.trim() && !skill}
              className={`p-2 md:px-4 md:py-2 rounded-xl transition-all flex items-center justify-center gap-2
                ${(input.trim() || skill) ? 'bg-primary text-white hover:opacity-90 active:scale-95 shadow-md' : 'bg-slate-100 text-slate-400'}`}
            >
              <span className="hidden md:inline text-sm font-bold">发送</span>
              <Send className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </div>
          </div>
        </div>
        <p className="text-center text-[9px] md:text-[10px] text-slate-400 hidden sm:block">AI 分析结果仅供参考，请以实际核算数据为准。</p>
      </div>
    </div>
  );
};

const EmptyState = ({ title, icon: Icon }: { title: string, icon: any }) => (
  <div className="flex-1 flex flex-col items-center justify-center text-slate-400 h-full min-h-[400px]">
    <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
      <Icon className="w-8 h-8 text-slate-300" />
    </div>
    <h3 className="text-lg font-medium text-slate-600 mb-2">{title}</h3>
    <p className="text-sm">该功能模块正在开发中，敬请期待。</p>
  </div>
);

const ChartModal = ({ 
  isOpen, 
  onClose, 
  title, 
  children 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  title: string, 
  children: React.ReactNode 
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-600" />
                {title}
              </h3>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 md:p-10 flex-1 overflow-auto">
              <div className="h-[50vh] md:h-[60vh] w-full">
                {children}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const ChartWrapper = ({ 
  title, 
  children, 
  height = "h-72" 
}: { 
  title: string, 
  children: (isMaximized: boolean) => React.ReactNode,
  height?: string
}) => {
  const [isMaximized, setIsMaximized] = useState(false);

  return (
    <>
      <div className={`relative group ${height} w-full`}>
        <div className="absolute top-0 right-0 z-10 opacity-0 group-hover:opacity-100 transition-opacity p-2">
          <button 
            onClick={() => setIsMaximized(true)}
            className="p-2 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-lg shadow-sm hover:bg-white text-slate-600 hover:text-indigo-600 transition-all active:scale-95"
            title="放大查看"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
        {children(false)}
      </div>

      <ChartModal 
        isOpen={isMaximized} 
        onClose={() => setIsMaximized(false)} 
        title={title}
      >
        {children(true)}
      </ChartModal>
    </>
  );
};

const ThinkingProcessPanel = ({ thinkingProcess, isThinking = false }: { thinkingProcess?: string[], isThinking?: boolean }) => {
  const [isThinkingExpanded, setIsThinkingExpanded] = useState(isThinking);

  useEffect(() => {
    setIsThinkingExpanded(isThinking);
  }, [isThinking]);

  if (!thinkingProcess || thinkingProcess.length === 0) return null;

  return (
    <div className="w-full mb-2 bg-slate-50/80 backdrop-blur-sm border border-slate-200/60 rounded-xl overflow-hidden transition-all duration-300 shadow-sm">
      <button 
        onClick={() => setIsThinkingExpanded(!isThinkingExpanded)}
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100/80 transition-colors group"
      >
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-6 h-6">
            <div className={`absolute inset-0 bg-primary/10 rounded-full ${isThinking ? 'animate-ping' : ''} opacity-75`}></div>
            <BrainCircuit className={`w-4 h-4 text-primary relative z-10 ${isThinking ? 'animate-pulse' : ''}`} />
          </div>
          <span className="group-hover:text-primary transition-colors">
            {isThinking ? `正在深度思考 (${thinkingProcess.length} 步)...` : `已完成深度思考 (${thinkingProcess.length} 步)`}
          </span>
        </div>
        <div className={`p-1 rounded-md transition-colors ${isThinkingExpanded ? 'bg-slate-200/50' : 'group-hover:bg-slate-200/50'}`}>
          {isThinkingExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
        </div>
      </button>
      
      <div 
        className={`transition-all duration-300 ease-in-out overflow-hidden ${isThinkingExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}
      >
        <div className="px-5 pb-4 pt-2 text-sm text-slate-600 bg-white/60 border-t border-slate-100/50">
          <div className="relative border-l-2 border-slate-200 ml-2 space-y-4 mt-2">
            {thinkingProcess.map((step, idx) => (
              <div key={idx} className="relative pl-6 animate-in fade-in slide-in-from-left-2" style={{ animationDelay: `${idx * 100}ms`, animationFillMode: 'both' }}>
                <div className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-primary ring-4 ring-white"></div>
                <div className="bg-white px-3 py-2 rounded-lg border border-slate-100 shadow-sm text-slate-600 leading-relaxed">
                  {step}
                </div>
              </div>
            ))}
            {isThinking ? (
              <div className="relative pl-6 animate-in fade-in slide-in-from-left-2" style={{ animationDelay: `${thinkingProcess.length * 100}ms`, animationFillMode: 'both' }}>
                <div className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-slate-300 ring-4 ring-white animate-pulse"></div>
                <div className="text-slate-400 font-medium text-xs mt-1 flex items-center gap-1">
                  思考中<span className="animate-bounce">.</span><span className="animate-bounce" style={{ animationDelay: '100ms' }}>.</span><span className="animate-bounce" style={{ animationDelay: '200ms' }}>.</span>
                </div>
              </div>
            ) : (
              <div className="relative pl-6 animate-in fade-in slide-in-from-left-2" style={{ animationDelay: `${thinkingProcess.length * 100}ms`, animationFillMode: 'both' }}>
                <div className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-white"></div>
                <div className="text-emerald-600 font-medium text-xs mt-1">思考完成，生成最终结论</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface Column {
  key: string;
  label: string;
  sortable?: boolean;
  align?: 'left' | 'right' | 'center';
}

const SmartDataTable = ({ 
  data, 
  columns, 
  showTotal = false,
  totalLabel = '合计',
  totalKeys = []
}: { 
  data: any[], 
  columns: Column[], 
  showTotal?: boolean,
  totalLabel?: string,
  totalKeys?: string[]
}) => {
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' } | null>(null);
  const [showDimensionMenu, setShowDimensionMenu] = useState(false);
  const [extraDimensions, setExtraDimensions] = useState<string[]>([]);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedData = React.useMemo(() => {
    if (!sortConfig) return data;
    return [...data].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
      }
      const aStr = String(aVal);
      const bStr = String(bVal);
      return sortConfig.direction === 'asc' ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
    });
  }, [data, sortConfig]);

  const totals = React.useMemo(() => {
    if (!showTotal) return null;
    const result: any = {};
    totalKeys.forEach(key => {
      const sum = data.reduce((s, item) => s + (Number(item[key]) || 0), 0);
      result[key] = sum.toFixed(2);
    });
    return result;
  }, [data, showTotal, totalKeys]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-6 text-sm py-2 px-1">
        <div className="flex items-center gap-2">
          <span className="text-slate-500 font-medium">分析维度：</span>
          <div className="relative">
            <button 
              onClick={() => setShowDimensionMenu(!showDimensionMenu)}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg bg-white text-slate-600 hover:bg-slate-50 transition-all shadow-sm active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>添加维度</span>
            </button>
            {showDimensionMenu && (
              <div className="absolute left-0 top-full mt-2 w-44 bg-white border border-slate-200 rounded-xl shadow-xl z-20 py-2 animate-in fade-in zoom-in-95 duration-200">
                {['经济分类', '资金性质', '项目类别', '处室', '功能科目'].map(dim => (
                  <button 
                    key={dim}
                    onClick={() => {
                      if (!extraDimensions.includes(dim)) setExtraDimensions([...extraDimensions, dim]);
                      setShowDimensionMenu(false);
                    }}
                    className="w-full text-left px-4 py-2.5 text-xs text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                  >
                    {dim}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {extraDimensions.map(dim => (
              <div key={dim} className="flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-600 rounded-lg border border-indigo-100 text-xs font-medium animate-in zoom-in duration-200">
                {dim}
                <button onClick={() => setExtraDimensions(extraDimensions.filter(d => d !== dim))} className="hover:text-indigo-800 transition-colors">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-500 font-medium">筛选条件：</span>
          <button className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg bg-white text-slate-600 hover:bg-slate-50 transition-all shadow-sm active:scale-95">
            <Filter className="w-3.5 h-3.5" />
            <span>添加筛选</span>
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-slate-50/80 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                {columns.map(col => (
                  <th 
                    key={col.key} 
                    className={`px-4 py-3.5 whitespace-nowrap ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''}`}
                  >
                    <div className={`flex items-center gap-1.5 ${col.align === 'right' ? 'justify-end' : col.align === 'center' ? 'justify-center' : ''}`}>
                      <span>{col.label}</span>
                      {col.sortable !== false && (
                        <button 
                          onClick={() => handleSort(col.key)}
                          className={`p-1 rounded-md hover:bg-slate-200/60 transition-colors ${sortConfig?.key === col.key ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400'}`}
                        >
                          <ArrowUpDown className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              {sortedData.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50/40 transition-colors group">
                  {columns.map(col => (
                    <td 
                      key={col.key} 
                      className={`px-4 py-3.5 ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''} ${col.key === 'value' || col.key === 'actual' || col.key === 'current' ? 'text-indigo-600 font-semibold' : ''}`}
                    >
                      {row[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
              {showTotal && totals && (
                <tr className="bg-slate-50 font-bold text-slate-900 border-t border-slate-200">
                  {columns.map((col, i) => (
                    <td 
                      key={col.key} 
                      className={`px-4 py-4 ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''}`}
                    >
                      {i === 0 ? totalLabel : (totalKeys.includes(col.key) ? totals[col.key] : '-')}
                    </td>
                  ))}
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const AIThinkingMessage = ({ time, thinkingProcess }: { time: string, thinkingProcess?: string[], key?: React.Key }) => {
  return (
    <div className="flex justify-start items-start gap-3 md:gap-4 animate-in fade-in duration-300 mb-8">
      <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 shadow-sm border border-blue-200 mt-1">
        <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-blue-600" />
      </div>
      <div className="flex flex-col items-start gap-1 max-w-[85%] md:max-w-2xl w-full">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs text-on-surface-variant font-medium">智能分析助手 · {time}</span>
        </div>
        
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} isThinking={true} />
      </div>
    </div>
  );
};

const ClarifyMessage = ({ time, onSendMessage, thinkingProcess }: { time: string, onSendMessage: (msg: string) => void, thinkingProcess?: string[], key?: React.Key }) => {
  const [timeRange, setTimeRange] = useState('本年');
  const [dimension, setDimension] = useState('按部门');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleConfirm = () => {
    setIsSubmitted(true);
    setTimeout(() => {
      onSendMessage(`分析${timeRange}${dimension}的支出情况`);
    }, 600);
  };

  const dimensions = [
    { id: '按部门', icon: Layers, desc: '各预算单位执行进度' },
    { id: '按经济分类', icon: Receipt, desc: '工资/公用/项目支出' },
    { id: '按功能科目', icon: Database, desc: '教育/科技/社保等' },
    { id: '按重点项目', icon: Rocket, desc: '重大专项资金追踪' }
  ];

  return (
    <div className="flex justify-start items-start gap-3 md:gap-4 animate-in fade-in duration-300 mb-8">
      <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 shadow-sm border border-blue-200 mt-1">
        <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-blue-600" />
      </div>
      <div className="flex flex-col items-start gap-1 max-w-[85%] md:max-w-2xl w-full">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs text-on-surface-variant font-medium">智能分析助手 · {time}</span>
        </div>
        
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />

        <div className="bg-gradient-to-br from-white to-blue-50/30 p-5 md:p-6 rounded-2xl shadow-sm border border-blue-100/50 w-full relative overflow-hidden">
          {/* Decorative background element */}
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-blue-500/5 rounded-full blur-xl pointer-events-none"></div>

          <div className="flex items-start gap-3 mb-6 relative z-10">
            <div className="w-8 h-8 rounded-full bg-blue-100/80 flex items-center justify-center flex-shrink-0 shadow-sm">
              <HelpCircle className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-800 mb-1">需要补充分析维度</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                您的查询条件较宽泛，为了生成精准的图表报告，请选择以下参数：
              </p>
            </div>
          </div>
          
          <div className="space-y-6 relative z-10">
            <div className="animate-in fade-in duration-500 delay-100 fill-mode-both">
              <div className="flex items-center gap-2 mb-3">
                <History className="w-3.5 h-3.5 text-slate-400" />
                <p className="text-xs font-medium text-slate-600">时间范围</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {['本月', '本季度', '本年', '近三年'].map(t => (
                  <button
                    key={t}
                    onClick={() => !isSubmitted && setTimeRange(t)}
                    disabled={isSubmitted}
                    className={`relative px-4 py-2 text-xs rounded-full transition-all duration-300 overflow-hidden ${
                      timeRange === t
                        ? 'text-blue-700 font-medium shadow-sm ring-1 ring-blue-200 bg-blue-50'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                    } ${isSubmitted ? 'opacity-60 cursor-not-allowed' : 'hover:-translate-y-0.5'}`}
                  >
                    {timeRange === t && (
                      <span className="absolute inset-0 bg-blue-100/50 animate-pulse rounded-full"></span>
                    )}
                    <span className="relative z-10">{t}</span>
                  </button>
                ))}
              </div>
            </div>
            
            <div className="animate-in fade-in duration-500 delay-200 fill-mode-both">
              <div className="flex items-center gap-2 mb-3">
                <BarChart3 className="w-3.5 h-3.5 text-slate-400" />
                <p className="text-xs font-medium text-slate-600">分析维度</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {dimensions.map(d => {
                  const Icon = d.icon;
                  const isSelected = dimension === d.id;
                  return (
                    <button
                      key={d.id}
                      onClick={() => !isSubmitted && setDimension(d.id)}
                      disabled={isSubmitted}
                      className={`group relative flex items-start gap-3 p-3 rounded-xl border text-left transition-all duration-300 ${
                        isSelected
                          ? 'bg-white border-blue-300 shadow-md ring-1 ring-blue-100'
                          : 'bg-white/60 border-slate-200 hover:bg-white hover:border-blue-200 hover:shadow-sm'
                      } ${isSubmitted ? 'opacity-60 cursor-not-allowed' : 'hover:-translate-y-1'}`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                        isSelected ? 'bg-blue-500 text-white shadow-inner' : 'bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-500'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className={`text-sm font-medium transition-colors ${isSelected ? 'text-blue-900' : 'text-slate-700 group-hover:text-blue-700'}`}>
                            {d.id}
                          </span>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-500 animate-in zoom-in duration-300" />}
                        </div>
                        <p className="text-[10px] text-slate-500 leading-tight">{d.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-blue-100/50 flex justify-end animate-in fade-in duration-500 delay-300 fill-mode-both">
            <button 
              onClick={handleConfirm}
              disabled={isSubmitted}
              className={`group relative overflow-hidden flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-xl transition-all duration-500 ${
                isSubmitted
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20 scale-95'
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-lg hover:shadow-blue-500/30 hover:-translate-y-0.5'
              }`}
            >
              {isSubmitted ? (
                <>
                  <CheckCircle2 className="w-4 h-4 animate-in zoom-in" />
                  <span>已确认，正在生成...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span className="relative z-10">生成深度分析</span>
                  <ChevronRight className="w-4 h-4 opacity-70 group-hover:translate-x-1 transition-transform relative z-10" />
                  {/* Shine effect */}
                  <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"></div>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const AITextMessage = ({ text, time, onSendMessage, suggestions, thinkingProcess }: { text: string, time: string, onSendMessage?: (msg: string) => void, suggestions?: string[], thinkingProcess?: string[], key?: React.Key }) => {
  return (
    <div className="flex justify-start items-start gap-3 md:gap-4 animate-in fade-in duration-300 mb-8">
      <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 shadow-sm border border-blue-200 mt-1">
        <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-blue-600" />
      </div>
      <div className="flex flex-col items-start gap-1 max-w-[85%] md:max-w-2xl w-full">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs text-on-surface-variant font-medium">智能分析助手 · {time}</span>
        </div>
        
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />

        <div className="bg-white p-4 md:p-5 rounded-2xl shadow-sm border border-slate-100 text-sm leading-relaxed text-slate-700 break-words w-full">
          {text}
          <MessageFooter onSendMessage={onSendMessage} suggestions={suggestions} />
        </div>
      </div>
    </div>
  );
};

const AnalysisTemplates = () => (
  <div className="space-y-6 animate-in fade-in duration-500">
    <div className="flex justify-between items-center">
      <div>
        <h2 className="text-xl font-bold text-slate-900">分析模板</h2>
        <p className="text-sm text-slate-500 mt-1">使用预置的智能分析模板快速生成报告</p>
      </div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {[
        { title: '月度财政收支分析', desc: '自动生成本月财政收支执行情况、增减变动及原因分析。', icon: BarChart3 },
        { title: '重点项目资金追踪', desc: '穿透式追踪重大项目资金下达、拨付及使用进度。', icon: TrendingUp },
        { title: '三保支出风险评估', desc: '评估保基本民生、保工资、保运转支出保障能力及潜在风险。', icon: AlertCircle },
        { title: '政府债务风险预警', desc: '监控债务余额、限额及还本付息情况，提示流动性风险。', icon: ShieldAlert },
        { title: '库款运行预测模型', desc: '基于历史数据预测未来三个月库款余额趋势及缺口。', icon: Database },
        { title: '部门预算执行通报', desc: '生成各部门预算执行进度排名及异常支出提醒。', icon: FileText },
      ].map((tpl, idx) => (
        <div key={idx} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-primary/30 hover:shadow-md transition-all cursor-pointer group">
          <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600 mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
            <tpl.icon className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-800 mb-2">{tpl.title}</h3>
          <p className="text-xs text-slate-500 leading-relaxed">{tpl.desc}</p>
        </div>
      ))}
    </div>
  </div>
);

const DataSourceManagement = () => (
  <div className="space-y-6 animate-in fade-in duration-500">
    <div className="flex justify-between items-center">
      <div>
        <h2 className="text-xl font-bold text-slate-900">数据源</h2>
        <p className="text-sm text-slate-500 mt-1">管理和配置您的财政数据接入源</p>
      </div>
      <button className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:opacity-90 transition-all active:scale-95 shadow-sm">
        <Plus className="w-4 h-4" />
        添加数据源
      </button>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {[
        { name: '预算执行系统 (2024)', type: 'Oracle DB', status: '已连接', time: '10分钟前同步', color: 'bg-emerald-500' },
        { name: '国库支付流水', type: 'API 接口', status: '已连接', time: '实时同步', color: 'bg-emerald-500' },
        { name: '宏观经济指标库', type: 'Excel 导入', status: '需更新', time: '3天前同步', color: 'bg-yellow-500' },
        { name: '债务管理系统', type: 'MySQL', status: '已连接', time: '1小时前同步', color: 'bg-emerald-500' },
        { name: '非税收入系统', type: 'API 接口', status: '连接异常', time: '同步失败', color: 'bg-error' },
      ].map((source, idx) => (
        <div key={idx} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-primary/30 transition-all cursor-pointer group">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
              <Database className="w-5 h-5" />
            </div>
            <span className={`px-2 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 ${
              source.status === '已连接' ? 'bg-emerald-50 text-emerald-600' : 
              source.status === '需更新' ? 'bg-yellow-50 text-yellow-600' : 
              'bg-error-container/30 text-error'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${source.color}`}></span>
              {source.status}
            </span>
          </div>
          <h3 className="font-bold text-slate-800 mb-1">{source.name}</h3>
          <div className="flex justify-between items-center text-xs text-slate-500 mt-4">
            <span>{source.type}</span>
            <span>{source.time}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const MyFavorites = () => (
  <div className="space-y-6 animate-in fade-in duration-500">
    <div className="flex justify-between items-center">
      <div>
        <h2 className="text-xl font-bold text-slate-900">收藏夹</h2>
        <p className="text-sm text-slate-500 mt-1">您收藏的分析报告和关键指标</p>
      </div>
    </div>
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="divide-y divide-slate-100">
        {[
          { title: '2024年Q3财政运行预警分析报告', type: '分析报告', date: '2024-10-15' },
          { title: '11月中旬库款缺口风险点预测', type: '预测模型', date: '2024-10-12' },
          { title: '社保基金收支平衡测算', type: '自定义分析', date: '2024-09-28' },
          { title: '教育支出结构优化建议', type: '分析报告', date: '2024-09-15' },
        ].map((item, idx) => (
          <div key={idx} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer group">
            <div className="flex items-center gap-4">
              <Star className="w-5 h-5 text-yellow-400 fill-yellow-400 group-hover:scale-110 transition-transform" />
              <div>
                <h4 className="text-sm font-bold text-slate-800 mb-0.5">{item.title}</h4>
                <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{item.type}</span>
              </div>
            </div>
            <div className="text-xs text-slate-400">{item.date}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const ChartCustomTooltip = ({ active, payload, label, theme = 'light' }: any) => {
  if (active && payload && payload.length) {
    // Deduplicate payload by dataKey to avoid showing multiple entries for the same data
    const uniquePayload = payload.filter((item: any, index: number, self: any[]) => 
      index === self.findIndex((t) => t.dataKey === item.dataKey)
    );

    const themeStyles = {
      light: {
        bg: 'bg-white/95',
        border: 'border-slate-200',
        text: 'text-slate-800',
        subText: 'text-slate-600',
        borderBottom: 'border-slate-100'
      },
      dark: {
        bg: 'bg-slate-900/95',
        border: 'border-slate-700',
        text: 'text-slate-100',
        subText: 'text-slate-400',
        borderBottom: 'border-slate-800'
      },
      'high-contrast': {
        bg: 'bg-white',
        border: 'border-black',
        text: 'text-black',
        subText: 'text-black',
        borderBottom: 'border-black'
      }
    };

    const style = themeStyles[theme as keyof typeof themeStyles];

    // Helper to get a solid color even if the fill is a gradient URL
    const getIndicatorColor = (entry: any) => {
      if (entry.dataKey === 'budget' || entry.name === '预算数') return '#94a3b8';
      if (entry.dataKey === 'execution' || entry.name === '执行数') return '#3b82f6';
      return entry.color || entry.fill || '#cbd5e1';
    };

    return (
      <div 
        className={`${style.bg} backdrop-blur-md border ${style.border} p-4 rounded-2xl shadow-2xl z-50 min-w-[180px]`}
        role="tooltip"
        aria-label={`数据详情: ${label || (payload[0] && payload[0].payload.name)}`}
      >
        <p className={`font-bold ${style.text} mb-3 border-b ${style.borderBottom} pb-2 text-base`}>{label || (payload[0] && payload[0].payload.name)}</p>
        <div className="space-y-2.5">
          {uniquePayload.map((entry: any, index: number) => {
            const unit = entry.payload.unit || (entry.name.includes('率') ? '%' : '万元');
            return (
              <div key={index} className="flex items-center justify-between gap-6 text-sm" aria-label={`${entry.name}: ${Number(entry.value).toLocaleString()} ${unit}`}>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: getIndicatorColor(entry) }} aria-hidden="true"></div>
                  <span className={`${style.subText} font-medium`}>{entry.name}</span>
                </div>
                <span className={`font-mono font-bold ${style.text}`}>
                  {Number(entry.value).toLocaleString()} <span className="text-[10px] opacity-60 font-sans font-normal ml-0.5">{unit}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  return null;
};

const exportChartAsImage = (chartContainerRef: React.RefObject<HTMLDivElement>, fileName: string) => {
  if (!chartContainerRef.current) return;
  const svgElement = chartContainerRef.current.querySelector('svg');
  if (!svgElement) return;

  const clonedSvg = svgElement.cloneNode(true) as SVGSVGElement;
  const width = svgElement.clientWidth || svgElement.getBoundingClientRect().width;
  const height = svgElement.clientHeight || svgElement.getBoundingClientRect().height;
  
  clonedSvg.setAttribute('width', width.toString());
  clonedSvg.setAttribute('height', height.toString());
  clonedSvg.style.backgroundColor = '#ffffff';

  const svgData = new XMLSerializer().serializeToString(clonedSvg);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const img = new Image();
  
  img.onload = () => {
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `${fileName}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    }
  };
  
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgData);
};


const VoucherModal = ({ isOpen, onClose, rowData }: { isOpen: boolean, onClose: () => void, rowData: any }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 m-4">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              原始凭证穿透查询
            </h3>
            <p className="text-sm text-slate-500 mt-1">当前穿透节点：<span className="font-semibold text-slate-700">{rowData?.name}</span></p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30">
          <div className="space-y-4">
            {[
              { id: 'PZ-202410-0012', date: '2024-10-15', amount: 1250.00, summary: '支付三季度办公设备采购款', payee: '某某科技发展有限公司', status: '已支付' },
              { id: 'PZ-202410-0045', date: '2024-10-12', amount: 850.00, summary: '报销差旅费', payee: '张三', status: '已支付' },
              { id: 'PZ-202409-0128', date: '2024-09-28', amount: 3500.00, summary: '支付专项项目进度款', payee: '某某工程有限公司', status: '已支付' },
              { id: 'PZ-202409-0231', date: '2024-09-15', amount: 420.00, summary: '购买办公耗材', payee: '某某文具店', status: '已支付' },
            ].map((voucher, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-xl p-4 hover:border-primary/30 hover:shadow-md transition-all cursor-pointer group">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                      <Receipt className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-mono text-sm font-bold text-slate-700 group-hover:text-primary transition-colors">{voucher.id}</div>
                      <div className="text-xs text-slate-400">{voucher.date}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold text-lg text-slate-800">¥ {voucher.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</div>
                    <div className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-1">{voucher.status}</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div>
                    <span className="text-slate-400">摘要：</span>
                    <span className="text-slate-700">{voucher.summary}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">收款方：</span>
                    <span className="text-slate-700">{voucher.payee}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="px-6 py-4 border-t border-slate-100 bg-white flex justify-between items-center">
          <div className="text-sm text-slate-500">共找到 <span className="font-bold text-slate-700">4</span> 张相关凭证</div>
          <button onClick={onClose} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors">
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};

const ChartAnalysisMessage = ({ onSendMessage, suggestions, thinkingProcess, onEdit, title = "为您生成了各主要支出功能科目的预算执行情况对比图：", chartTheme = 'light', customData, customTitle, customInterpretation, description }: any) => {
  const [chartType, setChartType] = useState<'bar' | 'line' | 'pie' | 'area'>(customData ? 'area' : 'bar');
  const [isInterpreting, setIsInterpreting] = useState(false);
  const [interpretationResult, setInterpretationResult] = useState<any>(null);
  const [isInterpretationCollapsed, setIsInterpretationCollapsed] = useState(false);

  const defaultData = [
    { name: '教育支出', budget: 1200, execution: 1050, rate: 87.5, unit: '万元' },
    { name: '科学技术', budget: 800, execution: 600, rate: 75.0, unit: '万元' },
    { name: '社会保障', budget: 1500, execution: 1420, rate: 94.7, unit: '万元' },
    { name: '卫生健康', budget: 1000, execution: 850, rate: 85.0, unit: '万元' },
    { name: '农林水', budget: 900, execution: 720, rate: 80.0, unit: '万元' },
  ];

  const data = customData || defaultData;
  const displayTitle = customTitle || title;

  const handleInterpret = () => {
    setIsInterpreting(true);
    setTimeout(() => {
      setIsInterpreting(false);
      if (customInterpretation) {
        setInterpretationResult(customInterpretation);
      } else {
        setInterpretationResult({
          trend: "教育局预算执行率（87.5%）整体良好，但基础教育科的公用经费执行率（80.0%）偏低，可能存在资金闲置 or 项目推进缓慢的情况。",
          structure: "科技局整体执行率（75.0%）落后于教育局，尤其是成果转化科（66.7%），建议重点关注科技转化项目的落地进度。",
          advice: "针对执行率低于80%的部门和科室，建议下发预算执行督办函，并要求说明资金沉淀原因，必要时在年中进行预算调剂。"
        });
      }
    }, 1500);
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const renderChart = () => {
    switch (chartType) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={data} 
              margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
              barGap={8}
              barCategoryGap="25%"
            >
              <defs>
                <linearGradient id="barGradientBudget" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#cbd5e1" stopOpacity={1} />
                  <stop offset="100%" stopColor="#94a3b8" stopOpacity={1} />
                </linearGradient>
                <linearGradient id="barGradientExecution" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#60a5fa" stopOpacity={1} />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity={1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
              <RechartsTooltip content={<ChartCustomTooltip theme={chartTheme} />} cursor={{ fill: '#f8fafc' }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} />
              <Bar dataKey="budget" name="预算数" fill="url(#barGradientBudget)" radius={[6, 6, 0, 0]} maxBarSize={32} />
              <Bar dataKey="execution" name="执行数" fill="url(#barGradientExecution)" radius={[6, 6, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        );
      case 'area':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
              <RechartsTooltip content={<ChartCustomTooltip theme={chartTheme} />} />
              <Area type="monotone" dataKey={customData ? "value" : "execution"} name={customData ? "非税收入 (亿元)" : "执行数"} stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        );
      case 'line':
        return (
          <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <RechartsTooltip content={<ChartCustomTooltip theme={chartTheme} />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} />
                {customData ? (
                  <Line type="monotone" dataKey="value" name="非税收入 (亿元)" stroke="#3b82f6" strokeWidth={3} dot={{ r: 5, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 7, strokeWidth: 0 }} />
                ) : (
                  <>
                    <Line type="monotone" dataKey="budget" name="预算数" stroke="#94a3b8" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="execution" name="执行数" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </>
                )}
              </LineChart>
          </ResponsiveContainer>
        );
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="execution"
                nameKey="name"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <RechartsTooltip content={<ChartCustomTooltip theme={chartTheme} />} />
            </PieChart>
          </ResponsiveContainer>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col gap-4 w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
          <BarChart3 className="w-4 h-4 text-primary" />
        </div>
        <h3 className="text-sm font-bold text-slate-800">{displayTitle}</h3>
      </div>

      <ThinkingProcessPanel thinkingProcess={thinkingProcess} />

      {description && (
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
        </div>
      )}

      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm w-full">
        <div className="flex items-center justify-between mb-6">
          <div className="flex bg-slate-100/80 p-1 rounded-xl">
            {(['bar', 'line', 'area', 'pie'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setChartType(type)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  chartType === type ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {type === 'bar' ? '柱状图' : type === 'line' ? '折线图' : type === 'area' ? '面积图' : '饼图'}
              </button>
            ))}
          </div>
          <button 
            onClick={() => exportChartAsImage({ current: document.querySelector('.recharts-wrapper')?.parentElement as HTMLDivElement }, '预算执行分析图表')}
            className="p-2 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
            title="导出图表"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>

        <div className="h-[300px] w-full">
          {renderChart()}
        </div>

        {/* Footer with buttons and recommendations */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          {!interpretationResult && (
            <div className="flex items-center justify-between mb-6">
              <button 
                onClick={handleInterpret}
                className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-lg text-xs font-bold hover:bg-primary/20 transition-all active:scale-95 shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5" />
                深度解读
              </button>
              <button 
                onClick={onEdit}
                className="flex items-center gap-2 px-5 py-2.5 bg-white text-primary border border-primary/20 rounded-xl text-xs font-bold hover:bg-primary/5 hover:border-primary/40 transition-all active:scale-95 shadow-md shadow-primary/5 group"
              >
                <Edit2 className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
                多维分析
              </button>
            </div>
          )}

          <div className="h-px bg-slate-100 w-full mb-6"></div>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {suggestions?.map((q: string, idx: number) => (
                <button 
                  key={idx}
                  onClick={() => onSendMessage && onSendMessage(q)}
                  className="text-[11px] bg-primary/5 border border-primary/20 px-3 py-1 rounded-full text-primary hover:bg-primary/10 hover:border-primary/30 transition-all active:scale-95"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {interpretationResult && (
        <div className="bg-primary/5 rounded-2xl p-6 border border-primary/10 animate-in fade-in slide-in-from-bottom-2 duration-500 shadow-sm">
          <div 
            className="flex items-center justify-between cursor-pointer group"
            onClick={() => setIsInterpretationCollapsed(!isInterpretationCollapsed)}
          >
            <h4 className="flex items-center gap-2 text-primary font-bold">
              <Sparkles className="w-4 h-4" />
              深度解读报告
            </h4>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-primary/60 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                {isInterpretationCollapsed ? '点击展开' : '点击收起'}
              </span>
              <button className="p-1 hover:bg-primary/10 rounded-full transition-colors">
                {isInterpretationCollapsed ? <ChevronDown className="w-4 h-4 text-primary" /> : <ChevronUp className="w-4 h-4 text-primary" />}
              </button>
            </div>
          </div>
          
          {!isInterpretationCollapsed && (
            <div className="mt-4 space-y-4 text-sm text-slate-700 leading-relaxed animate-in fade-in zoom-in-95 duration-200 origin-top">
              <p className="flex gap-2"><span className="shrink-0">📈</span><span><strong className="text-slate-900">{interpretationResult.trendLabel || '趋势性分析'}：</strong>{interpretationResult.trend}</span></p>
              <p className="flex gap-2"><span className="shrink-0">📊</span><span><strong className="text-slate-900">{interpretationResult.scaleLabel || '结构性分析'}：</strong>{interpretationResult.structure}</span></p>
              <p className="flex gap-2"><span className="shrink-0">💡</span><span><strong className="text-slate-900">{interpretationResult.adviceLabel || '意见建议'}：</strong>{interpretationResult.advice}</span></p>
            </div>
          )}
        </div>
      )}

      {interpretationResult && (
        <div className="flex justify-end mt-4">
          <button 
            onClick={onEdit}
            className="flex items-center gap-2 px-5 py-2.5 bg-white text-primary border border-primary/20 rounded-xl text-xs font-bold hover:bg-primary/5 hover:border-primary/40 transition-all active:scale-95 shadow-md shadow-primary/5 group"
          >
            <Edit2 className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
            多维分析
          </button>
        </div>
      )}
    </div>
  );
};

const TableAnalysisMessage = ({ onSendMessage, suggestions, thinkingProcess, onEdit, title = "为您生成了各部门预算执行明细表（支持多级下钻与数据穿透）：", isIncomeStatement = false }: any) => {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set([]));
  const [extraDimensions, setExtraDimensions] = useState<string[]>([]);
  const [selectedVoucherRow, setSelectedVoucherRow] = useState<any>(null);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [customFilters, setCustomFilters] = useState<{ key: string; value: string }[]>([]);
  const [isInterpreting, setIsInterpreting] = useState(false);
  const [interpretationResult, setInterpretationResult] = useState<string | null>(null);
  const [isInterpretationCollapsed, setIsInterpretationCollapsed] = useState(false);
  const [isDimDropdownOpen, setIsDimDropdownOpen] = useState(false);
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [activeFilterDropdown, setActiveFilterDropdown] = useState<number | null>(null);

  const filterOptions: Record<string, string[]> = {
    '预算单位': ['全部', '教育局', '科技局', '公安局', '财政局'],
    '预算项目': ['全部', '基础教育经费', '职业教育经费', '高新技术研发', '科技成果转化'],
    '资金性质': ['全部', '一般公共预算', '政府性基金', '国有资本经营预算']
  };

  const toggleRow = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) newExpanded.delete(id);
    else newExpanded.add(id);
    setExpandedRows(newExpanded);
  };

  const data = [
    {
      id: '1', name: '教育局', budget: 12000, execution: 10500, rate: 87.5,
      children: [
        { id: '1-1', name: '基础教育科', budget: 8000, execution: 7200, rate: 90.0,
          children: [
            { id: '1-1-1', name: '人员经费', budget: 5000, execution: 4800, rate: 96.0, eco: '工资福利支出', fundType: '一般公共预算' },
            { id: '1-1-2', name: '公用经费', budget: 3000, execution: 2400, rate: 80.0, eco: '商品和服务支出', fundType: '一般公共预算' }
          ]
        },
        { id: '1-2', name: '职业教育科', budget: 4000, execution: 3300, rate: 82.5, eco: '-', fundType: '政府性基金' }
      ]
    },
    {
      id: '2', name: '科技局', budget: 8000, execution: 6000, rate: 75.0,
      children: [
        { id: '2-1', name: '高新技术科', budget: 5000, execution: 4000, rate: 80.0, eco: '项目支出', fundType: '一般公共预算' },
        { id: '2-2', name: '成果转化科', budget: 3000, execution: 2000, rate: 66.7, eco: '项目支出', fundType: '政府性基金' }
      ]
    }
  ];

  const incomeStatementData = [
    {
      id: '1', name: '基础教育提升项目', district: '市本级', unit: '教育局', year: '2024',
      eco: '商品和服务支出', fundType: '一般公共预算',
      budget: 5000, execution: 4800, rate: 96.0,
      children: [
        { id: '1-1', name: '中小学设备采购', district: '市本级', unit: '教育局', year: '2024', eco: '资本性支出', fundType: '一般公共预算', budget: 3000, execution: 2900, rate: 96.7 },
        { id: '1-2', name: '教师培训专项', district: '市本级', unit: '教育局', year: '2024', eco: '商品和服务支出', fundType: '一般公共预算', budget: 2000, execution: 1900, rate: 95.0 }
      ]
    },
    {
      id: '2', name: '科技创新引导基金', district: '高新区', unit: '科技局', year: '2024',
      eco: '对企业补助', fundType: '政府性基金',
      budget: 8000, execution: 6000, rate: 75.0,
      children: [
        { id: '2-1', name: '初创企业扶持', district: '高新区', unit: '科技局', year: '2024', eco: '对企业补助', fundType: '政府性基金', budget: 5000, execution: 4000, rate: 80.0 },
        { id: '2-2', name: '重点实验室建设', district: '高新区', unit: '科技局', year: '2024', eco: '资本性支出', fundType: '一般公共预算', budget: 3000, execution: 2000, rate: 66.7 }
      ]
    }
  ];

  const currentData = isIncomeStatement ? incomeStatementData : data;

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedData = React.useMemo(() => {
    let result = [...currentData];
    
    if (customFilters.length > 0) {
      result = result.filter((item: any) => {
        return customFilters.every(filter => {
          if (filter.value === '全部') return true;
          if (filter.key === '预算单位') {
            return item.name === filter.value || item.children?.some((c: any) => c.name === filter.value);
          }
          if (filter.key === '资金性质') {
            const matchesSelf = item.fundType === filter.value;
            const matchesChild = item.children?.some((c: any) => c.fundType === filter.value || c.children?.some((gc: any) => gc.fundType === filter.value));
            return matchesSelf || matchesChild;
          }
          return true;
        });
      });
    }

    if (!sortConfig) return result;
    
    return result.sort((a: any, b: any) => {
      if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
      if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [sortConfig, customFilters]);

  const handleInterpret = () => {
    setIsInterpreting(true);
    setTimeout(() => {
      setIsInterpreting(false);
      setInterpretationResult("done");
    }, 1500);
  };

  const handleExportCSV = () => {
    const flattenData = (nodes: any[], level: number = 0): any[] => {
      let result: any[] = [];
      nodes.forEach(node => {
        result.push({ ...node, level });
        if (node.children) {
          result = result.concat(flattenData(node.children, level + 1));
        }
      });
      return result;
    };

    const flatData = flattenData(sortedData);
    
    const headers = ['预算单位/项目'];
    if (extraDimensions.includes('经济分类')) headers.push('经济分类');
    if (extraDimensions.includes('资金性质')) headers.push('资金性质');
    headers.push('预算数(万元)', '执行数(万元)', '执行率(%)');

    let csvContent = headers.join(',') + '\n';
    
    flatData.forEach(row => {
      const rowData = [
        `"${'  '.repeat(row.level)}${row.name}"`
      ];
      
      if (extraDimensions.includes('经济分类')) rowData.push(`"${row.eco || '-'}"`);
      if (extraDimensions.includes('资金性质')) rowData.push(`"${row.fundType || '-'}"`);
      
      rowData.push(row.budget, row.execution, row.rate);
      
      csvContent += rowData.join(',') + '\n';
    });

    const bom = new Uint8Array([0xEF, 0xBB, 0xBF]);
    const blob = new Blob([bom, csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', '预算执行明细表.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderRow = (row: any, level: number = 0) => {
    const hasChildren = row.children && row.children.length > 0;
    const isExpanded = expandedRows.has(row.id);
    const showEco = extraDimensions.includes('经济分类');
    const showFundType = extraDimensions.includes('资金性质');

    return (
      <React.Fragment key={row.id}>
        <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors group">
          <td className="py-3 px-4 whitespace-nowrap">
            <div 
              className={`flex items-center gap-2 ${hasChildren ? 'cursor-pointer hover:text-primary' : ''}`} 
              style={{ paddingLeft: `${level * 1.5}rem` }}
              onClick={() => hasChildren && toggleRow(row.id)}
            >
              {hasChildren ? (
                <button className="p-0.5 hover:bg-slate-200 rounded text-slate-400 transition-colors">
                  {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                </button>
              ) : <span className="w-5 inline-block"></span>}
              <span className={`text-sm ${level === 0 ? 'font-bold' : level === 1 ? 'font-semibold' : ''} text-slate-700`}>{row.name}</span>
            </div>
          </td>
          {showEco && (
            <td className="py-3 px-4 text-slate-600 text-sm whitespace-nowrap">{row.eco || '-'}</td>
          )}
          {showFundType && (
            <td className="py-3 px-4 text-slate-600 text-sm whitespace-nowrap">{row.fundType || '-'}</td>
          )}
          <td className="py-3 px-4 text-right text-slate-600 font-mono text-sm">{row.budget.toLocaleString()}</td>
          <td className="py-3 px-4 text-right text-slate-600 font-mono text-sm group/cell relative">
            <button 
              onClick={() => setSelectedVoucherRow(row)}
              className="text-primary hover:underline flex items-center justify-end gap-1 w-full group-hover/cell:text-blue-700"
              title="点击穿透查看明细账/凭证"
            >
              {row.execution.toLocaleString()}
            </button>
          </td>
          <td className="py-3 px-4 text-right">
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${row.rate >= 90 ? 'bg-emerald-100 text-emerald-700' : row.rate >= 80 ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
              {row.rate.toFixed(1)}%
            </span>
          </td>
        </tr>
        {isExpanded && hasChildren && row.children.map((child: any) => renderRow(child, level + 1))}
      </React.Fragment>
    );
  };

  return (
    <>
      <div className="flex gap-4 w-full animate-in fade-in duration-500 mb-8">
      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 mt-1 shadow-sm border border-blue-200">
        <Sparkles className="w-4 h-4 text-blue-600" />
      </div>
      <div className="flex-1 space-y-2 max-w-[95%]">
        <ThinkingProcessPanel thinkingProcess={thinkingProcess} />
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-slate-700 font-medium">{title}</p>
            <button 
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" />
              导出
            </button>
          </div>

          <div className="flex flex-col gap-3 mb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500 font-medium w-16">分析维度：</span>
              {extraDimensions.map(dim => (
                <div key={dim} className="flex items-center gap-1 px-2 py-1 bg-purple-50 text-purple-700 text-xs rounded-md border border-purple-100">
                  <span>{dim}</span>
                  <button onClick={() => setExtraDimensions(extraDimensions.filter(d => d !== dim))} className="hover:text-purple-900"><X className="w-3 h-3" /></button>
                </div>
              ))}
              <div className="relative">
                <button 
                  onClick={() => { setIsDimDropdownOpen(!isDimDropdownOpen); setIsFilterDropdownOpen(false); setActiveFilterDropdown(null); }}
                  className="flex items-center gap-1 px-2 py-1 bg-slate-50 text-slate-600 text-xs rounded-md border border-slate-200 hover:bg-slate-100 transition-colors"
                >
                  <Plus className="w-3 h-3" /> 添加维度
                </button>
                {isDimDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1 w-32 bg-white border border-slate-200 rounded-lg shadow-lg z-10 py-1">
                    {['经济分类', '资金性质'].map(dim => (
                      <button 
                        key={dim} 
                        disabled={extraDimensions.includes(dim)} 
                        onClick={() => { setExtraDimensions([...extraDimensions, dim]); setIsDimDropdownOpen(false); }} 
                        className="w-full text-left px-3 py-1.5 text-xs hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {dim}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500 font-medium w-16">筛选条件：</span>
              {customFilters.map((f, i) => (
                <div key={i} className="relative">
                  <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-md border border-blue-100">
                    <span 
                      className="cursor-pointer hover:underline flex items-center gap-0.5"
                      onClick={() => { setActiveFilterDropdown(activeFilterDropdown === i ? null : i); setIsFilterDropdownOpen(false); setIsDimDropdownOpen(false); }}
                    >
                      {f.key}: {f.value}
                      <ChevronDown className="w-3 h-3 opacity-70" />
                    </span>
                    <button onClick={() => setCustomFilters(customFilters.filter((_, idx) => idx !== i))} className="hover:text-blue-900"><X className="w-3 h-3" /></button>
                  </div>
                  {activeFilterDropdown === i && (
                    <div className="absolute top-full left-0 mt-1 w-32 bg-white border border-slate-200 rounded-lg shadow-lg z-10 py-1">
                      {filterOptions[f.key]?.map(opt => (
                        <button 
                          key={opt}
                          onClick={() => {
                            const newFilters = [...customFilters];
                            newFilters[i].value = opt;
                            setCustomFilters(newFilters);
                            setActiveFilterDropdown(null);
                          }}
                          className={`w-full text-left px-3 py-1.5 text-xs hover:bg-slate-50 ${f.value === opt ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-700'}`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div className="relative">
                <button 
                  onClick={() => { setIsFilterDropdownOpen(!isFilterDropdownOpen); setIsDimDropdownOpen(false); setActiveFilterDropdown(null); }}
                  className="flex items-center gap-1 px-2 py-1 bg-slate-50 text-slate-600 text-xs rounded-md border border-slate-200 hover:bg-slate-100 transition-colors"
                >
                  <Plus className="w-3 h-3" /> 添加筛选
                </button>
                {isFilterDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1 w-32 bg-white border border-slate-200 rounded-lg shadow-lg z-10 py-1">
                    {Object.keys(filterOptions).map(fKey => (
                      <button 
                        key={fKey} 
                        disabled={customFilters.some(f => f.key === fKey)} 
                        onClick={() => { setCustomFilters([...customFilters, { key: fKey, value: '全部' }]); setIsFilterDropdownOpen(false); }} 
                        className="w-full text-left px-3 py-1.5 text-xs hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700"
                      >
                        {fKey}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="w-full overflow-x-auto border border-slate-200 rounded-xl mb-6">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="text-xs font-bold text-slate-500 bg-slate-50 border-b border-slate-200 uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-slate-700" onClick={() => handleSort('name')}>
                      {isIncomeStatement ? '项目名称' : '预算单位 / 项目'}
                      {sortConfig?.key === 'name' ? (sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-50" />}
                    </div>
                  </th>
                  {extraDimensions.includes('经济分类') && (
                    <th className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1 cursor-pointer hover:text-slate-700" onClick={() => handleSort('eco')}>
                        经济分类
                        {sortConfig?.key === 'eco' ? (sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-50" />}
                      </div>
                    </th>
                  )}
                  {extraDimensions.includes('资金性质') && (
                    <th className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1 cursor-pointer hover:text-slate-700" onClick={() => handleSort('fundType')}>
                        资金性质
                        {sortConfig?.key === 'fundType' ? (sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-50" />}
                      </div>
                    </th>
                  )}
                  <th className="px-4 py-3 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-1 cursor-pointer hover:text-slate-700" onClick={() => handleSort('budget')}>
                      {isIncomeStatement ? '年末金额 (万元)' : '预算数 (万元)'}
                      {sortConfig?.key === 'budget' ? (sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-50" />}
                    </div>
                  </th>
                  <th className="px-4 py-3 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-1 cursor-pointer hover:text-slate-700" onClick={() => handleSort('execution')}>
                      {isIncomeStatement ? '年初金额 (万元)' : '执行数 (万元)'}
                      {sortConfig?.key === 'execution' ? (sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-50" />}
                    </div>
                  </th>
                  <th className="px-4 py-3 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-1 cursor-pointer hover:text-slate-700" onClick={() => handleSort('rate')}>
                      {isIncomeStatement ? '执行率' : '执行率'}
                      {sortConfig?.key === 'rate' ? (sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-50" />}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedData.map(row => renderRow(row))}
              </tbody>
            </table>
          </div>
            {!interpretationResult && !isInterpreting ? (
              <div className="flex items-center justify-between mb-6">
                <button 
                  onClick={handleInterpret}
                  className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-lg text-xs font-bold hover:bg-primary/20 transition-all active:scale-95 shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  深度解读
                </button>
                <button 
                  onClick={onEdit}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-200 transition-all active:scale-95 shadow-sm"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  多维分析
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4 mb-6">
                {isInterpreting ? (
                  <div className="flex items-center gap-3 text-primary text-sm p-4 bg-primary/5 rounded-xl border border-primary/10 shadow-sm">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    正在进行深度数据解读，发现数据规律...
                  </div>
                ) : (
                  <>
                    <div className="bg-primary/5 rounded-2xl p-6 border border-primary/10 animate-in fade-in slide-in-from-bottom-2 duration-500 shadow-sm">
                      <div 
                        className="flex items-center justify-between cursor-pointer group"
                        onClick={() => setIsInterpretationCollapsed(!isInterpretationCollapsed)}
                      >
                        <h4 className="flex items-center gap-2 text-primary font-bold">
                          <Sparkles className="w-4 h-4" />
                          深度解读报告
                        </h4>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-primary/60 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                            {isInterpretationCollapsed ? '点击展开' : '点击收起'}
                          </span>
                          <button className="p-1 hover:bg-primary/10 rounded-full transition-colors">
                            {isInterpretationCollapsed ? <ChevronDown className="w-4 h-4 text-primary" /> : <ChevronUp className="w-4 h-4 text-primary" />}
                          </button>
                        </div>
                      </div>
                      
                      {!isInterpretationCollapsed && (
                        <div className="mt-4 space-y-4 text-sm text-slate-700 leading-relaxed animate-in fade-in zoom-in-95 duration-200 origin-top">
                          <p className="flex gap-2"><span className="shrink-0">📈</span><span><strong className="text-slate-900">趋势性分析：</strong>教育局预算执行率（87.5%）整体良好，但基础教育科的公用经费执行率（80.0%）偏低，可能存在资金闲置或项目推进缓慢的情况。</span></p>
                          <p className="flex gap-2"><span className="shrink-0">🏗️</span><span><strong className="text-slate-900">结构性分析：</strong>科技局整体执行率（75.0%）落后于教育局，尤其是成果转化科（66.7%），建议重点关注科技转化项目的落地进度。</span></p>
                          <p className="flex gap-2"><span className="shrink-0">💡</span><span><strong className="text-slate-900">意见建议：</strong>针对执行率低于80%的部门 and 科室，建议下发预算执行督办函，并要求说明资金沉淀原因，必要时在年中进行预算调剂。</span></p>
                        </div>
                      )}
                    </div>
                    <div className="flex justify-end mt-4">
                      <button 
                        onClick={onEdit}
                        className="flex items-center gap-2 px-5 py-2.5 bg-white text-primary border border-primary/20 rounded-xl text-xs font-bold hover:bg-primary/5 hover:border-primary/40 transition-all active:scale-95 shadow-md shadow-primary/5 group"
                      >
                        <Edit2 className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
                        多维分析
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="h-px bg-slate-100 w-full mb-6"></div>

            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {[
                  "分析教育局执行率偏低的原因",
                  "查看科技局成果转化科的明细账",
                  "对比去年同期的预算执行情况"
                ].map((q, idx) => (
                  <button 
                    key={idx}
                    onClick={() => onSendMessage && onSendMessage(q)}
                    className="text-[11px] bg-primary/5 border border-primary/20 px-3 py-1 rounded-full text-primary hover:bg-primary/10 hover:border-primary/30 transition-all active:scale-95"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <MessageFooter onSendMessage={onSendMessage} suggestions={[]} />
        </div>
      </div>
      
      <VoucherModal 
        isOpen={!!selectedVoucherRow} 
        onClose={() => setSelectedVoucherRow(null)} 
        rowData={selectedVoucherRow} 
      />
    </>
  );
};

const ChatBI = ({ initialConfig, onBack, chartTheme, setChartTheme }: any) => {
  const [dimensions, setDimensions] = useState([
    { id: 'd1', name: '支出功能科目', type: 'dimension' },
    { id: 'd2', name: '预算单位', type: 'dimension' },
    { id: 'd3', name: '资金性质', type: 'dimension' },
    { id: 'd4', name: '时间(月)', type: 'dimension' }
  ]);
  const [measures, setMeasures] = useState([
    { id: 'm1', name: '预算数(万元)', type: 'measure' },
    { id: 'm2', name: '执行数(万元)', type: 'measure' },
    { id: 'm3', name: '执行率(%)', type: 'measure' }
  ]);

  const [rows, setRows] = useState<any[]>(initialConfig?.rows || []);
  const [cols, setCols] = useState<any[]>(initialConfig?.cols || []);
  const [filters, setFilters] = useState<any[]>([]);
  const [chartType, setChartType] = useState(initialConfig?.chartType || 'bar');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const getFilteredCount = () => {
    if (!searchQuery.trim()) return 0;
    const allKeywords = [...SUGGESTION_DATA.dimensions, ...SUGGESTION_DATA.measures].sort((a, b) => b.length - a.length);
    const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${allKeywords.map(escape).join('|')}|[\\s,，。？?！!；;：:（）()])`, 'g');
    const parts = searchQuery.split(regex);
    const lastChunk = parts[parts.length - 1] || '';
    if (!lastChunk.trim()) return 0;
    const dCount = SUGGESTION_DATA.dimensions.filter(d => d.includes(lastChunk)).length;
    const mCount = SUGGESTION_DATA.measures.filter(m => m.includes(lastChunk)).length;
    return dCount + mCount;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const count = getFilteredCount();
    if (showSuggestions && count > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(prev => (prev + 1) % count);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(prev => (prev - 1 + count) % count);
        return;
      }
      if (e.key === 'Enter' && activeIndex !== -1) {
        e.preventDefault();
        const allKeywords = [...SUGGESTION_DATA.dimensions, ...SUGGESTION_DATA.measures].sort((a, b) => b.length - a.length);
        const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${allKeywords.map(escape).join('|')}|[\\s,，。？?！!；;：:（）()])`, 'g');
        const parts = searchQuery.split(regex);
        const lastChunk = parts[parts.length - 1] || '';
        const filteredDimensions = SUGGESTION_DATA.dimensions.filter(d => d.includes(lastChunk));
        const filteredMeasures = SUGGESTION_DATA.measures.filter(m => m.includes(lastChunk));
        const allFiltered = [...filteredDimensions, ...filteredMeasures];
        if (allFiltered[activeIndex]) {
          setSearchQuery(replaceLastChunk(searchQuery, allFiltered[activeIndex]));
          setShowSuggestions(false);
          setActiveIndex(-1);
        }
        return;
      }
      if (e.key === 'Escape') {
        setShowSuggestions(false);
        setActiveIndex(-1);
        return;
      }
    }
  };
  const chartRef = useRef<HTMLDivElement>(null);

  const handleDragStart = (e: React.DragEvent, item: any) => {
    e.dataTransfer.setData('application/json', JSON.stringify(item));
  };

  const handleDrop = (e: React.DragEvent, zone: string) => {
    e.preventDefault();
    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      
      if (zone === 'rows' && data.type === 'dimension') {
        if (!rows.find(r => r.id === data.id)) setRows([...rows, data]);
      } else if (zone === 'cols' && data.type === 'measure') {
        if (!cols.find(c => c.id === data.id)) setCols([...cols, data]);
      } else if (zone === 'filters') {
        if (!filters.find(f => f.id === data.id)) setFilters([...filters, data]);
      }
    } catch (err) {
      console.error("Drop error", err);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const removeItem = (zone: string, id: string) => {
    if (zone === 'rows') setRows(rows.filter(r => r.id !== id));
    if (zone === 'cols') setCols(cols.filter(c => c.id !== id));
    if (zone === 'filters') setFilters(filters.filter(f => f.id !== id));
  };

  // Mock Data Generation
  const rawData = React.useMemo(() => {
    const d1_vals = ['教育支出', '科学技术支出', '社会保障和就业支出', '卫生健康支出', '农林水支出'];
    const d2_vals = ['教育局', '科技局', '人社局', '卫健委', '农业农村局'];
    const d3_vals = ['一般公共预算', '政府性基金', '国有资本经营预算'];
    const d4_vals = ['1月', '2月', '3月', '4月', '5月', '6月'];
    
    const data = [];
    for (let i = 0; i < 100; i++) {
        data.push({
            '支出功能科目': d1_vals[Math.floor(Math.random() * d1_vals.length)],
            '预算单位': d2_vals[Math.floor(Math.random() * d2_vals.length)],
            '资金性质': d3_vals[Math.floor(Math.random() * d3_vals.length)],
            '时间(月)': d4_vals[Math.floor(Math.random() * d4_vals.length)],
            '预算数(万元)': Math.floor(Math.random() * 5000) + 2000,
            '执行数(万元)': Math.floor(Math.random() * 4000) + 1000,
            '执行率(%)': Math.floor(Math.random() * 40) + 50,
        });
    }
    return data;
  }, []);

  const chartData = React.useMemo(() => {
    if (rows.length === 0 || cols.length === 0) return [];
    
    const grouped = new Map();
    
    rawData.forEach(item => {
      const key = rows.map(r => item[r.name]).join(' | ');
      if (!grouped.has(key)) {
        const initialObj: any = { name: key };
        rows.forEach(r => { initialObj[r.name] = item[r.name]; });
        cols.forEach(c => { initialObj[c.name] = 0; initialObj[`${c.name}_count`] = 0; });
        grouped.set(key, initialObj);
      }
      
      const group = grouped.get(key);
      cols.forEach(c => {
        group[c.name] += item[c.name];
        group[`${c.name}_count`] += 1;
      });
    });
    
    const result = Array.from(grouped.values());
    result.forEach(row => {
        cols.forEach(c => {
            if (c.name.includes('%') || c.name.includes('率')) {
                row[c.name] = Math.round(row[c.name] / row[`${c.name}_count`]);
            }
        });
    });
    
    result.sort((a, b) => {
        for (let r of rows) {
            if (a[r.name] < b[r.name]) return -1;
            if (a[r.name] > b[r.name]) return 1;
        }
        return 0;
    });

    return result;
  }, [rawData, rows, cols]);

  const renderPivotTable = () => {
    const rowSpans: any = {};
    rows.forEach((r, rIdx) => {
        rowSpans[r.name] = [];
        let spanCount = 0;
        let startIndex = 0;
        
        chartData.forEach((row, idx) => {
            let match = true;
            for (let i = 0; i <= rIdx; i++) {
                if (row[rows[i].name] !== chartData[startIndex]?.[rows[i].name]) {
                    match = false;
                    break;
                }
            }
            
            if (match && idx > 0) {
                spanCount++;
                rowSpans[r.name].push(0);
            } else {
                if (idx > 0) {
                    rowSpans[r.name][startIndex] = spanCount;
                }
                spanCount = 1;
                startIndex = idx;
                rowSpans[r.name].push(1);
            }
        });
        if (chartData.length > 0) {
            rowSpans[r.name][startIndex] = spanCount;
        }
    });

    return (
      <div className="w-full h-full overflow-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead className="text-xs text-slate-500 bg-slate-50 sticky top-0 z-10 shadow-sm">
            <tr>
              {rows.map(r => <th key={r.id} className="px-4 py-3 font-medium border-b border-r border-slate-200 bg-slate-100">{r.name}</th>)}
              {cols.map(c => <th key={c.id} className="px-4 py-3 font-medium border-b border-slate-200 text-right bg-slate-50">{c.name}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {chartData.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                {rows.map(r => {
                    const span = rowSpans[r.name][idx];
                    if (span === 0) return null;
                    return (
                        <td key={r.id} rowSpan={span} className="px-4 py-3 font-medium text-slate-700 border-r border-slate-200 bg-white align-top">
                            {row[r.name]}
                        </td>
                    );
                })}
                {cols.map(c => (
                    <td key={c.id} className="px-4 py-3 text-slate-600 text-right font-mono">
                        {row[c.name].toLocaleString()}
                    </td>
                ))}
              </tr>
            ))}
            {chartData.length > 0 && (
              <tr className="bg-slate-50 font-bold border-t-2 border-slate-200">
                <td colSpan={rows.length} className="px-4 py-3 text-slate-700 border-r border-slate-200 text-right">总计 / 平均</td>
                {cols.map(c => {
                    const total = chartData.reduce((sum, row) => sum + row[c.name], 0);
                    const val = c.name.includes('%') || c.name.includes('率') ? Math.round(total / chartData.length) : total;
                    return (
                        <td key={c.id} className="px-4 py-3 text-slate-700 text-right font-mono">
                            {val.toLocaleString()}
                        </td>
                    );
                })}
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  };

  const currentTheme = themeConfigs[chartTheme as keyof typeof themeConfigs];
  const COLORS = currentTheme.colors;

  return (
    <div className="flex flex-col h-full bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden animate-in fade-in duration-500 shadow-sm">
      {onBack && (
        <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shrink-0 z-20">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="font-bold text-slate-800 flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-primary" />
              多维数据分析编辑
            </h2>
          </div>
          <button onClick={onBack} className="text-sm font-medium text-white bg-primary hover:bg-primary/90 px-4 py-1.5 rounded-lg transition-colors shadow-sm">
            完成编辑
          </button>
        </div>
      )}
      <div className="flex flex-1 min-h-0">
        {/* Left Panel */}
        <div className="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <Database className="w-4 h-4 text-primary" /> 数据模型
          </h3>
          <div className="mt-3 relative">
            <SuggestionDropdown 
              input={searchQuery} 
              isVisible={showSuggestions} 
              position="below"
              activeIndex={activeIndex}
              onSelect={(val) => {
                setSearchQuery(replaceLastChunk(searchQuery, val));
                setShowSuggestions(false);
                setActiveIndex(-1);
              }} 
            />
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input 
              type="text" 
              placeholder="搜索字段..." 
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              onKeyDown={handleKeyDown}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-primary/50" 
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          <div className="mb-4">
            <div className="px-2 py-1.5 text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> 维度 (Dimensions)
            </div>
            {dimensions.map(dim => (
              <div 
                key={dim.id} 
                draggable 
                onDragStart={(e) => handleDragStart(e, dim)}
                className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-blue-50 rounded-lg cursor-grab active:cursor-grabbing group"
              >
                <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-400" />
                <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                {dim.name}
              </div>
            ))}
          </div>
          <div>
            <div className="px-2 py-1.5 text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5" /> 度量 (Measures)
            </div>
            {measures.map(measure => (
              <div 
                key={measure.id} 
                draggable 
                onDragStart={(e) => handleDragStart(e, measure)}
                className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-emerald-50 rounded-lg cursor-grab active:cursor-grabbing group"
              >
                <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-emerald-400" />
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                {measure.name}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Drop Zones */}
        <div className="bg-white border-b border-slate-200 p-3 flex flex-col gap-2 shadow-sm z-10">
          {/* Rows Zone */}
          <div className="flex items-center gap-2">
            <div className="w-20 text-xs font-bold text-slate-500 text-right shrink-0">行 / 维度</div>
            <div 
              className={`flex-1 min-h-[36px] border border-dashed rounded-lg flex items-center gap-2 px-2 py-1 transition-colors ${rows.length === 0 ? 'border-slate-300 bg-slate-50' : 'border-blue-300 bg-blue-50/30'}`}
              onDrop={(e) => handleDrop(e, 'rows')}
              onDragOver={handleDragOver}
            >
              {rows.length === 0 && <span className="text-xs text-slate-400 ml-2">拖拽维度字段到此处</span>}
              {rows.map(r => (
                <div key={r.id} className="flex items-center gap-1.5 bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-medium border border-blue-200">
                  {r.name}
                  <button onClick={() => removeItem('rows', r.id)} className="hover:text-blue-900"><X className="w-3 h-3" /></button>
                </div>
              ))}
            </div>
          </div>
          {/* Cols Zone */}
          <div className="flex items-center gap-2">
            <div className="w-20 text-xs font-bold text-slate-500 text-right shrink-0">列 / 度量</div>
            <div 
              className={`flex-1 min-h-[36px] border border-dashed rounded-lg flex items-center gap-2 px-2 py-1 transition-colors ${cols.length === 0 ? 'border-slate-300 bg-slate-50' : 'border-emerald-300 bg-emerald-50/30'}`}
              onDrop={(e) => handleDrop(e, 'cols')}
              onDragOver={handleDragOver}
            >
              {cols.length === 0 && <span className="text-xs text-slate-400 ml-2">拖拽度量字段到此处</span>}
              {cols.map(c => (
                <div key={c.id} className="flex items-center gap-1.5 bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-medium border border-emerald-200">
                  {c.name}
                  <button onClick={() => removeItem('cols', c.id)} className="hover:text-emerald-900"><X className="w-3 h-3" /></button>
                </div>
              ))}
            </div>
          </div>
          {/* Filters Zone */}
          <div className="flex items-center gap-2">
            <div className="w-20 text-xs font-bold text-slate-500 text-right shrink-0">筛选器</div>
            <div 
              className={`flex-1 min-h-[36px] border border-dashed rounded-lg flex items-center gap-2 px-2 py-1 transition-colors ${filters.length === 0 ? 'border-slate-300 bg-slate-50' : 'border-purple-300 bg-purple-50/30'}`}
              onDrop={(e) => handleDrop(e, 'filters')}
              onDragOver={handleDragOver}
            >
              {filters.length === 0 && <span className="text-xs text-slate-400 ml-2">拖拽字段到此处进行筛选</span>}
              {filters.map(f => (
                <div key={f.id} className="flex items-center gap-1.5 bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs font-medium border border-purple-200">
                  <Filter className="w-3 h-3" />
                  {f.name}
                  <button onClick={() => removeItem('filters', f.id)} className="hover:text-purple-900"><X className="w-3 h-3" /></button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chart Area */}
        <div className="flex-1 p-4 flex flex-col bg-slate-50 overflow-hidden">
          {/* Toolbar */}
          <div className="flex items-center justify-between mb-4 bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-1">
              <button onClick={() => setChartType('bar')} className={`p-1.5 rounded-lg transition-colors ${chartType === 'bar' ? 'bg-primary/10 text-primary' : 'text-slate-500 hover:bg-slate-100'}`} title="柱状图"><BarChart2 className="w-4 h-4" /></button>
              <button onClick={() => setChartType('line')} className={`p-1.5 rounded-lg transition-colors ${chartType === 'line' ? 'bg-primary/10 text-primary' : 'text-slate-500 hover:bg-slate-100'}`} title="折线图"><LineChartIcon className="w-4 h-4" /></button>
              <button onClick={() => setChartType('pie')} className={`p-1.5 rounded-lg transition-colors ${chartType === 'pie' ? 'bg-primary/10 text-primary' : 'text-slate-500 hover:bg-slate-100'}`} title="饼图"><PieChartIcon className="w-4 h-4" /></button>
              <div className="w-px h-4 bg-slate-200 mx-1"></div>
              <button onClick={() => setChartType('table')} className={`p-1.5 rounded-lg transition-colors ${chartType === 'table' ? 'bg-primary/10 text-primary' : 'text-slate-500 hover:bg-slate-100'}`} title="数据表"><Table className="w-4 h-4" /></button>
              <div className="w-px h-4 bg-slate-200 mx-1"></div>
              <button 
                onClick={() => chartType !== 'table' ? exportChartAsImage(chartRef, '多维分析图表') : null} 
                className={`p-1.5 rounded-lg transition-colors ${chartType === 'table' ? 'text-slate-300 cursor-not-allowed' : 'text-slate-500 hover:bg-slate-100'}`} 
                title="导出为图片"
                disabled={chartType === 'table'}
              >
                <ImageIcon className="w-4 h-4" />
              </button>
              <div className="w-px h-4 bg-slate-200 mx-1"></div>
              <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-lg border border-slate-100">
                <button 
                  onClick={() => setChartTheme('light')} 
                  className={`p-1 rounded-md transition-all ${chartTheme === 'light' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400 hover:text-slate-600'}`} 
                  title="明亮模式"
                >
                  <Sun className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={() => setChartTheme('dark')} 
                  className={`p-1 rounded-md transition-all ${chartTheme === 'dark' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400 hover:text-slate-600'}`} 
                  title="暗黑模式"
                >
                  <Moon className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={() => setChartTheme('high-contrast')} 
                  className={`p-1 rounded-md transition-all ${chartTheme === 'high-contrast' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400 hover:text-slate-600'}`} 
                  title="高对比度"
                >
                  <Palette className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <button className="text-xs font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-lg hover:bg-primary/20 transition-colors flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> AI 智能洞察
            </button>
          </div>

          {/* Visualization */}
          <div ref={chartRef} className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-center justify-center min-h-0">
            {rows.length === 0 || cols.length === 0 ? (
              <div className="text-center text-slate-400 flex flex-col items-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-3 border border-slate-100 shadow-inner">
                  <BarChart2 className="w-8 h-8 text-slate-300" />
                </div>
                <p className="text-sm font-medium">请从左侧拖拽维度和度量字段到上方区域</p>
                <p className="text-xs mt-1">至少需要 1 个维度和 1 个度量</p>
              </div>
            ) : (
              <div className="w-full h-full">
                {chartType === 'bar' && (
                  <div role="region" aria-label="柱状图: 财政数据分析" className="w-full h-full" style={{ backgroundColor: currentTheme.bg }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        data={chartData} 
                        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                        barGap={6}
                        barCategoryGap="20%"
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={currentTheme.grid} />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: currentTheme.text }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: currentTheme.text }} />
                        <RechartsTooltip content={<ChartCustomTooltip theme={chartTheme} />} cursor={{ fill: chartTheme === 'dark' ? '#334155' : '#f8fafc' }} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', color: currentTheme.text, paddingTop: '10px' }} />
                        {cols.map((col, idx) => (
                          <Bar 
                            key={col.id} 
                            dataKey={col.name} 
                            fill={COLORS[idx % COLORS.length]} 
                            radius={[6, 6, 0, 0]} 
                            maxBarSize={32} 
                            activeBar={{ 
                              fill: chartTheme === 'dark' ? '#93c5fd' : '#2563eb', 
                              stroke: chartTheme === 'dark' ? '#bfdbfe' : '#3b82f6', 
                              strokeWidth: 1 
                            }} 
                          />
                        ))}
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
                {chartType === 'line' && (
                  <div role="region" aria-label="折线图: 财政数据趋势分析" className="w-full h-full" style={{ backgroundColor: currentTheme.bg }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={currentTheme.grid} />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: currentTheme.text }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: currentTheme.text }} />
                        <RechartsTooltip content={<ChartCustomTooltip theme={chartTheme} />} cursor={{ stroke: currentTheme.text, strokeWidth: 1, strokeDasharray: '4 4' }} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', color: currentTheme.text }} />
                        {cols.map((col, idx) => (
                          <Line key={col.id} type="monotone" dataKey={col.name} stroke={COLORS[idx % COLORS.length]} strokeWidth={3} activeDot={{ r: 7, fill: COLORS[idx % COLORS.length], stroke: currentTheme.bg, strokeWidth: 3 }} />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
                {chartType === 'pie' && (
                  <div role="region" aria-label="饼图: 财政数据占比分析" className="w-full h-full" style={{ backgroundColor: currentTheme.bg }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <RechartsTooltip content={<ChartCustomTooltip theme={chartTheme} />} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', color: currentTheme.text }} />
                        <Pie data={chartData} dataKey={cols[0].name} nameKey="name" cx="50%" cy="50%" outerRadius={120} innerRadius={70} paddingAngle={2} label={{ fill: currentTheme.text, fontSize: 12 }}>
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
                {chartType === 'table' && renderPivotTable()}
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

const SuperPortal = ({ onSelectDepartment, onDirectChat }: any) => {
  const [inputValue, setInputValue] = useState('');
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const getFilteredCount = () => {
    if (!inputValue.trim()) return 0;
    const allKeywords = [...SUGGESTION_DATA.dimensions, ...SUGGESTION_DATA.measures].sort((a, b) => b.length - a.length);
    const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${allKeywords.map(escape).join('|')}|[\\s,，。？?！!；;：:（）()])`, 'g');
    const parts = inputValue.split(regex);
    const lastChunk = parts[parts.length - 1] || '';
    if (!lastChunk.trim()) return 0;
    const dCount = SUGGESTION_DATA.dimensions.filter(d => d.includes(lastChunk)).length;
    const mCount = SUGGESTION_DATA.measures.filter(m => m.includes(lastChunk)).length;
    return dCount + mCount;
  };

  const handleSend = () => {
    const fullText = selectedSkill ? `【${selectedSkill}】${inputValue}` : inputValue;
    if (fullText.trim()) {
      onDirectChat(fullText);
      setInputValue('');
      setActiveIndex(-1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const count = getFilteredCount();
    if (showSuggestions && count > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(prev => (prev + 1) % count);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(prev => (prev - 1 + count) % count);
        return;
      }
      if (e.key === 'Enter' && activeIndex !== -1) {
        e.preventDefault();
        const allKeywords = [...SUGGESTION_DATA.dimensions, ...SUGGESTION_DATA.measures].sort((a, b) => b.length - a.length);
        const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${allKeywords.map(escape).join('|')}|[\\s,，。？?！!；;：:（）()])`, 'g');
        const parts = inputValue.split(regex);
        const lastChunk = parts[parts.length - 1] || '';
        const filteredDimensions = SUGGESTION_DATA.dimensions.filter(d => d.includes(lastChunk));
        const filteredMeasures = SUGGESTION_DATA.measures.filter(m => m.includes(lastChunk));
        const allFiltered = [...filteredDimensions, ...filteredMeasures];
        if (allFiltered[activeIndex]) {
          setInputValue(replaceLastChunk(inputValue, allFiltered[activeIndex]));
          setShowSuggestions(false);
          setActiveIndex(-1);
        }
        return;
      }
      if (e.key === 'Escape') {
        setShowSuggestions(false);
        setActiveIndex(-1);
        return;
      }
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  };

  const departments = [
    { id: 'office', name: '办公助手', desc: '协助处理日常办公事务及政策解答', icon: Briefcase },
    { id: 'hr', name: '人事助手', desc: '人力资源管理与员工相关事务政策解读', icon: Users },
    { id: 'budget', name: '预算助手', desc: '支持预算智能审核辅助以及智能报告的生成', icon: Calculator },
    { id: 'treasury', name: '国库助手', desc: '支持财政收支智能分析、政府财报等数据分析及报告生成', icon: Landmark },
    { id: 'risk', name: '风险（债务）助手', desc: '支持债务文本审核及审核报告生成', icon: ShieldAlert },
    { id: 'performance', name: '绩效助手', desc: '绩效评估与结果管理，支持智能化绩效审核和绩效报告生成', icon: BarChart3 },
  ];

  return (
    <div className="flex flex-col items-center pt-20 px-4 max-w-5xl mx-auto w-full animate-in fade-in duration-500">
      <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">您好，欢迎使用财政智能分析助手</h1>
      <p className="text-slate-500 mb-12 text-lg">选择您需要的业务，获取专业的智能辅助</p>

      {/* Big Search Bar */}
      <div className="relative w-full max-w-3xl mb-6">
        <SuggestionDropdown 
          input={inputValue} 
          isVisible={showSuggestions} 
          position="below"
          activeIndex={activeIndex}
          onSelect={(val) => {
            setInputValue(replaceLastChunk(inputValue, val));
            setShowSuggestions(false);
            setActiveIndex(-1);
          }} 
        />
        <StreamingBorder className="w-full shadow-sm">
          <div className="relative flex items-center gap-3 p-2 w-full">
            <div className="pl-4 text-slate-400">
              <Paperclip className="w-5 h-5" />
            </div>
          {selectedSkill && (
            <div className="flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-blue-100 whitespace-nowrap">
              {selectedSkill}
              <button onClick={() => setSelectedSkill(null)} className="hover:bg-blue-200 p-0.5 rounded-full transition-colors">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <div className="relative flex-1 min-w-[100px] h-12">
            {/* Highlighter Overlay */}
            <div className="absolute inset-0 flex items-center text-base px-0 pointer-events-none whitespace-pre overflow-hidden">
              <span className="text-slate-700">
                <KeywordHighlighter text={inputValue} />
              </span>
              {!inputValue && <span className="text-slate-400">{selectedSkill ? "请输入具体需求..." : "输入您想咨询的财政业务或问题..."}</span>}
            </div>
            <input 
              type="text" 
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              onKeyDown={handleKeyDown}
              className="w-full h-full border-none focus:ring-0 py-3 outline-none text-transparent caret-slate-900 bg-transparent text-base"
            />
          </div>
          <button onClick={handleSend} className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl transition-colors shadow-sm flex items-center justify-center w-12 h-12">
            <Send className="w-5 h-5" />
          </button>
        </div>
      </StreamingBorder>
      </div>

      {/* Quick Skills */}
      <div className="flex items-center gap-4 mb-20">
        <button onClick={() => setSelectedSkill('收支分析助手')} className="flex items-center gap-2 px-5 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-600 transition-colors shadow-sm active:scale-95">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-600"></div> 收支分析助手
        </button>
        <button onClick={() => setSelectedSkill('政府财报助手')} className="flex items-center gap-2 px-5 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-600 transition-colors shadow-sm active:scale-95">
          <div className="w-1.5 h-1.5 rounded-full bg-slate-400"></div> 政府财报助手
        </button>
        <button 
          onClick={() => {
            setSelectedSkill('智能报告助手');
            setInputValue('帮我生成一份2023年湖北省一般公共预算收入分析报告');
          }} 
          className="flex items-center gap-2 px-5 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-600 transition-colors shadow-sm active:scale-95"
        >
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> 智能报告样例
        </button>
      </div>

      {/* Assistants Grid */}
      <div className="w-full">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
            <h3 className="text-lg font-bold text-slate-900">助手推荐</h3>
          </div>
          <button className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
            查看全部助手 <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map(dept => (
            <div 
              key={dept.id}
              onClick={() => onSelectDepartment(dept)}
              className="relative p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-blue-100 cursor-pointer transition-all duration-300 group active:scale-95"
            >
              <button className="absolute top-6 right-6 text-slate-300 hover:text-blue-600 transition-colors" onClick={(e) => e.stopPropagation()}>
                <Bookmark className="w-5 h-5" />
              </button>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <dept.icon className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 mb-3 text-lg">{dept.name}</h4>
              <p className="text-sm text-slate-500 leading-relaxed">{dept.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const DepartmentPortal = ({ department, onBack, onSelectScenario, onDirectChat }: any) => {
  const [inputValue, setInputValue] = useState('');
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const getFilteredCount = () => {
    if (!inputValue.trim()) return 0;
    const allKeywords = [...SUGGESTION_DATA.dimensions, ...SUGGESTION_DATA.measures].sort((a, b) => b.length - a.length);
    const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${allKeywords.map(escape).join('|')}|[\\s,，。？?！!；;：:（）()])`, 'g');
    const parts = inputValue.split(regex);
    const lastChunk = parts[parts.length - 1] || '';
    if (!lastChunk.trim()) return 0;
    const dCount = SUGGESTION_DATA.dimensions.filter(d => d.includes(lastChunk)).length;
    const mCount = SUGGESTION_DATA.measures.filter(m => m.includes(lastChunk)).length;
    return dCount + mCount;
  };

  const handleSend = () => {
    const fullText = selectedSkill ? `【${selectedSkill}】${inputValue}` : inputValue;
    if (fullText.trim()) {
      onDirectChat(fullText);
      setInputValue('');
      setActiveIndex(-1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const count = getFilteredCount();
    if (showSuggestions && count > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(prev => (prev + 1) % count);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(prev => (prev - 1 + count) % count);
        return;
      }
      if (e.key === 'Enter' && activeIndex !== -1) {
        e.preventDefault();
        const allKeywords = [...SUGGESTION_DATA.dimensions, ...SUGGESTION_DATA.measures].sort((a, b) => b.length - a.length);
        const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${allKeywords.map(escape).join('|')}|[\\s,，。？?！!；;：:（）()])`, 'g');
        const parts = inputValue.split(regex);
        const lastChunk = parts[parts.length - 1] || '';
        const filteredDimensions = SUGGESTION_DATA.dimensions.filter(d => d.includes(lastChunk));
        const filteredMeasures = SUGGESTION_DATA.measures.filter(m => m.includes(lastChunk));
        const allFiltered = [...filteredDimensions, ...filteredMeasures];
        if (allFiltered[activeIndex]) {
          setInputValue(replaceLastChunk(inputValue, allFiltered[activeIndex]));
          setShowSuggestions(false);
          setActiveIndex(-1);
        }
        return;
      }
      if (e.key === 'Escape') {
        setShowSuggestions(false);
        setActiveIndex(-1);
        return;
      }
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  };

  const scenarios = [
    { id: 'revenue_expenditure', name: '收支分析助手', desc: '精准分析国库收支实时情况，深度穿透资金流向，支持多维度可视化报表呈现。', icon: TrendingUp },
    { id: 'gov_report', name: '政府财报助手', desc: '一键生成合规政府财务报告，自动进行差异比对与合规性审查，确保数据精准权威。', icon: FileText },
    { id: 'special_funds', name: '专项资金助手', desc: '全生命周期管理专项资金，从拨付到使用实时追踪，建立动态预警与绩效评价体系。', icon: Landmark },
    { id: 'smart_report', name: '智能报告助手', desc: 'AI驱动的专业分析报告生成，自动捕捉异常波动，提供专家级决策支撑建议。', icon: Layers },
  ];

  const handleScenarioClick = (scenario: any) => {
    setSelectedSkill(scenario.name);
  };

  return (
    <div className="flex flex-col items-center pt-12 px-4 max-w-6xl mx-auto w-full animate-in fade-in duration-500 relative">
      <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 mt-8">您好，{department?.name || '国库助手'}为您服务</h1>
      <p className="text-slate-500 mb-12 text-lg">通过自然语言交互，精准洞察每一笔财政资金流向</p>

      {/* Big Search Bar */}
      <div className="relative w-full max-w-4xl mb-6">
        <SuggestionDropdown 
          input={inputValue} 
          isVisible={showSuggestions} 
          position="below"
          activeIndex={activeIndex}
          onSelect={(val) => {
            setInputValue(replaceLastChunk(inputValue, val));
            setShowSuggestions(false);
            setActiveIndex(-1);
          }} 
        />
        <StreamingBorder className="w-full shadow-sm">
          <div className="relative flex items-center gap-3 p-2 w-full">
            <div className="pl-4 text-slate-400">
              <MessageSquare className="w-5 h-5" />
            </div>
          {selectedSkill && (
            <div className="flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-blue-100 whitespace-nowrap">
              {selectedSkill}
              <button onClick={() => setSelectedSkill(null)} className="hover:bg-blue-200 p-0.5 rounded-full transition-colors">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <div className="relative flex-1 min-w-[100px] h-12">
            {/* Highlighter Overlay */}
            <div className="absolute inset-0 flex items-center text-base px-0 pointer-events-none whitespace-pre overflow-hidden">
              <span className="text-slate-700">
                <KeywordHighlighter text={inputValue} />
              </span>
              {!inputValue && <span className="text-slate-400">{selectedSkill ? "请输入具体需求..." : "发送需求或输入/选择技能..."}</span>}
            </div>
            <input 
              type="text" 
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              onKeyDown={handleKeyDown}
              className="w-full h-full border-none focus:ring-0 py-3 outline-none text-transparent caret-slate-900 bg-transparent text-base"
            />
          </div>
          <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors mr-1">
            <Paperclip className="w-5 h-5" />
          </button>
          <button onClick={handleSend} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl transition-colors shadow-sm flex items-center gap-2 font-medium">
            发送 <Send className="w-4 h-4" />
          </button>
        </div>
      </StreamingBorder>
      </div>

      {/* Quick Skills */}
      <div className="flex flex-wrap items-center justify-center gap-4 mb-20">
        <button onClick={() => setSelectedSkill('收支分析助手')} className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-600 transition-colors shadow-sm active:scale-95">
          收支分析助手
        </button>
        <button onClick={() => setSelectedSkill('政府财报助手')} className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-600 transition-colors shadow-sm active:scale-95">
          政府财报助手
        </button>
        <button onClick={() => setSelectedSkill('专项资金助手')} className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-600 transition-colors shadow-sm active:scale-95">
          专项资金助手
        </button>
        <button onClick={() => setSelectedSkill('智能报告助手')} className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-600 transition-colors shadow-sm active:scale-95">
          智能报告助手
        </button>
      </div>

      {/* Recommended Samples */}
      <div className="w-full mb-12">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-1.5 h-6 bg-emerald-500 rounded-full"></div>
          <h3 className="text-lg font-bold text-slate-900">推荐样例</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button 
            onClick={() => {
              setSelectedSkill('智能报告助手');
              setInputValue('帮我生成一份2023年湖北省一般公共预算收入分析报告');
            }}
            className="flex items-center justify-between p-4 rounded-xl bg-white border border-slate-100 shadow-sm hover:border-emerald-200 hover:bg-emerald-50/30 transition-all text-left group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">自然语言生成报告</div>
                <div className="text-xs text-slate-500">“帮我生成一份2023年湖北省一般公共预算收入分析报告”</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-500 transition-colors" />
          </button>
          
          <button 
            onClick={() => {
              setSelectedSkill('收支分析助手');
              setInputValue('分析一下过去12个月湖北的非税收入增长趋势');
            }}
            className="flex items-center justify-between p-4 rounded-xl bg-white border border-slate-100 shadow-sm hover:border-blue-200 hover:bg-blue-50/30 transition-all text-left group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">多维数据洞察</div>
                <div className="text-xs text-slate-500">“分析一下过去12个月湖北的非税收入增长趋势”</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
          </button>

          <button 
            onClick={() => {
              setSelectedSkill('库款预警查询');
              setInputValue('结合库款情况对湖北省三保风险进行分析研判');
            }}
            className="flex items-center justify-between p-4 rounded-xl bg-white border border-slate-100 shadow-sm hover:border-rose-200 hover:bg-rose-50/30 transition-all text-left group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center group-hover:bg-rose-600 group-hover:text-white transition-colors">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">三保风险研判</div>
                <div className="text-xs text-slate-500">“结合库款情况对湖北省三保风险进行分析研判”</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-rose-500 transition-colors" />
          </button>
        </div>
      </div>

      {/* Scenarios Grid */}
      <div className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {scenarios.map(scenario => {
            const isSelected = selectedSkill === scenario.name;
            return (
              <div 
                key={scenario.id}
                onClick={() => handleScenarioClick(scenario)}
                className={`relative p-8 rounded-[32px] bg-white border ${isSelected ? 'border-blue-500 ring-4 ring-blue-500/10 shadow-md' : 'border-slate-100 shadow-sm hover:shadow-md hover:border-blue-200'} cursor-pointer transition-all duration-300 group flex flex-col h-72 overflow-hidden active:scale-95`}
              >
                {/* Decorative top left shape */}
                <div className={`absolute top-0 left-0 w-28 h-28 bg-slate-50 rounded-br-[64px] transition-colors ${isSelected ? 'bg-blue-50' : 'group-hover:bg-blue-50/50'}`}></div>
                
                <div className="w-[72px] h-10 rounded-[20px] flex items-center justify-center mb-6 bg-blue-50 text-blue-600 relative z-10 group-hover:scale-110 transition-transform">
                  <scenario.icon className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-slate-900 mb-3 text-lg relative z-10">{scenario.name}</h4>
                <p className="text-sm text-slate-500 leading-relaxed mb-auto relative z-10">{scenario.desc}</p>
                
                <div className="mt-6 flex items-center text-blue-600 text-sm font-bold relative z-10 group-hover:translate-x-1 transition-transform">
                  立即进入 <ArrowRight className="w-4 h-4 ml-1" />
                </div>
                
                {isSelected && (
                  <div className="absolute top-6 right-6 text-blue-600 animate-in zoom-in duration-200">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const ReportSummaryMessage = ({ 
  time, 
  title, 
  summary, 
  insights, 
  onViewDetails,
  thinkingProcess,
  key
}: { 
  time: string, 
  title: string, 
  summary: string, 
  insights: string[], 
  onViewDetails: () => void,
  thinkingProcess?: string[],
  key?: React.Key
}) => {
  return (
    <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-900">智能报告助手</h3>
          <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{time}</p>
        </div>
      </div>

      <div className="ml-12 bg-white rounded-[32px] border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden max-w-3xl">
        {/* Header with gradient */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-bold uppercase tracking-widest border border-white/20">
              Analysis Report
            </div>
            <div className="w-1 h-1 rounded-full bg-white/40"></div>
            <span className="text-xs text-white/70 font-medium">生成时间: {time}</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight leading-tight mb-2">{title}</h2>
          <p className="text-blue-100/80 text-sm leading-relaxed">基于全省财政大数据引擎实时生成的深度分析报告</p>
        </div>

        <div className="p-8 space-y-8">
          {/* Summary Section */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1.5 h-5 bg-blue-600 rounded-full"></div>
              <h4 className="font-bold text-slate-900">核心摘要</h4>
            </div>
            <p className="text-slate-600 leading-relaxed text-sm bg-slate-50 p-5 rounded-2xl border border-slate-100">
              {summary}
            </p>
          </section>

          {/* Key Insights Grid */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1.5 h-5 bg-emerald-500 rounded-full"></div>
              <h4 className="font-bold text-slate-900">关键洞察</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {insights.map((insight, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all group">
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <p className="text-sm text-slate-700 leading-snug font-medium">{insight}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Action Footer */}
          <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-blue-600 transition-colors">
                <ThumbsUp className="w-4 h-4" /> 有帮助
              </button>
              <button className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-red-600 transition-colors">
                <ThumbsDown className="w-4 h-4" /> 待改进
              </button>
            </div>
            <button 
              onClick={onViewDetails}
              className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl text-sm font-bold hover:bg-blue-600 hover:shadow-lg hover:shadow-blue-200 transition-all active:scale-95 group"
            >
              查看完整图文报告
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const FullReportModal = ({ 
  isOpen, 
  onClose, 
  report 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  report: any 
}) => {
  if (!isOpen || !report) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-6xl max-h-[90vh] bg-white rounded-[40px] shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Modal Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">{report.title}</h3>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">智能分析报告 · {report.time}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2.5 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-slate-900 transition-all border border-transparent hover:border-slate-200">
              <Printer className="w-5 h-5" />
            </button>
            <button className="p-2.5 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-slate-900 transition-all border border-transparent hover:border-slate-200">
              <Download className="w-5 h-5" />
            </button>
            <button className="p-2.5 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-slate-900 transition-all border border-transparent hover:border-slate-200">
              <Share2 className="w-5 h-5" />
            </button>
            <div className="w-px h-6 bg-slate-100 mx-1"></div>
            <button 
              onClick={onClose}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-8 md:p-12 space-y-12 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
          {/* Executive Summary */}
          <section className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
              <h4 className="text-2xl font-black text-slate-900 tracking-tight">执行摘要</h4>
            </div>
            <div className="prose prose-slate max-w-none">
              <p className="text-lg text-slate-600 leading-relaxed italic border-l-4 border-blue-100 pl-6 py-2">
                {report.fullContent.summary}
              </p>
            </div>
          </section>

          {/* Data Visualization Grid */}
          <section className="space-y-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-1.5 h-6 bg-emerald-500 rounded-full"></div>
              <h4 className="text-2xl font-black text-slate-900 tracking-tight">数据可视化分析</h4>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Chart 1: Revenue Trend */}
              <div className="bg-slate-50/50 rounded-[32px] p-8 border border-slate-100">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h5 className="font-bold text-slate-900">收入趋势分析 (2023)</h5>
                    <p className="text-xs text-slate-400">单位：亿元</p>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-600 text-[10px] font-bold">
                    <TrendingUp className="w-3 h-3" /> +12.5% YoY
                  </div>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={report.fullContent.charts.revenueTrend}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                      <RechartsTooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={30} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 2: Expenditure Structure */}
              <div className="bg-slate-50/50 rounded-[32px] p-8 border border-slate-100">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h5 className="font-bold text-slate-900">支出结构占比</h5>
                    <p className="text-xs text-slate-400">按功能分类</p>
                  </div>
                  <PieChartIcon className="w-5 h-5 text-indigo-500" />
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={report.fullContent.charts.expenditureStructure}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {report.fullContent.charts.expenditureStructure.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={['#3b82f6', '#10b981', '#f59e0b', '#ef4444'][index % 4]} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                      <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </section>

          {/* Detailed Analysis Sections */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {report.fullContent.sections.map((section: any, idx: number) => (
              <div key={idx} className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                    {idx === 0 ? <TrendingUp className="w-4 h-4" /> : idx === 1 ? <AlertCircle className="w-4 h-4" /> : <Lightbulb className="w-4 h-4" />}
                  </div>
                  <h5 className="font-bold text-slate-900">{section.title}</h5>
                </div>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {section.content}
                </p>
              </div>
            ))}
          </div>

          {/* Conclusion & Recommendations */}
          <section className="bg-blue-600 rounded-[40px] p-10 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="text-2xl font-black tracking-tight">结论与政策建议</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {report.fullContent.recommendations.map((rec: string, idx: number) => (
                  <div key={idx} className="flex gap-4">
                    <div className="text-2xl font-black text-white/30">0{idx + 1}</div>
                    <p className="text-blue-50 leading-relaxed font-medium">{rec}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Modal Footer */}
        <div className="px-8 py-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <p className="text-xs text-slate-400 font-medium">
            © 2024 湖北省财政智能分析平台 · 报告编号: {Math.random().toString(36).substr(2, 9).toUpperCase()}
          </p>
          <div className="flex items-center gap-4">
            <button className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors flex items-center gap-2">
              <ExternalLink className="w-4 h-4" /> 在新窗口打开
            </button>
            <button 
              onClick={onClose}
              className="bg-slate-900 text-white px-8 py-3 rounded-2xl text-sm font-bold hover:bg-blue-600 transition-all active:scale-95"
            >
              完成阅读
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('isLoggedIn') === 'true');
  const [chartTheme, setChartTheme] = useState<'light' | 'dark' | 'high-contrast'>('light');
  const [activeTab, setActiveTab] = useState('chat');
  const [analysisView, setAnalysisView] = useState<'portal' | 'department' | 'chat_session'>('portal');
  const [selectedDepartment, setSelectedDepartment] = useState<any>(null);
  const [selectedScenario, setSelectedScenario] = useState<any>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [editingChartConfig, setEditingChartConfig] = useState<any>(null);
  const [isAdHocQueryOpen, setIsAdHocQueryOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [messages, setMessages] = useState<Array<{
    type: 'user' | 'warning' | 'forecast' | 'attribution' | 'ai_text' | 'ai_chart' | 'ai_table' | 'ai_thinking' | 'ai_clarify' | 'report_summary' | 'sanbao_risk' | 'aggregation_analysis' | 'aggregation_spatial' | 'aggregation_temporal' | 'aggregation_org' | 'aggregation_category' | 'pension_history' | 'pension_forecast' | 'drilldown_spatial' | 'drilldown_temporal' | 'drilldown_category' | 'drilldown_org' | 'comparison_yoy' | 'comparison_mom' | 'comparison_spatial' | 'comparison_target' | 'comparison_structural' | 'calc_proportion' | 'calc_growth' | 'calc_execution' | 'calc_per_capita' | 'calc_difference' | 'calc_completion' | 'analysis_filter_sort' | 'trend_time_series' | 'trend_direction' | 'trend_inflection' | 'trend_prediction' | 'prediction_treasury' | 'prediction_revenue' | 'prediction_expenditure' | 'prediction_tax' | 'attribution_vat' | 'attribution_land' | 'attribution_transfer' | 'attribution_self_sufficiency', 
    text?: string, 
    time?: string, 
    suggestions?: string[], 
    thinkingProcess?: string[], 
    title?: string, 
    isIncomeStatement?: boolean,
    reportData?: any,
    initialStory?: number
  }>>([
    { type: 'user', text: '分析一下当前的财政运行预警情况。', time: '10:24 AM' },
    { type: 'warning' },
    { type: 'user', text: '请预测未来三个月的库款余额趋势及可能的缺口点。', time: '10:26 AM' },
    { type: 'forecast' },
    { type: 'user', text: '查看各主要支出功能科目的预算执行情况对比图。', time: '10:28 AM' },
    { type: 'ai_chart' },
    { type: 'user', text: '帮我拉一张各部门预算执行明细表，需要能下钻到具体项目。', time: '10:30 AM' },
    { type: 'ai_table' }
  ]);

  const handleSendMessage = (text: string) => {
    const now = new Date();
    const timeString = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')} ${now.getHours() >= 12 ? 'PM' : 'AM'}`;
    
    if (text === '帮我查一下收支报表') {
      setMessages([{ type: 'user', text, time: timeString }]);
      setTimeout(() => {
        setMessages(prev => [...prev, { type: 'ai_thinking', time: timeString, thinkingProcess: [] }]);
        
        const defaultThinking = [
          `解析用户意图：识别到关键词"收支报表"`,
          '匹配数据源：收支报表 (Oracle Cloud)',
          '提取默认维度：项目名称、区划名称、单位名称、年度',
          '提取默认度量：年末金额、年初金额',
          '调用数据分析引擎生成报表'
        ];

        let currentStep = 0;
        const thinkingInterval = setInterval(() => {
          if (currentStep < defaultThinking.length) {
            setMessages(prev => {
              const newMessages = [...prev];
              const lastMsg = newMessages[newMessages.length - 1];
              if (lastMsg.type === 'ai_thinking') {
                lastMsg.thinkingProcess = defaultThinking.slice(0, currentStep + 1);
              }
              return newMessages;
            });
            currentStep++;
          } else {
            clearInterval(thinkingInterval);
            setTimeout(() => {
              setMessages(prev => {
                const newMessages = [...prev];
                newMessages.pop(); // Remove ai_thinking message
                newMessages.push({ type: 'ai_table', thinkingProcess: defaultThinking, title: '为您生成了收支报表（支持多级下钻与数据穿透）：', isIncomeStatement: true });
                return newMessages;
              });
            }, 400);
          }
        }, 600);
      }, 300);
      return;
    }

    if (text === '数据聚合分析') {
      const msgs: any[] = [];
      
      // 1. Spatial
      msgs.push({ type: 'user', text: '湖北省去年一般公共预算收入总共多少', time: timeString });
      msgs.push({ 
        type: 'aggregation_spatial', 
        thinkingProcess: [
          '解析用户意图：识别到关键词"一般公共预算收入总共多少"',
          '匹配分析维度：空间聚合（区县 -> 市 -> 省）',
          '执行操作：分组（group by 市州）+ 聚合函数（sum）',
          '生成空间聚合分析报告'
        ] 
      });

      // 2. Temporal
      msgs.push({ type: 'user', text: '去年湖北省每个季度的支出情况', time: timeString });
      msgs.push({ 
        type: 'aggregation_temporal', 
        thinkingProcess: [
          '解析用户意图：识别到关键词"每个季度的支出情况"',
          '匹配分析维度：时间聚合（月 -> 季 -> 年）',
          '执行操作：分组（group by 季度）+ 聚合函数（sum）',
          '生成时间聚合分析报告'
        ] 
      });

      // 3. Organizational
      msgs.push({ type: 'user', text: '湖北省科技厅去年整体执行进度', time: timeString });
      msgs.push({ 
        type: 'aggregation_org', 
        thinkingProcess: [
          '解析用户意图：识别到关键词"科技厅整体执行进度"',
          '匹配分析维度：组织聚合（处室 -> 部门 -> 全口径）',
          '执行操作：分组（group by 处室）+ 聚合函数（avg/加权）',
          '生成组织聚合分析报告'
        ] 
      });

      // 4. Categorical
      msgs.push({ type: 'user', text: '按功能分类看湖北省去年的支出结构', time: timeString });
      msgs.push({ 
        type: 'aggregation_category', 
        thinkingProcess: [
          '解析用户意图：识别到关键词"按功能分类看支出结构"',
          '匹配分析维度：分类聚合（明细科目 -> 大类）',
          '执行操作：分组（group by 功能分类）+ 聚合函数（sum）',
          '生成分类聚合分析报告'
        ] 
      });

      setMessages(msgs);
      return;
    }

    if (text === '数据展开分析' || text === '全市收入里各区县分别是多少') {
      const msgs: any[] = [];
      
      // 1. Spatial
      msgs.push({ type: 'user', text: '全市收入里各区县分别是多少', time: timeString });
      msgs.push({ 
        type: 'drilldown_spatial', 
        thinkingProcess: [
          '解析意图：用户需要将"全市收入"展开到"区县"维度',
          '确定分析动作：下钻分析 (Drill-down)',
          '执行操作：按区县分组计算收入占比',
          '生成空间维度展开分析报告'
        ] 
      });

      // 2. Temporal
      msgs.push({ type: 'user', text: '第三季度每个月的情况', time: timeString });
      msgs.push({ 
        type: 'drilldown_temporal', 
        thinkingProcess: [
          '解析意图：用户需要将"第三季度"数据展开到"月度"',
          '确定分析动作：下钻分析 (Drill-down)',
          '执行操作：提取第三季度数据并按月度分组',
          '生成时间维度展开分析报告'
        ] 
      });

      // 3. Category
      msgs.push({ type: 'user', text: '教育支出具体花在哪些科目', time: timeString });
      msgs.push({ 
        type: 'drilldown_category', 
        thinkingProcess: [
          '解析意图：用户需要将"教育支出"大类展开到"明细科目"',
          '确定分析动作：下钻分析 (Drill-down)',
          '执行操作：筛选教育支出并按明细科目分组',
          '生成分类维度展开分析报告'
        ] 
      });

      // 4. Organization
      msgs.push({ type: 'user', text: '这个部门下面各处室的执行情况', time: timeString });
      msgs.push({ 
        type: 'drilldown_org', 
        thinkingProcess: [
          '解析意图：用户需要将"部门汇总"展开到"处室"',
          '确定分析动作：下钻分析 (Drill-down)',
          '执行操作：筛选特定部门并按处室分组计算执行率',
          '生成组织维度展开分析报告'
        ] 
      });

      setMessages(msgs);
      return;
    }

    if (text === '数据预测分析') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text: '数据预测分析', time: timeString });
      
      // 1. Treasury
      msgs.push({ 
        type: 'prediction_treasury', 
        thinkingProcess: [
          '解析意图：用户需要预测"下个月国库余额"',
          '确定分析动作：库款预测建模',
          '数据查询：获取历史库款、收入节奏、支出节奏数据',
          '数据处理：结合季节性波动因子进行预测',
          '生成可视化：使用折线图展示历史与预测值'
        ] 
      });

      // 2. Revenue
      msgs.push({ 
        type: 'prediction_revenue', 
        thinkingProcess: [
          '解析意图：用户需要预测"今年一般公共预算收入能否完成目标"',
          '确定分析动作：年度收入预测',
          '数据查询：获取已完成进度、历史年度节奏、经济先行指标',
          '数据处理：应用年度节奏模型计算完成概率',
          '生成可视化：使用饼图展示目标完成预测'
        ] 
      });

      // 3. Expenditure
      msgs.push({ 
        type: 'prediction_expenditure', 
        thinkingProcess: [
          '解析意图：用户需要预测"明年教育支出预计需要多少"',
          '确定分析动作：支出需求预测',
          '数据查询：获取历史教育支出、人口变化、物价因素数据',
          '数据处理：考虑政策性提标要求进行测算',
          '生成可视化：使用柱状图展示历年及预测支出'
        ] 
      });

      // 4. Tax
      msgs.push({ 
        type: 'prediction_tax', 
        thinkingProcess: [
          '解析意图：用户需要预测"下个季度税收收入走势"',
          '确定分析动作：短期收入预测',
          '数据查询：获取历史税收、税基变化、征管因素数据',
          '数据处理：结合上年基数进行短期趋势外推',
          '生成可视化：使用面积图展示季度走势预测'
        ] 
      });

      setMessages(msgs);
      return;
    }

    if (text === '下个月国库余额大概会是多少') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'prediction_treasury', 
        thinkingProcess: [
          '解析意图：用户需要预测"下个月国库余额"',
          '确定分析动作：库款预测建模',
          '数据查询：获取历史库款、收入节奏、支出节奏数据',
          '数据处理：结合季节性波动因子进行预测',
          '生成可视化：使用折线图展示历史与预测值'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '今年一般公共预算收入能完成目标吗') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'prediction_revenue', 
        thinkingProcess: [
          '解析意图：用户需要预测"今年一般公共预算收入能否完成目标"',
          '确定分析动作：年度收入预测',
          '数据查询：获取已完成进度、历史年度节奏、经济先行指标',
          '数据处理：应用年度节奏模型计算完成概率',
          '生成可视化：使用饼图展示目标完成预测'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '明年教育支出预计需要多少') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'prediction_expenditure', 
        thinkingProcess: [
          '解析意图：用户需要预测"明年教育支出预计需要多少"',
          '确定分析动作：支出需求预测',
          '数据查询：获取历史教育支出、人口变化、物价因素数据',
          '数据处理：考虑政策性提标要求进行测算',
          '生成可视化：使用柱状图展示历年及预测支出'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '下个季度税收收入走势') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'prediction_tax', 
        thinkingProcess: [
          '解析意图：用户需要预测"下个季度税收收入走势"',
          '确定分析动作：短期收入预测',
          '数据查询：获取历史税收、税基变化、征管因素数据',
          '数据处理：结合上年基数进行短期趋势外推',
          '生成可视化：使用面积图展示季度走势预测'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '归因分析') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text: '归因分析', time: timeString });
      
      // 1. VAT
      msgs.push({ 
        type: 'attribution_vat', 
        thinkingProcess: [
          '解析意图：用户需要分析"增值税下降"的原因',
          '确定分析动作：多维归因分析',
          '数据查询：获取增值税明细、留抵退税政策数据、制造业PMI',
          '数据处理：计算各项因素贡献度，分析结构性原因',
          '生成报告：按直接归因、结构归因、政策建议三层展示'
        ] 
      });

      // 2. Land
      msgs.push({ 
        type: 'attribution_land', 
        thinkingProcess: [
          '解析意图：用户需要分析"土地出让收入下降"的原因',
          '确定分析动作：深度归因分析',
          '数据查询：获取土地成交数据、房企融资环境、房地产政策',
          '数据处理：分析市场供需变化及长期趋势',
          '生成报告：按三层逻辑展示深度解析'
        ] 
      });

      // 3. Transfer
      msgs.push({ 
        type: 'attribution_transfer', 
        thinkingProcess: [
          '解析意图：用户需要分析"转移支付增长"的原因',
          '确定分析动作：政策性归因分析',
          '数据查询：获取中央转移支付政策、省以下财力分配方案',
          '数据处理：识别增量资金投向及分配逻辑',
          '生成报告：展示资金来源及分配建议'
        ] 
      });

      // 4. Self-Sufficiency
      msgs.push({ 
        type: 'attribution_self_sufficiency', 
        thinkingProcess: [
          '解析意图：用户需要分析"财政自给率下降"的原因',
          '确定分析动作：县域财政健康度归因',
          '数据查询：获取该区县产业数据、人口变动、刚性支出数据',
          '数据处理：识别核心风险点及结构性矛盾',
          '生成报告：提供针对性的对策建议'
        ] 
      });

      setMessages(msgs);
      return;
    }

    if (text === '今年增值税下降了8%，为什么？') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'attribution_vat', 
        thinkingProcess: [
          '解析意图：用户需要分析"增值税下降"的原因',
          '确定分析动作：多维归因分析',
          '数据查询：获取增值税明细、留抵退税政策数据、制造业PMI',
          '数据处理：计算各项因素贡献度，分析结构性原因',
          '生成报告：按直接归因、结构归因、政策建议三层展示'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '土地出让收入腰斩，怎么看？') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'attribution_land', 
        thinkingProcess: [
          '解析意图：用户需要分析"土地出让收入下降"的原因',
          '确定分析动作：深度归因分析',
          '数据查询：获取土地成交数据、房企融资环境、房地产政策',
          '数据处理：分析市场供需变化及长期趋势',
          '生成报告：按三层逻辑展示深度解析'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '转移支付比去年增加了200亿') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'attribution_transfer', 
        thinkingProcess: [
          '解析意图：用户需要分析"转移支付增长"的原因',
          '确定分析动作：政策性归因分析',
          '数据查询：获取中央转移支付政策、省以下财力分配方案',
          '数据处理：识别增量资金投向及分配逻辑',
          '生成报告：展示资金来源及分配建议'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '这个区县的财政自给率持续下降') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'attribution_self_sufficiency', 
        thinkingProcess: [
          '解析意图：用户需要分析"财政自给率下降"的原因',
          '确定分析动作：县域财政健康度归因',
          '数据查询：获取该区县产业数据、人口变动、刚性支出数据',
          '数据处理：识别核心风险点及结构性矛盾',
          '生成报告：提供针对性的对策建议'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '数据对比分析' || text === '今年收入跟去年比怎么样' || text === '这个月比上个月变化多少' || text === '福州和厦门的支出对比' || text === '实际支出和预算比差多少' || text === '今年的支出结构跟去年比有什么变化') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text: '数据对比分析', time: timeString });
      
      // 1. YoY
      msgs.push({ 
        type: 'comparison_yoy', 
        thinkingProcess: [
          '解析意图：用户需要对比"今年收入"与"去年收入"',
          '确定分析动作：时间对比 (同比)',
          '数据查询：获取今年与去年同期各项收入数据',
          '数据处理：计算同比增幅',
          '生成可视化：使用柱状图展示对比，表格展示详细数据'
        ] 
      });

      // 2. MoM
      msgs.push({ 
        type: 'comparison_mom', 
        thinkingProcess: [
          '解析意图：用户需要对比"本月支出"与"上月支出"',
          '确定分析动作：时间对比 (环比)',
          '数据查询：获取本月与上月各项支出数据',
          '数据处理：计算环比增幅',
          '生成可视化：使用组合图展示对比，表格展示详细数据'
        ] 
      });

      // 3. Spatial
      msgs.push({ 
        type: 'comparison_spatial', 
        thinkingProcess: [
          '解析意图：用户需要对比"福州市"与"厦门市"的支出',
          '确定分析动作：空间对比',
          '数据查询：获取两市重点领域支出数据',
          '数据处理：计算差值与投入比',
          '生成可视化：使用水平条形图展示对比，表格展示详细数据'
        ] 
      });

      // 4. Target
      msgs.push({ 
        type: 'comparison_target', 
        thinkingProcess: [
          '解析意图：用户需要对比"实际支出"与"年度预算"',
          '确定分析动作：目标对比',
          '数据查询：获取重点项目实际支出与预算数据',
          '数据处理：计算预算偏差与执行进度',
          '生成可视化：使用组合图展示进度，表格展示详细数据'
        ] 
      });

      // 5. Structural
      msgs.push({ 
        type: 'comparison_structural', 
        thinkingProcess: [
          '解析意图：用户需要对比"今年支出结构"与"去年支出结构"',
          '确定分析动作：结构对比',
          '数据查询：获取今年与去年支出占比数据',
          '数据处理：计算占比变动',
          '生成可视化：使用分组柱状图展示结构变化，表格展示详细数据'
        ] 
      });

      setMessages(msgs);
      return;
    }

    if (text === '衍生指标计算') {
      const msgs: any[] = [];
      
      msgs.push({ type: 'user', text: '各区县收入占全市的比重', time: timeString });
      msgs.push({ 
        type: 'calc_proportion', 
        thinkingProcess: [
          '解析意图：用户需要计算"占比"这一派生指标',
          '确定分析动作：计算派生指标 (部分值 / 整体值)',
          '数据查询：获取各区县收入数据及全市总收入',
          '数据处理：计算各区县收入占比',
          '生成可视化：使用饼图展示占比分布，表格展示详细数据'
        ] 
      });

      msgs.push({ type: 'user', text: '收入增长了多少', time: timeString });
      msgs.push({ 
        type: 'calc_growth', 
        thinkingProcess: [
          '解析意图：用户需要计算"增长率"这一派生指标',
          '确定分析动作：计算派生指标 ((当期 - 基期) / 基期)',
          '数据查询：获取各月当期及基期收入数据',
          '数据处理：计算各月收入增长率',
          '生成可视化：使用组合图展示收入对比及增长率趋势，表格展示详细数据'
        ] 
      });

      msgs.push({ type: 'user', text: '各部门预算执行率是多少', time: timeString });
      msgs.push({ 
        type: 'calc_execution', 
        thinkingProcess: [
          '解析意图：用户需要计算"预算执行率"这一派生指标',
          '确定分析动作：计算派生指标 (实际支出 / 预算金额)',
          '数据查询：获取各部门预算金额与实际支出数据',
          '数据处理：计算执行率',
          '生成可视化：使用组合图展示预算、支出及执行率，表格展示详细数据'
        ] 
      });

      msgs.push({ type: 'user', text: '人均财政收入多少', time: timeString });
      msgs.push({ 
        type: 'calc_per_capita', 
        thinkingProcess: [
          '解析意图：用户需要计算"人均值"这一派生指标',
          '确定分析动作：计算派生指标 (总量 / 人口数)',
          '数据查询：获取各地市总收入及常住人口数据',
          '数据处理：计算人均收入',
          '生成可视化：使用条形图展示人均收入对比，表格展示详细数据'
        ] 
      });

      msgs.push({ type: 'user', text: '收支差额是多少', time: timeString });
      msgs.push({ 
        type: 'calc_difference', 
        thinkingProcess: [
          '解析意图：用户需要计算"差额"这一派生指标',
          '确定分析动作：计算派生指标 (收入 - 支出)',
          '数据查询：获取历年收入与支出数据',
          '数据处理：计算收支差额',
          '生成可视化：使用组合图展示收支规模及差额趋势，表格展示详细数据'
        ] 
      });

      msgs.push({ type: 'user', text: '收入完成进度', time: timeString });
      msgs.push({ 
        type: 'calc_completion', 
        thinkingProcess: [
          '解析意图：用户需要计算"完成度"这一派生指标',
          '确定分析动作：计算派生指标 (已完成 / 年度目标)',
          '数据查询：获取各项收入年度目标及已完成数据',
          '数据处理：计算完成度',
          '生成可视化：使用条形图展示目标与完成情况对比，表格展示详细数据'
        ] 
      });

      setMessages(msgs);
      return;
    }

    if (text === '各区县收入占全市的比重') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'calc_proportion', 
        thinkingProcess: [
          '解析意图：用户需要计算"占比"这一派生指标',
          '确定分析动作：计算派生指标 (部分值 / 整体值)',
          '数据查询：获取各区县收入数据及全市总收入',
          '数据处理：计算各区县收入占比',
          '生成可视化：使用饼图展示占比分布，表格展示详细数据'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '收入增长了多少') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'calc_growth', 
        thinkingProcess: [
          '解析意图：用户需要计算"增长率"这一派生指标',
          '确定分析动作：计算派生指标 ((当期 - 基期) / 基期)',
          '数据查询：获取各月当期及基期收入数据',
          '数据处理：计算各月收入增长率',
          '生成可视化：使用组合图展示收入对比及增长率趋势，表格展示详细数据'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '各部门预算执行率是多少') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'calc_execution', 
        thinkingProcess: [
          '解析意图：用户需要计算"预算执行率"这一派生指标',
          '确定分析动作：计算派生指标 (实际支出 / 预算金额)',
          '数据查询：获取各部门预算金额与实际支出数据',
          '数据处理：计算执行率',
          '生成可视化：使用组合图展示预算、支出及执行率，表格展示详细数据'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '人均财政收入多少') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'calc_per_capita', 
        thinkingProcess: [
          '解析意图：用户需要计算"人均值"这一派生指标',
          '确定分析动作：计算派生指标 (总量 / 人口数)',
          '数据查询：获取各地市总收入及常住人口数据',
          '数据处理：计算人均收入',
          '生成可视化：使用条形图展示人均收入对比，表格展示详细数据'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '收支差额是多少') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'calc_difference', 
        thinkingProcess: [
          '解析意图：用户需要计算"差额"这一派生指标',
          '确定分析动作：计算派生指标 (收入 - 支出)',
          '数据查询：获取历年收入与支出数据',
          '数据处理：计算收支差额',
          '生成可视化：使用组合图展示收支规模及差额趋势，表格展示详细数据'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '收入完成进度') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'calc_completion', 
        thinkingProcess: [
          '解析意图：用户需要计算"完成度"这一派生指标',
          '确定分析动作：计算派生指标 (已完成 / 年度目标)',
          '数据查询：获取各项收入年度目标及已完成数据',
          '数据处理：计算完成度',
          '生成可视化：使用条形图展示目标与完成情况对比，表格展示详细数据'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '收入最高的前5个区县') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'analysis_filter_sort', 
        thinkingProcess: [
          '解析意图：用户需要找出"收入最高"的"前5个"区县',
          '确定分析动作：Top N 排序与截断',
          '数据查询：获取各区县收入数据',
          '数据处理：按收入降序排列，截取前 5 名',
          '生成可视化：使用条形图展示排名，表格展示详细数据'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '数据趋势分析') {
      const msgs: any[] = [];
      
      msgs.push({ type: 'user', text: '近12个月的收入走势', time: timeString });
      msgs.push({ 
        type: 'trend_time_series', 
        thinkingProcess: [
          '解析意图：用户需要观察"近12个月"的"收入走势"',
          '确定分析动作：时间序列展示与趋势分析',
          '数据查询：获取过去 12 个月的收入数据',
          '数据处理：计算环比增长',
          '生成可视化：使用面积图展示走势，表格展示详细数据'
        ] 
      });

      msgs.push({ type: 'user', text: '支出增速是在加快还是放缓', time: timeString });
      msgs.push({ 
        type: 'trend_direction', 
        thinkingProcess: [
          '解析意图：用户需要判断"支出增速"的"方向"',
          '确定分析动作：趋势方向判断',
          '数据查询：获取近期支出增速数据',
          '数据处理：计算增速的导数（加速度）',
          '生成可视化：使用折线图展示增速变化，表格展示详细数据'
        ] 
      });

      msgs.push({ type: 'user', text: '哪个月开始出现下降', time: timeString });
      msgs.push({ 
        type: 'trend_inflection', 
        thinkingProcess: [
          '解析意图：用户需要识别"下降"的"拐点"',
          '确定分析动作：拐点识别',
          '数据查询：获取历史专项收入数据',
          '数据处理：识别局部极大值点',
          '生成可视化：使用柱状图展示收入变化，突出显示拐点'
        ] 
      });

      msgs.push({ type: 'user', text: '按这个趋势年底能完成多少', time: timeString });
      msgs.push({ 
        type: 'trend_prediction', 
        thinkingProcess: [
          '解析意图：用户需要"预测"年底的"完成量"',
          '确定分析动作：趋势外推预测',
          '数据查询：获取历史及当前实际收入数据',
          '数据处理：应用 ARIMA 模型进行时间序列预测',
          '生成可视化：使用折线图展示实际与预测数据对比'
        ] 
      });

      setMessages(msgs);
      return;
    }

    if (text === '近12个月的收入走势') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'trend_time_series', 
        thinkingProcess: [
          '解析意图：用户需要观察"近12个月"的"收入走势"',
          '确定分析动作：时间序列展示与趋势分析',
          '数据查询：获取过去 12 个月的收入数据',
          '数据处理：计算环比增长',
          '生成可视化：使用面积图展示走势，表格展示详细数据'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '支出增速是在加快还是放缓') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'trend_direction', 
        thinkingProcess: [
          '解析意图：用户需要判断"支出增速"的"方向"',
          '确定分析动作：趋势方向判断',
          '数据查询：获取近期支出增速数据',
          '数据处理：计算增速的导数（加速度）',
          '生成可视化：使用折线图展示增速变化，表格展示详细数据'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '哪个月开始出现下降') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'trend_inflection', 
        thinkingProcess: [
          '解析意图：用户需要识别"下降"的"拐点"',
          '确定分析动作：拐点识别',
          '数据查询：获取历史专项收入数据',
          '数据处理：识别局部极大值点',
          '生成可视化：使用柱状图展示收入变化，突出显示拐点'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '按这个趋势年底能完成多少') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text, time: timeString });
      msgs.push({ 
        type: 'trend_prediction', 
        thinkingProcess: [
          '解析意图：用户需要"预测"年底的"完成量"',
          '确定分析动作：趋势外推预测',
          '数据查询：获取历史及当前实际收入数据',
          '数据处理：应用 ARIMA 模型进行时间序列预测',
          '生成可视化：使用折线图展示实际与预测数据对比'
        ] 
      });
      setMessages(msgs);
      return;
    }

    if (text === '查询 2021-2025 年襄阳市和宜昌市职工养老保险收支数据' || text === '养老保险收支预测') {
      const msgs: any[] = [];
      msgs.push({ type: 'user', text: '查询 2021-2025 年襄阳市和宜昌市职工养老保险收支数据', time: timeString });
      msgs.push({ 
        type: 'pension_history', 
        thinkingProcess: [
          '解析用户意图：提取实体"襄阳市"、"宜昌市"，指标"职工养老保险收支"，时间范围"2021-2025年"',
          '生成数据库查询：SELECT year, city, income, expenditure FROM pension_data WHERE city IN ("襄阳市", "宜昌市") AND year BETWEEN 2021 AND 2025',
          '获取数据并进行结构化处理',
          '生成多维对比折线图及数据表格'
        ] 
      });
      msgs.push({ type: 'user', text: '追问：基于 2021-2025 年数据预测 26 年情况，对比分析可能面临的风险', time: timeString });
      msgs.push({ 
        type: 'pension_forecast', 
        thinkingProcess: [
          '解析追问意图：基于历史数据进行时间序列预测（目标年份：2026年），并进行风险对比分析',
          '调用预测模型：使用 ARIMA 模型对襄阳市和宜昌市的收支数据分别进行拟合与预测',
          '计算风险指标：计算收支差额（当期结余）、支出增长率 vs 收入增长率',
          '生成预测图表及风险研判报告'
        ] 
      });
      setMessages(msgs);
      return;
    }

    setMessages(prev => [...prev, { type: 'user', text, time: timeString }]);
    
    // Start thinking process
    setTimeout(() => {
      setMessages(prev => [...prev, { type: 'ai_thinking', time: timeString, thinkingProcess: [] }]);
      
      let defaultThinking = [
        `解析用户意图：识别到关键词"${text}"`,
        '检索相关财政数据模型和历史报表',
        '调用数据分析引擎进行多维计算',
        '生成自然语言分析结论及建议'
      ];

      let isClarify = false;
      let isAttribution = false;
      let isSanBaoRisk = false;
      
      if (text.includes('三保') && (text.includes('风险') || text.includes('研判') || text.includes('预警'))) {
        isSanBaoRisk = true;
        defaultThinking = [
          `解析用户意图：识别到关键词"三保风险分析研判"`,
          '检索湖北省各区县库款余额实时数据',
          '提取各地区月均"三保"支出需求指标',
          '计算库款保障倍数并匹配红黄绿预警模型',
          '针对风险地区生成差异化处置建议'
        ];
      } else if (text.includes('支出') && (text.includes('增高') || text.includes('降低') || text.includes('原因') || text.includes('归因'))) {
        isAttribution = true;
        defaultThinking = [
          `解析用户意图：识别到关键词"支出归因分析"`,
          '检索人员经费、公用经费等科目执行数据',
          '对比去年同期及上季度变动情况',
          '计算各项因素对支出变动的贡献度',
          '生成深度归因分析报告'
        ];
      } else if (text.includes('支出') && !text.includes('按') && !text.includes('明细') && !text.includes('分析本年')) {
        isClarify = true;
        defaultThinking = [
          `解析用户意图：识别到关键词"${text}"`,
          '评估查询意图：查询范围过大，缺乏具体维度',
          '生成反问策略：引导用户补充时间范围和分析维度'
        ];
      }

      let currentStep = 0;
      const thinkingInterval = setInterval(() => {
        if (currentStep < defaultThinking.length) {
          setMessages(prev => {
            const newMessages = [...prev];
            const lastMsg = newMessages[newMessages.length - 1];
            if (lastMsg.type === 'ai_thinking') {
              lastMsg.thinkingProcess = defaultThinking.slice(0, currentStep + 1);
            }
            return newMessages;
          });
          currentStep++;
        } else {
          clearInterval(thinkingInterval);
          // Finish thinking and show final result
          setTimeout(() => {
            setMessages(prev => {
              const newMessages = [...prev];
              newMessages.pop(); // Remove ai_thinking message
              
              if (text.includes('生成报告') || text.includes('分析报告')) {
                const reportTitle = text.includes('湖北省') ? '2023年湖北省一般公共预算收入分析报告' : '年度财政收支运行深度分析报告';
                const reportData = {
                  title: reportTitle,
                  time: timeString,
                  summary: '2023年湖北省一般公共预算收入呈现稳健增长态势，总量跨越新台阶，收入结构持续优化。税收收入占比稳步提升，体现了全省经济发展的韧性与活力。',
                  insights: [
                    '全省一般公共预算收入同比增长12.5%，高于全国平均水平。',
                    '高新技术产业税收贡献率显著提升，成为拉动收入增长的新引擎。',
                    '非税收入占比下降2.4个百分点，收入质量进一步夯实。',
                    '重点民生领域支出保障有力，执行进度达到98.2%。'
                  ],
                  fullContent: {
                    summary: '本报告基于2023年度全省财政收支实时监测数据，结合宏观经济指标，对全省一般公共预算收入的规模、结构、质量及区域分布进行了深度剖析。总体来看，全省财政运行稳中向好，为“十四五”规划中期目标的实现提供了坚实的财力保障。',
                    charts: {
                      revenueTrend: [
                        { name: 'Q1', value: 1250 },
                        { name: 'Q2', value: 1480 },
                        { name: 'Q3', value: 1320 },
                        { name: 'Q4', value: 1650 }
                      ],
                      expenditureStructure: [
                        { name: '教育支出', value: 450 },
                        { name: '社会保障', value: 380 },
                        { name: '医疗卫生', value: 320 },
                        { name: '科学技术', value: 280 }
                      ]
                    },
                    sections: [
                      { title: '收入总量与增速', content: '2023年全省一般公共预算收入实现历史性突破，总量达到XX亿元。增速在全国中部地区名列前茅，主要得益于制造业复苏和现代服务业的快速增长。' },
                      { title: '风险点识别', content: '部分县区对土地出让收入依赖度依然较高，需警惕房地产市场波动对基层财力的影响。同时，刚性支出压力持续存在，需进一步强化预算约束。' },
                      { title: '区域协同发展', content: '“一主引领、两翼驱动”格局更加清晰。武汉都市圈财政收入贡献率达到60%以上，宜荆荆、襄阳都市圈增长势头强劲，区域财力分配更趋平衡。' }
                    ],
                    recommendations: [
                      '持续培育优质税源，加大对专精特新企业的扶持力度，夯实财政增收基础。',
                      '深化零基预算改革，打破支出僵化格局，腾挪更多资金用于重大战略任务。',
                      '加强库款运行监测，建立健全覆盖全省的财政运行风险预警体系。',
                      '推进财政数字化转型，利用AI和大数据提升财政治理效能和决策科学化水平。'
                    ]
                  }
                };
                newMessages.push({ 
                  type: 'report_summary', 
                  time: timeString, 
                  title: reportData.title,
                  text: reportData.summary,
                  reportData: reportData,
                  thinkingProcess: defaultThinking
                });
              } else if (text.includes('2025') && text.includes('非税收入') && text.includes('湖北省')) {
                newMessages.push({ 
                  type: 'ai_chart', 
                  thinkingProcess: defaultThinking,
                  title: '2025年湖北省非税收入月度变动趋势分析：',
                  description: '湖北省2025年1-12月非税收入变动趋势分析：全省非税收入在2025年整体运行平稳，呈现出明显的季节性波动特征。上半年受年中结算影响在6月出现小高峰，下半年则在年底清缴入库的带动下于12月达到全年最高点。以下是为您生成的详细月度变动趋势图表，您可以点击下方功能进行深度解读或多维分析。',
                  customData: [
                    { name: '1月', value: 310, unit: '亿元' },
                    { name: '2月', value: 285, unit: '亿元' },
                    { name: '3月', value: 340, unit: '亿元' },
                    { name: '4月', value: 325, unit: '亿元' },
                    { name: '5月', value: 360, unit: '亿元' },
                    { name: '6月', value: 415, unit: '亿元' },
                    { name: '7月', value: 330, unit: '亿元' },
                    { name: '8月', value: 315, unit: '亿元' },
                    { name: '9月', value: 355, unit: '亿元' },
                    { name: '10月', value: 340, unit: '亿元' },
                    { name: '11月', value: 375, unit: '亿元' },
                    { name: '12月', value: 450, unit: '亿元' }
                  ],
                  customTitle: '2025年湖北省非税收入月度变动趋势',
                  customInterpretation: {
                    trendLabel: "趋势变动分析",
                    trend: "2025年全省非税收入呈现明显的“双峰”特征，分别在6月年中结算和12月年底清缴达到高位。整体趋势平稳，季节性波动符合往年规律。",
                    scaleLabel: "规模总量分析",
                    structure: "全年非税收入总量预计达到4200亿元左右，规模较2024年稳步提升。其中，二季度和四季度是收入贡献的主要时段，占比超过全年的55%。",
                    adviceLabel: "分析总结建议",
                    advice: "总体来看，2025年非税收入规模与经济增长基本匹配。建议后续加强对重点非税项目的月度监测，确保收入入库的均衡性，防范年底突击入库风险。"
                  },
                  suggestions: [
                    "分析2025年非税收入增长的主要驱动因素",
                    "对比2024年同期的非税收入执行情况",
                    "查看2025年各地市非税收入贡献排名"
                  ]
                });
              } else if (text.includes('非税收入') && text.includes('湖北')) {
                newMessages.push({ 
                  type: 'ai_chart', 
                  thinkingProcess: defaultThinking,
                  title: '为您生成了过去12个月湖北省非税收入增长趋势分析：',
                  description: '根据最新监测数据，湖北省过去12个月非税收入呈现稳健上升态势，整体波动不大，运行相对稳定。期间月均收入保持在346亿元左右，其中最低点出现在2023年2月（310亿元），最高点出现在2024年1月（415亿元），上下波动幅度控制在合理区间。以下是为您整理的月度增长趋势对比及深度解读。',
                  customData: [
                    { name: '2023-02', value: 310, rate: 2.1, unit: '亿元' },
                    { name: '2023-03', value: 325, rate: 4.8, unit: '亿元' },
                    { name: '2023-04', value: 318, rate: -2.1, unit: '亿元' },
                    { name: '2023-05', value: 330, rate: 3.7, unit: '亿元' },
                    { name: '2023-06', value: 365, rate: 10.6, unit: '亿元' },
                    { name: '2023-07', value: 340, rate: -6.8, unit: '亿元' },
                    { name: '2023-08', value: 335, rate: -1.4, unit: '亿元' },
                    { name: '2023-09', value: 350, rate: 4.4, unit: '亿元' },
                    { name: '2023-10', value: 338, rate: -3.4, unit: '亿元' },
                    { name: '2023-11', value: 345, rate: 2.0, unit: '亿元' },
                    { name: '2023-12', value: 382, rate: 10.7, unit: '亿元' },
                    { name: '2024-01', value: 415, rate: 8.6, unit: '亿元' }
                  ],
                  customTitle: '湖北省非税收入月度增长趋势 (过去12个月)',
                  customInterpretation: {
                    trend: "过去12个月湖北省非税收入整体呈现波动上升趋势。其中，6月份和12月份出现明显的局部高峰，主要受年中和年底集中清缴入库因素带动。特别是进入2024年1月，收入规模突破415亿元，创下近一年新高，反映了开年非税收入征管的良好势头。",
                    structure: "增长动力主要来自国有资源（资产）有偿使用收入的集中入库，以及部分行政事业性收费的季节性增长。同比数据的显著提升显示了非税收入对地方财力的有力支撑。",
                    advice: "建议继续关注收入质量，在保持规模增长的同时，优化非税收入结构。同时，针对1月份的开门红态势，应加强后续月份的收入均衡性研判，确保全年财力平稳运行。"
                  }
                });
              } else if (isClarify) {
                newMessages.push({ type: 'ai_clarify', time: timeString, thinkingProcess: defaultThinking });
              } else if (isAttribution) {
                newMessages.push({ type: 'attribution', thinkingProcess: defaultThinking });
              } else if (isSanBaoRisk) {
                newMessages.push({ type: 'sanbao_risk', thinkingProcess: defaultThinking });
              } else if (text.includes('图表') || text.includes('执行率') || text.includes('多维') || text.includes('分析')) {
                newMessages.push({ type: 'ai_chart', thinkingProcess: defaultThinking });
              } else if (text.includes('表格') || text.includes('明细') || text.includes('下钻') || text.includes('穿透')) {
                newMessages.push({ type: 'ai_table', thinkingProcess: defaultThinking });
              } else {
                newMessages.push({ 
                  type: 'ai_text',
                  text: `关于"${text}"的分析正在处理中。作为一个演示界面，目前只能展示预设的分析报告。`,
                  time: timeString,
                  thinkingProcess: defaultThinking
                });
              }
              return newMessages;
            });
          }, 400); // Small delay before showing final result
        }
      }, 600); // 600ms per thinking step
    }, 300); // Initial delay before thinking starts
  };

  useEffect(() => {
    if (scrollRef.current) {
      if (activeTab === 'chat' && analysisView === 'chat_session') {
        const isNearBottom = scrollRef.current.scrollHeight - scrollRef.current.scrollTop - scrollRef.current.clientHeight < 150;
        if (isNearBottom || messages[messages.length - 1]?.type === 'user') {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
      } else if (activeTab === 'chat' && (analysisView === 'portal' || analysisView === 'department')) {
        scrollRef.current.scrollTop = 0;
      }
    }
  }, [messages, activeTab, analysisView]);

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    setIsLoggedIn(false);
  };

  if (isAdHocQueryOpen) {
    return <AdHocQuery onBack={() => setIsAdHocQueryOpen(false)} />;
  }

  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="flex h-screen bg-surface text-on-surface overflow-hidden font-sans">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        historyQueries={Array.from<string>(new Set(messages.filter(m => m.type === 'user' && m.text).map(m => m.text as string))).reverse()}
        onSendMessage={handleSendMessage}
        setAnalysisView={setAnalysisView}
        analysisView={analysisView}
      />
      <div className="flex-1 flex flex-col relative overflow-hidden w-full">
        <Header setIsMobileOpen={setIsMobileOpen} onLogout={handleLogout} />
        
        {/* Breadcrumbs */}
        {activeTab === 'chat' && (
          <div className="w-full px-4 md:px-6 lg:px-10 h-11 flex items-center gap-2 text-xs text-slate-500 bg-slate-50/50 sticky top-0 z-30 border-b border-slate-200/50">
            <button 
              onClick={() => { setAnalysisView('portal'); setSelectedDepartment(null); setSelectedScenario(null); }} 
              className="hover:text-blue-600 transition-colors flex items-center gap-1"
            >
              <Home className="w-4 h-4" /> 首页
            </button>
            
            {analysisView !== 'portal' && (
              <>
                <ChevronRight className="w-4 h-4 text-slate-400" />
                {selectedDepartment ? (
                  <button 
                    onClick={() => { setAnalysisView('department'); setSelectedScenario(null); }} 
                    className={`hover:text-blue-600 transition-colors ${analysisView === 'department' ? 'text-slate-900 font-medium' : ''}`}
                  >
                    {selectedDepartment.name}
                  </button>
                ) : (
                  <span className="text-slate-900 font-medium">智能分析</span>
                )}
              </>
            )}
            
            {analysisView === 'chat_session' && selectedDepartment && (
              <>
                <ChevronRight className="w-4 h-4 text-slate-400" />
                <span className="text-slate-900 font-medium">
                  {selectedScenario ? selectedScenario.name : '智能分析'}
                </span>
              </>
            )}
          </div>
        )}

        <main ref={scrollRef} className={`flex-1 overflow-y-auto scroll-smooth ${activeTab === 'chat' && analysisView === 'chat_session' && !editingChartConfig ? 'pb-40' : 'pb-6'} ${activeTab === 'chat' && analysisView !== 'chat_session' ? 'bg-slate-50/30' : 'pt-6 px-4 md:px-6 lg:px-10'}`}>
          <div className={`${activeTab === 'chat' && analysisView !== 'chat_session' ? 'w-full h-full' : 'max-w-5xl mx-auto space-y-8 md:space-y-12 min-h-full'}`}>
            {activeTab === 'chat' && analysisView === 'portal' && (
              <SuperPortal 
                onSelectDepartment={(dept: any) => {
                  setSelectedDepartment(dept);
                  setAnalysisView('department');
                }}
                onDirectChat={(text: string) => {
                  setAnalysisView('chat_session');
                  handleSendMessage(text);
                }}
              />
            )}

            {activeTab === 'chat' && analysisView === 'department' && (
              <DepartmentPortal 
                department={selectedDepartment}
                onBack={() => setAnalysisView('portal')}
                onSelectScenario={(scenario: any) => {
                  setSelectedScenario(scenario);
                  setAnalysisView('chat_session');
                }}
                onDirectChat={(text: string) => {
                  setAnalysisView('chat_session');
                  handleSendMessage(text);
                }}
              />
            )}

            {activeTab === 'chat' && analysisView === 'chat_session' && !editingChartConfig && (
              <>
                {messages.map((msg, idx) => {
                  if (msg.type === 'user') {
                    return <UserMessage key={idx} text={msg.text!} time={msg.time!} />;
                  } else if (msg.type === 'ai_text') {
                    return <AITextMessage key={idx} text={msg.text!} time={msg.time!} onSendMessage={handleSendMessage} suggestions={msg.suggestions} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'warning') {
                    return <WarningAnalysisMessage key={idx} onSendMessage={handleSendMessage} suggestions={msg.suggestions} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'forecast') {
                    return <ForecastAnalysisMessage key={idx} onSendMessage={handleSendMessage} suggestions={msg.suggestions} thinkingProcess={msg.thinkingProcess} chartTheme={chartTheme} />;
                  } else if (msg.type === 'attribution') {
                    return <AttributionAnalysisMessage key={idx} onSendMessage={handleSendMessage} suggestions={msg.suggestions} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'attribution_vat') {
                    return <AttributionVATMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'attribution_land') {
                    return <AttributionLandMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'attribution_transfer') {
                    return <AttributionTransferMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'attribution_self_sufficiency') {
                    return <AttributionSelfSufficiencyMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'sanbao_risk') {
                    return <SanBaoRiskAnalysisMessage key={idx} onSendMessage={handleSendMessage} suggestions={msg.suggestions} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'aggregation_spatial') {
                    return <AggregationSpatialMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'aggregation_temporal') {
                    return <AggregationTemporalMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'aggregation_org') {
                    return <AggregationOrgMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'aggregation_category') {
                    return <AggregationCategoryMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'pension_history') {
                    return <PensionHistoryMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'pension_forecast') {
                    return <PensionForecastMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'drilldown_spatial') {
                    return <DrilldownSpatialMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'drilldown_temporal') {
                    return <DrilldownTemporalMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'drilldown_category') {
                    return <DrilldownCategoryMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'drilldown_org') {
                    return <DrilldownOrgMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'comparison_yoy') {
                    return <ComparisonYoYMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'comparison_mom') {
                    return <ComparisonMoMMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'comparison_spatial') {
                    return <ComparisonSpatialMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'comparison_target') {
                    return <ComparisonTargetMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'comparison_structural') {
                    return <ComparisonStructuralMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'calc_proportion') {
                    return <CalcProportionMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'calc_growth') {
                    return <CalcGrowthMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'calc_execution') {
                    return <CalcExecutionMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'calc_per_capita') {
                    return <CalcPerCapitaMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'calc_difference') {
                    return <CalcDifferenceMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'calc_completion') {
                    return <CalcCompletionMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'analysis_filter_sort') {
                    return <AnalysisFilterSortMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'trend_time_series') {
                    return <TrendTimeSeriesMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'trend_direction') {
                    return <TrendDirectionMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'trend_inflection') {
                    return <TrendInflectionMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'trend_prediction') {
                    return <TrendPredictionMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'prediction_treasury') {
                    return <PredictionTreasuryMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'prediction_revenue') {
                    return <PredictionRevenueMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'prediction_expenditure') {
                    return <PredictionExpenditureMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'prediction_tax') {
                    return <PredictionTaxMessage key={idx} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'ai_chart') {
                    return <ChartAnalysisMessage key={idx} onEdit={() => setIsAdHocQueryOpen(true)} onSendMessage={handleSendMessage} suggestions={msg.suggestions} thinkingProcess={msg.thinkingProcess} title={msg.title} chartTheme={chartTheme} customData={msg.customData} customTitle={msg.customTitle} customInterpretation={msg.customInterpretation} description={msg.description} />;
                  } else if (msg.type === 'ai_table') {
                    return <TableAnalysisMessage key={idx} onEdit={() => setIsAdHocQueryOpen(true)} onSendMessage={handleSendMessage} suggestions={msg.suggestions} thinkingProcess={msg.thinkingProcess} title={msg.title} isIncomeStatement={msg.isIncomeStatement} />;
                  } else if (msg.type === 'ai_thinking') {
                    return <AIThinkingMessage key={idx} time={msg.time!} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'ai_clarify') {
                    return <ClarifyMessage key={idx} time={msg.time!} onSendMessage={handleSendMessage} thinkingProcess={msg.thinkingProcess} />;
                  } else if (msg.type === 'report_summary') {
                    return (
                      <ReportSummaryMessage 
                        key={idx} 
                        time={msg.time!} 
                        title={msg.title!} 
                        summary={msg.text!} 
                        insights={msg.reportData.insights} 
                        thinkingProcess={msg.thinkingProcess}
                        onViewDetails={() => {
                          setSelectedReport(msg.reportData);
                          setIsReportModalOpen(true);
                        }}
                      />
                    );
                  }
                  return null;
                })}
              </>
            )}
            
            <AnimatePresence>
              {isReportModalOpen && (
                <FullReportModal 
                  isOpen={isReportModalOpen} 
                  onClose={() => setIsReportModalOpen(false)} 
                  report={selectedReport} 
                />
              )}
            </AnimatePresence>
            
            {activeTab === 'chat' && analysisView === 'chat_session' && editingChartConfig && (
              <div className="h-[calc(100vh-140px)]">
                <ChatBI 
                  initialConfig={editingChartConfig} 
                  onBack={() => setEditingChartConfig(null)}
                  chartTheme={chartTheme}
                  setChartTheme={setChartTheme}
                />
              </div>
            )}

            {activeTab === 'templates' && <AnalysisTemplates />}
            {activeTab === 'data' && <DataSourceManagement />}
            {activeTab === 'favorites' && <MyFavorites />}
          </div>
        </main>
        
        {activeTab === 'chat' && analysisView === 'chat_session' && !editingChartConfig && (
          <ChatInput 
            key={selectedScenario?.id || 'default'}
            onSendMessage={handleSendMessage} 
            selectedSkill={selectedScenario ? selectedScenario.name : ''}
          />
        )}
      </div>
    </div>
  );
}
