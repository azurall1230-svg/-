import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart as RechartsBarChart, Bar, XAxis as RechartsXAxis, YAxis as RechartsYAxis, 
  CartesianGrid as RechartsCartesianGrid, Tooltip as RechartsTooltip, 
  Legend as RechartsLegend, ResponsiveContainer, Cell
} from 'recharts';
import { 
  Search, Database, Layers, Hash, Filter, RefreshCw, Save, Download, Printer, 
  Trash2, ChevronRight, ChevronDown, GripVertical, X, Table, Maximize2, Settings,
  ChevronLeft, Plus, FileText, Search as SearchIcon, Sparkles, Box, ArrowLeft, Bookmark, LogOut,
  BarChart3, LineChart, PieChart, AreaChart, Target, LayoutGrid
} from 'lucide-react';

interface AdHocQueryProps {
  onBack: () => void;
}

const AdHocQuery: React.FC<AdHocQueryProps> = ({ onBack }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const [dimensions, setDimensions] = useState([
    { id: 'd1', name: '项目名称', selected: true },
    { id: 'd2', name: '区划名称', selected: true },
    { id: 'd3', name: '单位名称', selected: true },
    { id: 'd4', name: '年度', selected: true },
    { id: 'd5', name: '经济分类', selected: false },
    { id: 'd6', name: '资金性质', selected: false },
  ]);

  const [measures, setMeasures] = useState([
    { id: 'm1', name: '年末金额', selected: true },
    { id: 'm2', name: '年初金额', selected: true },
    { id: 'm3', name: '执行率', selected: false },
  ]);

  const [conditions, setConditions] = useState<{id: string, field: string, operator: string, value: string}[]>([]);
  
  const [draggedItem, setDraggedItem] = useState<{id: string, type: 'dimension' | 'measure'} | null>(null);

  const [myViews, setMyViews] = useState([
    { id: 'v1', name: '年度收支对比视图', date: '2024-03-20' },
    { id: 'v2', name: '项目执行进度分析', date: '2024-03-15' },
    { id: 'v3', name: '区划资金分布明细', date: '2024-03-10' },
  ]);

  const [vizType, setVizType] = useState('report');

  const chartData = [
    { name: '项目A', value: 4500, prev: 3800 },
    { name: '项目B', value: 5200, prev: 4900 },
    { name: '项目C', value: 3800, prev: 4200 },
    { name: '项目D', value: 6100, prev: 5500 },
    { name: '项目E', value: 4800, prev: 4600 },
    { name: '项目F', value: 5900, prev: 5100 },
  ];

  const vizTypes = [
    { id: 'report', name: '报表', icon: LayoutGrid },
    { id: 'bar', name: '柱状', icon: BarChart3 },
    { id: 'line', name: '折线', icon: LineChart },
    { id: 'pie', name: '饼图', icon: PieChart },
    { id: 'area', name: '面积', icon: AreaChart },
    { id: 'radar', name: '雷达', icon: Target },
    { id: 'funnel', name: '漏斗', icon: Filter },
    { id: 'stacked', name: '堆叠', icon: Layers },
  ];

  const toggleDimension = (id: string) => {
    setDimensions(dimensions.map(d => d.id === id ? { ...d, selected: !d.selected } : d));
  };

  const toggleMeasure = (id: string) => {
    setMeasures(measures.map(m => m.id === id ? { ...m, selected: !m.selected } : m));
  };

  const handleDragStart = (e: React.DragEvent, id: string, type: 'dimension' | 'measure') => {
    setDraggedItem({ id, type });
    e.dataTransfer.effectAllowed = 'move';
    // Make it slightly transparent while dragging
    if (e.target instanceof HTMLElement) {
      setTimeout(() => {
        e.target.style.opacity = '0.5';
      }, 0);
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    setDraggedItem(null);
    if (e.target instanceof HTMLElement) {
      e.target.style.opacity = '1';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetId: string, type: 'dimension' | 'measure') => {
    e.preventDefault();
    if (!draggedItem || draggedItem.type !== type || draggedItem.id === targetId) return;

    if (type === 'dimension') {
      const items = [...dimensions];
      const draggedIndex = items.findIndex(item => item.id === draggedItem.id);
      const targetIndex = items.findIndex(item => item.id === targetId);
      
      const [removed] = items.splice(draggedIndex, 1);
      items.splice(targetIndex, 0, removed);
      setDimensions(items);
    } else {
      const items = [...measures];
      const draggedIndex = items.findIndex(item => item.id === draggedItem.id);
      const targetIndex = items.findIndex(item => item.id === targetId);
      
      const [removed] = items.splice(draggedIndex, 1);
      items.splice(targetIndex, 0, removed);
      setMeasures(items);
    }
  };

  const addCondition = () => {
    setConditions([...conditions, { id: Date.now().toString(), field: 'd1', operator: 'equals', value: '' }]);
  };

  const saveCurrentView = () => {
    const viewName = prompt('请输入视图名称:', `自定义视图_${new Date().toLocaleDateString()}`);
    if (viewName) {
      setMyViews([
        { id: Date.now().toString(), name: viewName, date: new Date().toISOString().split('T')[0] },
        ...myViews
      ]);
    }
  };

  const removeCondition = (id: string) => {
    setConditions(conditions.filter(c => c.id !== id));
  };

  const updateCondition = (id: string, key: 'field' | 'operator' | 'value', value: string) => {
    setConditions(conditions.map(c => c.id === id ? { ...c, [key]: value } : c));
  };

  const clearAll = () => {
    setDimensions(dimensions.map(d => ({ ...d, selected: false })));
    setMeasures(measures.map(m => ({ ...m, selected: false })));
  };

  const rawData = [
    { id: '1-1-1', name: '20101 行政运行', district: '浦东新区', unit: '区财政局', year: '2023', economicClass: '30101 基本工资', fundNature: '一般公共预算', endAmount: 50200450.00, startAmount: 48800000.00 },
    { id: '1-1-2', name: '20103 机关服务', district: '浦东新区', unit: '区财政局', year: '2023', economicClass: '302 商品和服务支出', fundNature: '一般公共预算', endAmount: 80900000.00, startAmount: 75500000.00 },
    { id: '1-2-1', name: '20502 普通教育', district: '黄浦区', unit: '区教育局', year: '2023', economicClass: '30201 办公费', fundNature: '政府性基金预算', endAmount: 250200450.00, startAmount: 240800000.00 },
    { id: '1-2-2', name: '20503 职业教育', district: '黄浦区', unit: '区教育局', year: '2023', economicClass: '30211 差旅费', fundNature: '政府性基金预算', endAmount: 59864750.50, startAmount: 59200000.00 },
    { id: '1-3', name: '209 社会保险基金支出', district: '徐汇区', unit: '区人社局', year: '2023', economicClass: '303 对个人和家庭的补助', fundNature: '国有资本经营预算', endAmount: 520450000.00, startAmount: 500000000.00 }
  ];

  const getDimensionValue = (row: any, dimId: string) => {
    switch (dimId) {
      case 'd1': return row.name;
      case 'd2': return row.district || '-';
      case 'd3': return row.unit || '-';
      case 'd4': return row.year || '-';
      case 'd5': return row.economicClass || '-';
      case 'd6': return row.fundNature || '-';
      default: return '-';
    }
  };

  const getMeasureValue = (row: any, measureId: string) => {
    switch (measureId) {
      case 'm1': return row.endAmount != null ? row.endAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-';
      case 'm2': return row.startAmount != null ? row.startAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-';
      case 'm3': return row.executionRate || '95.5%';
      default: return '-';
    }
  };

  const buildTree = (data: any[], dims: typeof dimensions, level: number = 0): any[] => {
    if (level >= dims.length || data.length === 0) return data;
    
    const currentDim = dims[level];
    const grouped = new Map<string, any[]>();
    
    data.forEach(row => {
      const key = getDimensionValue(row, currentDim.id);
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key)!.push(row);
    });

    return Array.from(grouped.entries()).map(([key, groupData], index) => {
      // If this is the last dimension, just return the aggregated node or the leaves
      // For simplicity in this mock, we'll aggregate the measures
      const aggregatedRow: any = { id: `group-${level}-${index}-${key}` };
      
      // Copy dimension values from the first row in the group
      dims.forEach(d => {
        aggregatedRow[getDimensionKey(d.id)] = getDimensionValue(groupData[0], d.id);
      });
      
      // Aggregate measures
      aggregatedRow.endAmount = groupData.reduce((sum, r) => sum + (r.endAmount || 0), 0);
      aggregatedRow.startAmount = groupData.reduce((sum, r) => sum + (r.startAmount || 0), 0);
      aggregatedRow.executionRate = aggregatedRow.startAmount ? ((aggregatedRow.endAmount / aggregatedRow.startAmount) * 100).toFixed(1) + '%' : '0%';

      if (level < dims.length - 1 && groupData.length > 0) {
        aggregatedRow.children = buildTree(groupData, dims, level + 1);
      }
      
      return aggregatedRow;
    });
  };

  const getDimensionKey = (dimId: string) => {
    switch (dimId) {
      case 'd1': return 'name';
      case 'd2': return 'district';
      case 'd3': return 'unit';
      case 'd4': return 'year';
      case 'd5': return 'economicClass';
      case 'd6': return 'fundNature';
      default: return 'unknown';
    }
  };

  const selectedDimensions = dimensions.filter(d => d.selected);
  const selectedMeasures = measures.filter(m => m.selected);

  const tableData = React.useMemo(() => {
    if (selectedDimensions.length === 0) return [];
    
    let filteredData = [...rawData];
    conditions.forEach(c => {
      if (!c.value) return;
      filteredData = filteredData.filter(row => {
        const isDim = dimensions.find(d => d.id === c.field);
        const isMeasure = measures.find(m => m.id === c.field);
        
        let rowValue: any = null;
        if (isDim) {
          rowValue = getDimensionValue(row, c.field);
        } else if (isMeasure) {
          rowValue = getMeasureValue(row, c.field);
          // Remove formatting for comparison
          if (typeof rowValue === 'string') {
            rowValue = parseFloat(rowValue.replace(/,/g, '').replace('%', ''));
          }
        }

        if (rowValue === null || rowValue === undefined) return true;

        const compareValue = isMeasure ? parseFloat(c.value) : c.value;

        switch (c.operator) {
          case 'equals': return rowValue == compareValue;
          case 'not_equals': return rowValue != compareValue;
          case 'contains': return String(rowValue).includes(String(compareValue));
          case 'greater_than': return Number(rowValue) > Number(compareValue);
          case 'less_than': return Number(rowValue) < Number(compareValue);
          default: return true;
        }
      });
    });

    return buildTree(filteredData, selectedDimensions);
  }, [dimensions, measures, conditions]);

  React.useEffect(() => {
    const newExpanded = new Set<string>();
    const expandAll = (nodes: any[]) => {
      nodes.forEach(node => {
        newExpanded.add(node.id);
        if (node.children) expandAll(node.children);
      });
    };
    expandAll(tableData);
    setExpandedRows(newExpanded);
  }, [tableData]);

  const toggleRow = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) newExpanded.delete(id);
    else newExpanded.add(id);
    setExpandedRows(newExpanded);
  };

  const renderRows = (data: any[], level: number = 0) => {
    if (selectedDimensions.length === 0 && selectedMeasures.length === 0) {
      return (
        <tr>
          <td colSpan={100} className="py-8 text-center text-slate-500 text-sm">
            请在左侧选择维度或度量
          </td>
        </tr>
      );
    }

    return data.map(row => (
      <React.Fragment key={row.id}>
        <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors group">
          {selectedDimensions.map((d, index) => {
            if (index === 0) {
              return (
                <td key={d.id} className="py-3 px-4 whitespace-nowrap">
                  <div className="flex items-center gap-2" style={{ paddingLeft: `${level * 20}px` }}>
                    {row.children ? (
                      <button onClick={() => toggleRow(row.id)} className="p-0.5 hover:bg-slate-200 rounded text-slate-400">
                        {expandedRows.has(row.id) ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </button>
                    ) : (
                      <div className="w-5" />
                    )}
                    {level === 0 && <Box className="w-4 h-4 text-blue-600" />}
                    {level === 1 && <Layers className="w-4 h-4 text-indigo-500" />}
                    {level === 2 && <FileText className="w-4 h-4 text-slate-400" />}
                    <span className={`text-sm ${level === 0 ? 'font-bold' : level === 1 ? 'font-semibold' : ''} text-slate-700`}>
                      {getDimensionValue(row, d.id)}
                    </span>
                  </div>
                </td>
              );
            }
            return (
              <td key={d.id} className={`py-3 px-4 whitespace-nowrap text-sm text-slate-600 ${d.id === 'd4' ? 'text-center' : ''}`}>
                {getDimensionValue(row, d.id)}
              </td>
            );
          })}
          {selectedMeasures.map(m => (
            <td key={m.id} className={`py-3 px-4 whitespace-nowrap text-sm font-mono font-bold text-right ${m.id === 'm1' ? 'text-blue-700' : 'text-slate-700'}`}>
              {getMeasureValue(row, m.id)}
            </td>
          ))}
        </tr>
        {row.children && expandedRows.has(row.id) && renderRows(row.children, level + 1)}
      </React.Fragment>
    ));
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      {/* Header with Breadcrumb */}
      <div className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-2 text-sm">
          <button 
            onClick={onBack}
            className="text-slate-500 hover:text-blue-600 flex items-center gap-1 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回分析窗口</span>
          </button>
          <ChevronRight className="w-4 h-4 text-slate-300" />
          <span className="font-medium text-slate-700">收支报表多维分析</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={saveCurrentView}
            className="px-3 py-1.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            保存视图
          </button>
          <button className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm shadow-blue-600/20">
            <Download className="w-4 h-4" />
            导出数据
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Data Source & Fields */}
        <aside className={`bg-white border-r border-slate-200 flex flex-col transition-all duration-300 ${isSidebarCollapsed ? 'w-12' : 'w-64'}`}>
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            {!isSidebarCollapsed && (
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-bold text-slate-800">多维数据查询</span>
              </div>
            )}
            <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="p-1 text-slate-400 hover:text-blue-600">
              {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>
          
          {!isSidebarCollapsed && (
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="p-4 space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">数据源选择</label>
                  <div className="relative">
                    <select className="w-full pl-3 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-medium text-slate-700">
                      <option>收支报表 (Oracle Cloud)</option>
                      <option>资产负债表</option>
                      <option>现金流量表</option>
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>
                <div className="relative">
                  <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input type="text" placeholder="搜索维度或度量..." className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-6">
                <div>
                  <div className="px-2 py-1.5 flex items-center justify-between group cursor-pointer">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-emerald-500" />
                      <span className="text-xs font-bold text-slate-500">维度</span>
                      <span className="bg-emerald-100 text-emerald-700 text-[10px] px-1.5 py-0.5 rounded-full font-bold">{dimensions.filter(d => d.selected).length}</span>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {dimensions.map(dim => (
                      <div 
                        key={dim.id} 
                        onClick={() => toggleDimension(dim.id)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${dim.selected ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'}`}
                      >
                        <div className={`w-4 h-4 rounded border flex items-center justify-center ${dim.selected ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 bg-white'}`}>
                          {dim.selected && <Check className="w-3 h-3" />}
                        </div>
                        <span className="text-sm font-medium">{dim.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="px-2 py-1.5 flex items-center justify-between group cursor-pointer">
                    <div className="flex items-center gap-2">
                      <Hash className="w-4 h-4 text-blue-500" />
                      <span className="text-xs font-bold text-slate-500">度量</span>
                      <span className="bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0.5 rounded-full font-bold">{measures.filter(m => m.selected).length}</span>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {measures.map(m => (
                      <div 
                        key={m.id} 
                        onClick={() => toggleMeasure(m.id)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${m.selected ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
                      >
                        <div className={`w-4 h-4 rounded border flex items-center justify-center ${m.selected ? 'bg-blue-500 border-blue-500 text-white' : 'border-slate-300 bg-white'}`}>
                          {m.selected && <Check className="w-3 h-3" />}
                        </div>
                        <span className="text-sm font-medium">{m.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <div className="px-2 py-1.5 flex items-center justify-between group cursor-pointer">
                    <div className="flex items-center gap-2">
                      <Bookmark className="w-4 h-4 text-amber-500" />
                      <span className="text-xs font-bold text-slate-500">我的视图</span>
                      <span className="bg-amber-100 text-amber-700 text-[10px] px-1.5 py-0.5 rounded-full font-bold">{myViews.length}</span>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {myViews.map(view => (
                      <div 
                        key={view.id} 
                        className="flex items-center justify-between group px-3 py-2 rounded-lg cursor-pointer text-slate-600 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex flex-col">
                          <span className="text-sm font-medium group-hover:text-blue-600 transition-colors">{view.name}</span>
                          <span className="text-[10px] text-slate-400">{view.date}</span>
                        </div>
                        <Settings className="w-3.5 h-3.5 text-slate-300 opacity-0 group-hover:opacity-100 transition-all hover:text-slate-500" />
                      </div>
                    ))}
                    <button 
                      onClick={saveCurrentView}
                      className="w-full mt-2 flex items-center justify-center gap-1.5 py-2 border border-dashed border-slate-200 rounded-lg text-xs text-slate-400 hover:border-blue-300 hover:text-blue-500 transition-all"
                    >
                      <Plus className="w-3 h-3" />
                      新建视图
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* Middle Sidebar - Analysis Configuration */}
        <aside className="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-indigo-600" />
              <span className="text-sm font-bold text-slate-800">分析配置</span>
            </div>
            <ChevronLeft className="w-4 h-4 text-slate-300" />
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">可视化类型</span>
                <button className="text-[10px] text-blue-600 font-bold hover:underline">更多</button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {vizTypes.map((type) => (
                  <motion.button
                    key={type.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setVizType(type.id)}
                    className={`flex flex-col items-center justify-center gap-1.5 p-2 rounded-[20px] transition-all duration-300 relative aspect-square ${
                      vizType === type.id 
                        ? 'bg-white border-2 border-blue-500 shadow-lg shadow-blue-100/50' 
                        : 'bg-slate-50/50 border-2 border-transparent hover:bg-slate-100/80'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
                      vizType === type.id 
                        ? 'bg-blue-50 text-blue-600' 
                        : 'bg-white text-slate-400 shadow-sm border border-slate-100'
                    }`}>
                      <type.icon className={`w-5 h-5 transition-transform duration-300 ${vizType === type.id ? 'scale-105' : ''}`} />
                    </div>
                    <span className={`text-[10px] font-bold transition-colors duration-300 ${
                      vizType === type.id ? 'text-blue-600' : 'text-slate-500'
                    }`}>
                      {type.name}
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">数据布局</span>
                <button onClick={clearAll} className="text-[10px] text-slate-400 hover:text-red-500 flex items-center gap-0.5"><Trash2 className="w-3 h-3" /> 清空</button>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
                    <div className="w-1 h-3 bg-emerald-500 rounded-full"></div>
                    维度
                    <span className="text-[10px] font-normal text-slate-400 ml-auto">{dimensions.filter(d => d.selected).length} 已选</span>
                  </div>
                  <div className="space-y-1.5">
                    {dimensions.filter(d => d.selected).map(dim => (
                      <div 
                        key={dim.id} 
                        draggable
                        onDragStart={(e) => handleDragStart(e, dim.id, 'dimension')}
                        onDragEnd={handleDragEnd}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, dim.id, 'dimension')}
                        className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg p-2 group cursor-grab active:cursor-grabbing"
                      >
                        <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-400" />
                        <span className="text-xs font-medium text-slate-700 flex-1">{dim.name}</span>
                        <button onClick={() => toggleDimension(dim.id)} className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-all"><X className="w-3.5 h-3.5" /></button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
                    <div className="w-1 h-3 bg-blue-500 rounded-full"></div>
                    度量
                    <span className="text-[10px] font-normal text-slate-400 ml-auto">{measures.filter(m => m.selected).length} 已选</span>
                  </div>
                  <div className="space-y-1.5">
                    {measures.filter(m => m.selected).map(m => (
                      <div 
                        key={m.id} 
                        draggable
                        onDragStart={(e) => handleDragStart(e, m.id, 'measure')}
                        onDragEnd={handleDragEnd}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, m.id, 'measure')}
                        className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg p-2 group cursor-grab active:cursor-grabbing"
                      >
                        <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-400" />
                        <span className="text-xs font-medium text-slate-700 flex-1">{m.name}</span>
                        <button onClick={() => toggleMeasure(m.id)} className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-all"><X className="w-3.5 h-3.5" /></button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-2 text-blue-600 mb-2">
              <Sparkles className="w-4 h-4" />
              <span className="text-xs font-bold">试试对 AI 说：</span>
            </div>
            <p className="text-[11px] text-slate-500 italic leading-relaxed">
              “把年度排在第一位”<br />
              “只看项目和金额”
            </p>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top Filter Section */}
          <div className="p-4 bg-white border-b border-slate-200 shrink-0">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
                  <Filter className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-800">自定义筛选条件</h2>
                  <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Custom Filter Conditions</p>
                </div>
              </div>
              <button onClick={addCondition} className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95">
                <Plus className="w-4 h-4" /> 添加条件
              </button>
            </div>
            {conditions.length === 0 ? (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                <span>暂无筛选条件，点击“添加条件”开始</span>
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                {conditions.map((condition, index) => (
                  <div key={condition.id} className="bg-slate-50/50 border border-slate-200/60 rounded-2xl p-1.5 flex items-center gap-2 shadow-sm animate-in fade-in slide-in-from-left-2 duration-300">
                    {/* Field Selector */}
                    <div className="relative flex items-center gap-1 px-2">
                      <select 
                        value={condition.field}
                        onChange={(e) => updateCondition(condition.id, 'field', e.target.value)}
                        className="appearance-none bg-transparent text-xs font-bold text-slate-700 pr-5 focus:outline-none cursor-pointer"
                      >
                        {dimensions.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                        {measures.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                      </select>
                      <ChevronDown className="absolute right-0 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                    </div>

                    <div className="w-px h-4 bg-slate-200"></div>

                    {/* Operator Selector */}
                    <div className="relative flex items-center gap-1 px-2">
                      <select 
                        value={condition.operator}
                        onChange={(e) => updateCondition(condition.id, 'operator', e.target.value)}
                        className="appearance-none bg-transparent text-xs font-bold text-blue-600 pr-5 focus:outline-none cursor-pointer"
                      >
                        <option value="equals">等于</option>
                        <option value="not_equals">不等于</option>
                        <option value="contains">包含</option>
                        <option value="greater_than">大于</option>
                        <option value="less_than">小于</option>
                      </select>
                      <ChevronDown className="absolute right-0 w-3.5 h-3.5 text-blue-400 pointer-events-none" />
                    </div>

                    <div className="w-px h-4 bg-slate-200"></div>

                    {/* Value Input */}
                    <input 
                      type="text" 
                      value={condition.value}
                      onChange={(e) => updateCondition(condition.id, 'value', e.target.value)}
                      placeholder="输入值..." 
                      className="w-32 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all" 
                    />

                    {/* Delete Button */}
                    <button 
                      onClick={() => removeCondition(condition.id)} 
                      className={`p-1.5 rounded-xl transition-colors ${index === conditions.length - 1 ? 'bg-red-50 text-red-500 hover:bg-red-100' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'}`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Toolbar */}
          <div className="px-4 py-3 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-6">
              <button className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-600 transition-colors"><RefreshCw className="w-4 h-4" /> 刷新</button>
              <button className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-600 transition-colors"><Save className="w-4 h-4" /> 保存</button>
              <button className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-600 transition-colors"><Download className="w-4 h-4" /> 导出</button>
              <button className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-600 transition-colors"><Printer className="w-4 h-4" /> 打印</button>
              <button className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /> 清空</button>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="text" placeholder="搜索表格数据..." className="w-64 pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>
              <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-50 rounded-lg transition-all"><Maximize2 className="w-4 h-4" /></button>
              <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-50 rounded-lg transition-all"><Settings className="w-4 h-4" /></button>
            </div>
          </div>

          {/* Table Area */}
          <div className="flex-1 overflow-auto p-4">
            <AnimatePresence mode="wait">
              {vizType === 'report' ? (
                <motion.div 
                  key="table"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                >
                  <table className="w-full border-collapse">
                    <thead className="text-xs font-bold text-slate-500 bg-slate-50 border-b border-slate-200 uppercase tracking-wider">
                      <tr>
                        {selectedDimensions.length === 0 && selectedMeasures.length === 0 && (
                          <th className="py-3 px-4 text-left whitespace-nowrap">
                            <div className="flex items-center gap-1">提示</div>
                          </th>
                        )}
                        {selectedDimensions.map((d) => (
                          <th key={d.id} className={`py-3 px-4 whitespace-nowrap ${d.id === 'd4' ? 'text-center' : 'text-left'}`}>
                            <div className={`flex items-center gap-1 ${d.id === 'd4' ? 'justify-center' : ''}`}>
                              {d.name} <ArrowUpDown className="w-3 h-3 opacity-50" />
                            </div>
                          </th>
                        ))}
                        {selectedMeasures.map(m => (
                          <th key={m.id} className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1">
                              {m.name} <ArrowUpDown className="w-3 h-3 opacity-50" />
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {renderRows(tableData)}
                    </tbody>
                  </table>
                </motion.div>
              ) : vizType === 'bar' ? (
                <motion.div 
                  key="bar-chart"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="h-full bg-white border border-slate-200 rounded-2xl shadow-sm p-8 flex flex-col"
                >
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">项目金额对比分析</h3>
                      <p className="text-xs text-slate-400 mt-1">基于当前筛选维度的可视化呈现</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase">当前金额</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase">同期对比</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 min-h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsBarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <RechartsCartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <RechartsXAxis 
                          dataKey="name" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }}
                          dy={10}
                        />
                        <RechartsYAxis 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }}
                        />
                        <RechartsTooltip 
                          cursor={{ fill: '#f8fafc' }}
                          contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        />
                        <Bar dataKey="value" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={40} />
                        <Bar dataKey="prev" fill="#e2e8f0" radius={[6, 6, 0, 0]} barSize={40} />
                      </RechartsBarChart>
                    </ResponsiveContainer>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center bg-white border border-slate-200 rounded-2xl border-dashed"
                >
                  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 mb-4">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <p className="text-slate-400 text-sm font-medium">该图表类型正在生成中...</p>
                  <p className="text-slate-300 text-xs mt-2">请尝试切换回“报表”或“柱状”查看示例</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Bar */}
          <footer className="h-14 bg-white border-t border-slate-200 flex items-center justify-between px-4 shrink-0">
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span>显示 <span className="font-bold text-slate-700">1 - 10</span> 条，共 <span className="font-bold text-slate-700">48</span> 条数据</span>
            </div>
            
            <div className="flex items-center bg-slate-100 p-1 rounded-xl">
              <div className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                vizType === 'report' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
              }`}>
                <Table className="w-4 h-4" />
                报表视图
              </div>
              {vizType !== 'report' && (
                <div className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold bg-white text-blue-600 shadow-sm">
                  <BarChart3 className="w-4 h-4" />
                  图表视图
                </div>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button className="p-1.5 text-slate-400 hover:text-blue-600 disabled:opacity-30" disabled><ChevronLeft className="w-4 h-4" /></button>
              {[1, 2, 3, 4, 5].map(p => (
                <button key={p} className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${p === 1 ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'text-slate-500 hover:bg-slate-100'}`}>
                  {p}
                </button>
              ))}
              <button className="p-1.5 text-slate-400 hover:text-blue-600"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </footer>
        </main>
      </div>
      
    </div>
  );
};

const Check = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const ArrowUpDown = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
  </svg>
);

export default AdHocQuery;
