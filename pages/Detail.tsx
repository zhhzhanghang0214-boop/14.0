import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { NavBar } from '../components/NavBar';
import { getDevices } from '../services/storage';
import { FlowerPot, HistoryPoint } from '../types';
import { Battery, Droplets, Thermometer, CloudRain, Settings as SettingsIcon, List, Activity } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DEFAULT_PREVIEW_VALUE } from '../constants';

type TabType = 'battery' | 'water' | 'soil' | 'temp';

export const Detail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [device, setDevice] = useState<FlowerPot | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('water');
  const [viewMode, setViewMode] = useState<'chart' | 'list'>('chart');
  const [historyData, setHistoryData] = useState<HistoryPoint[]>([]);

  useEffect(() => {
    const devices = getDevices();
    const current = devices.find(d => d.id === id);
    if (current) {
      setDevice(current);
      generateMockHistory();
    } else {
      navigate('/');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, activeTab]);

  const generateMockHistory = () => {
    // Generate simple mock history centered around 20 as requested
    const data: HistoryPoint[] = [];
    const now = new Date();
    for (let i = 9; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 60 * 60 * 1000); // Past 10 hours
      data.push({
        timestamp: `${time.getHours()}:00`,
        value: DEFAULT_PREVIEW_VALUE + Math.floor(Math.random() * 10 - 5) // 15 to 25
      });
    }
    setHistoryData(data);
  };

  if (!device) return null;

  const tabs = [
    { key: 'battery', label: '电量', icon: Battery, value: `${device.battery}%`, color: 'text-green-500' },
    { key: 'water', label: '水量', icon: Droplets, value: `${device.waterLevel}%`, color: 'text-blue-500' },
    { key: 'soil', label: '土壤', icon: CloudRain, value: `${device.soilMoisture}%`, color: 'text-amber-600' },
    { key: 'temp', label: '温度', icon: Thermometer, value: `${device.temperature}°C`, color: 'text-orange-500' },
  ];

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <NavBar title={device.name} showBack />

      <div className="flex-1 overflow-y-auto">
        {/* Overview Grid */}
        <div className="grid grid-cols-2 gap-3 p-4">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as TabType)}
              className={`p-4 rounded-2xl border transition-all ${
                activeTab === tab.key 
                  ? 'bg-white border-green-500 ring-2 ring-green-100 shadow-md' 
                  : 'bg-white border-transparent shadow-sm hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <tab.icon className={`w-5 h-5 ${tab.color}`} />
                <span className="text-gray-500 text-sm font-medium">{tab.label}</span>
              </div>
              <div className="text-2xl font-bold text-gray-800">{tab.value}</div>
            </button>
          ))}
        </div>

        {/* History Section */}
        <div className="bg-white m-4 p-4 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <Activity className="w-5 h-5 text-green-600" />
              历史记录
            </h3>
            <button 
              onClick={() => setViewMode(viewMode === 'chart' ? 'list' : 'chart')}
              className="text-sm bg-gray-100 px-3 py-1.5 rounded-lg flex items-center gap-1 hover:bg-gray-200 transition-colors"
            >
              {viewMode === 'chart' ? <List className="w-4 h-4"/> : <Activity className="w-4 h-4"/>}
              {viewMode === 'chart' ? '列表视图' : '曲线视图'}
            </button>
          </div>

          <div className="h-64 w-full">
            {viewMode === 'chart' ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={historyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                  <XAxis dataKey="timestamp" tick={{fontSize: 12}} stroke="#9ca3af" axisLine={false} tickLine={false} />
                  <YAxis tick={{fontSize: 12}} stroke="#9ca3af" axisLine={false} tickLine={false} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#16a34a" 
                    strokeWidth={3} 
                    dot={{fill: '#16a34a', r: 4}} 
                    activeDot={{r: 6}} 
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full overflow-y-auto pr-2 custom-scrollbar">
                 <table className="w-full text-sm text-left">
                   <thead className="text-xs text-gray-500 uppercase bg-gray-50 sticky top-0">
                     <tr>
                       <th className="px-4 py-2 rounded-l-lg">时间</th>
                       <th className="px-4 py-2 rounded-r-lg">数值</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-100">
                     {historyData.map((point, idx) => (
                       <tr key={idx}>
                         <td className="px-4 py-3 font-medium text-gray-700">{point.timestamp}</td>
                         <td className="px-4 py-3 text-gray-600 font-mono">{point.value}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 bg-white border-t border-gray-100">
        <button
          onClick={() => navigate(`/settings/${id}`)}
          className="w-full bg-gray-900 text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-transform"
        >
          <SettingsIcon className="w-5 h-5" />
          设置花盆参数
        </button>
      </div>
    </div>
  );
};
