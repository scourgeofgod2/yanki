'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import {
  BarChart2, TrendingUp, Clock, FileText, Volume2, Wand2,
  Calendar, Download, Filter, ChevronDown, Activity, Users,
  Zap, Target
} from 'lucide-react';

interface StatsData {
  totalGenerations: number;
  totalCharacters: number;
  totalMinutes: number;
  totalClones: number;
  weeklyGrowth: number;
  currentPlan: string;
  currentPlanName: string;
  usedCredits: number;
  remainingCredits: number;
  characterLimit: number;
  usagePercentage: number;
  monthlyUsage: Array<{
    month: string;
    usage: number;
  }>;
  serviceBreakdown: Array<{
    service: string;
    usage: number;
    percentage: number;
  }>;
  recentActivity: Array<{
    id: string;
    type: string;
    text: string;
    date: string;
    characters: number;
  }>;
}

export default function ReportsPage() {
  const { data: session } = useSession();
  const [timeRange, setTimeRange] = useState('30'); // Son 30 gün
  const [statsData, setStatsData] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatsData();
  }, [timeRange]);

  const fetchStatsData = async () => {
    try {
      setLoading(true);
      
      const response = await fetch(`/api/reports?timeRange=${timeRange}`);
      
      if (response.ok) {
        const result = await response.json();
        setStatsData(result.data);
      } else {
        console.error('Failed to fetch reports data');
        // Hata durumunda boş data göster
        setStatsData({
          totalGenerations: 0,
          totalCharacters: 0,
          totalMinutes: 0,
          totalClones: 0,
          weeklyGrowth: 0,
          currentPlan: 'baslangic',
          currentPlanName: 'Başlangıç Paketi',
          usedCredits: 0,
          remainingCredits: 0,
          characterLimit: 10000,
          usagePercentage: 0,
          monthlyUsage: [],
          serviceBreakdown: [],
          recentActivity: []
        });
      }
    } catch (error) {
      console.error('Stats data fetch error:', error);
      setStatsData({
        totalGenerations: 0,
        totalCharacters: 0,
        totalMinutes: 0,
        totalClones: 0,
        weeklyGrowth: 0,
        currentPlan: 'baslangic',
        currentPlanName: 'Başlangıç Paketi',
        usedCredits: 0,
        remainingCredits: 0,
        characterLimit: 10000,
        usagePercentage: 0,
        monthlyUsage: [],
        serviceBreakdown: [],
        recentActivity: []
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Raporlar</h1>
            <p className="text-gray-600 mt-2">Kullanım istatistiklerinizi ve performansınızı görüntüleyin</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white p-6 rounded-xl border border-gray-200">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/3"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Raporlar</h1>
          <p className="text-gray-600 mt-2">Kullanım istatistiklerinizi ve performansınızı görüntüleyin</p>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Time Range Selector */}
          <div className="relative">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="7">Son 7 Gün</option>
              <option value="30">Son 30 Gün</option>
              <option value="90">Son 3 Ay</option>
              <option value="365">Son 1 Yıl</option>
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
          
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
            <Download className="w-4 h-4" />
            Dışa Aktar
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Toplam Üretim"
          value={statsData?.totalGenerations.toLocaleString('tr-TR') || '0'}
          change={`+${statsData?.weeklyGrowth || 0}% bu hafta`}
          positive={true}
          icon={<Volume2 className="w-5 h-5" />}
          color="blue"
        />
        
        <StatsCard
          title="Karakter Kullanımı"
          value={statsData?.totalCharacters.toLocaleString('tr-TR') || '0'}
          change="Bu dönem"
          icon={<FileText className="w-5 h-5" />}
          color="green"
        />
        
        <StatsCard
          title="Deşifre Süresi"
          value={`${statsData?.totalMinutes || 0} dk`}
          change="Toplam süre"
          icon={<Clock className="w-5 h-5" />}
          color="purple"
        />
        
        <StatsCard
          title="Ses Klonu"
          value={statsData?.totalClones.toString() || '0'}
          change="Aktif klon sayısı"
          icon={<Wand2 className="w-5 h-5" />}
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Usage Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Aylık Kullanım Trendi</h3>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          
          <div className="space-y-4">
            {statsData?.monthlyUsage.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm text-gray-600 w-16">{item.month}</span>
                <div className="flex-1 mx-4 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${(item.usage / 20000) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-900 w-16 text-right">
                  {item.usage.toLocaleString('tr-TR')}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Service Breakdown */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Hizmet Dağılımı</h3>
            <BarChart2 className="w-5 h-5 text-blue-500" />
          </div>
          
          <div className="space-y-4">
            {statsData?.serviceBreakdown.map((item, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">{item.service}</span>
                  <span className="text-sm text-gray-600">{item.percentage}%</span>
                </div>
                <div className="bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500 ${
                      index === 0 ? 'bg-blue-600' : index === 1 ? 'bg-green-600' : 'bg-purple-600'
                    }`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
                <div className="text-xs text-gray-500">
                  {item.usage.toLocaleString('tr-TR')} karakter
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Son Aktiviteler</h3>
          <Activity className="w-5 h-5 text-gray-500" />
        </div>
        
        <div className="space-y-4">
          {statsData?.recentActivity.map((activity) => (
            <div key={activity.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                activity.type === 'tts' ? 'bg-blue-100 text-blue-600' :
                activity.type === 'clone' ? 'bg-green-100 text-green-600' :
                'bg-purple-100 text-purple-600'
              }`}>
                {activity.type === 'tts' ? <Volume2 className="w-4 h-4" /> :
                 activity.type === 'clone' ? <Wand2 className="w-4 h-4" /> :
                 <FileText className="w-4 h-4" />}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {activity.text}
                </p>
                <p className="text-xs text-gray-500">
                  {activity.date}
                  {activity.characters > 0 && ` • ${activity.characters} karakter`}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  positive?: boolean;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'purple' | 'orange';
}

function StatsCard({ title, value, change, positive, icon, color }: StatsCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600'
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-10 h-10 rounded-lg ${colorClasses[color]} flex items-center justify-center`}>
          {icon}
        </div>
        {positive !== undefined && (
          <span className={`text-xs px-2 py-1 rounded-full ${
            positive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {change}
          </span>
        )}
      </div>
      
      <div>
        <p className="text-sm text-gray-600 mb-1">{title}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {positive === undefined && (
          <p className="text-xs text-gray-500 mt-1">{change}</p>
        )}
      </div>
    </div>
  );
}