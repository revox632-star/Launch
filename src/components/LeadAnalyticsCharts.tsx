import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { LeadSubmission } from '../hooks/useFirebaseData';
import { TrendingUp, Award, Clock, CheckCircle2, PieChart as PieIcon, BarChart3, Filter, Calendar } from 'lucide-react';
import { MonthlyLeadConversionChart } from './MonthlyLeadConversionChart';

interface LeadAnalyticsChartsProps {
  leads: LeadSubmission[];
}

type TimeRange = '7d' | '30d' | 'all';

export const LeadAnalyticsCharts: React.FC<LeadAnalyticsChartsProps> = ({ leads }) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('7d');

  // Filter leads based on selected time range
  const filteredLeads = useMemo(() => {
    if (timeRange === 'all') return leads;

    const daysCount = timeRange === '7d' ? 7 : 30;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysCount);
    cutoffDate.setHours(0, 0, 0, 0);

    return leads.filter((lead) => {
      let leadDate: Date | null = null;
      if (lead.createdAt?.seconds) {
        leadDate = new Date(lead.createdAt.seconds * 1000);
      } else if (lead.date) {
        const parts = lead.date.split('/');
        if (parts.length === 3) {
          leadDate = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
        }
      }
      return leadDate ? leadDate >= cutoffDate : true;
    });
  }, [leads, timeRange]);

  // Process daily request volume (Area Chart) strictly from real data
  const dailyVolumeData = useMemo(() => {
    const daysMap: Record<string, { day: string; requests: number; dateObj: Date }> = {};
    const now = new Date();
    const daysCount = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 14;

    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
      daysMap[key] = { day: key, requests: 0, dateObj: d };
    }

    filteredLeads.forEach((lead) => {
      let leadDate: Date | null = null;
      if (lead.createdAt?.seconds) {
        leadDate = new Date(lead.createdAt.seconds * 1000);
      } else if (lead.date) {
        const parts = lead.date.split('/');
        if (parts.length === 3) {
          leadDate = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
        }
      }

      if (leadDate && !isNaN(leadDate.getTime())) {
        const key = `${String(leadDate.getDate()).padStart(2, '0')}/${String(leadDate.getMonth() + 1).padStart(2, '0')}`;
        if (daysMap[key]) {
          daysMap[key].requests += 1;
        } else {
          daysMap[key] = { day: key, requests: 1, dateObj: leadDate };
        }
      } else {
        const todayKey = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}`;
        if (daysMap[todayKey]) {
          daysMap[todayKey].requests += 1;
        }
      }
    });

    return Object.values(daysMap).sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime());
  }, [filteredLeads, timeRange]);

  // Process top requested services & topics strictly from real data
  const serviceDistributionData = useMemo(() => {
    const serviceCounts: Record<string, number> = {};

    filteredLeads.forEach((lead) => {
      if (lead.services && Array.isArray(lead.services)) {
        lead.services.forEach((s) => {
          if (s) serviceCounts[s] = (serviceCounts[s] || 0) + 1;
        });
      }
      if (lead.topic) {
        serviceCounts[lead.topic] = (serviceCounts[lead.topic] || 0) + 1;
      }
    });

    return Object.entries(serviceCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [filteredLeads]);

  // Process status distribution strictly from real data
  const statusDistributionData = useMemo(() => {
    const newCount = filteredLeads.filter((l) => l.status === 'new').length;
    const contactedCount = filteredLeads.filter((l) => l.status === 'contacted').length;
    const completedCount = filteredLeads.filter((l) => l.status === 'completed').length;

    return [
      { name: 'New', value: newCount, color: '#ef4444' },
      { name: 'Contacted', value: contactedCount, color: '#f59e0b' },
      { name: 'Completed', value: completedCount, color: '#10b981' },
    ].filter((item) => item.value > 0);
  }, [filteredLeads]);

  const topService = serviceDistributionData[0]?.name || 'None Yet';
  const newLeadsCount = leads.filter((l) => l.status === 'new').length;
  const completedLeadsCount = leads.filter((l) => l.status === 'completed').length;

  return (
    <div className="space-y-6 mb-8">
      {/* Control Bar: Time Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-neutral-950 border border-neutral-800">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-red-500" />
          <span className="text-xs font-bold text-white">Analytics Timeframe:</span>
        </div>

        <div className="flex items-center gap-1.5 bg-neutral-900 p-1 rounded-xl border border-neutral-800">
          <button
            onClick={() => setTimeRange('7d')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              timeRange === '7d'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Last 7 Days
          </button>
          <button
            onClick={() => setTimeRange('30d')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              timeRange === '30d'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Last 30 Days
          </button>
          <button
            onClick={() => setTimeRange('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              timeRange === 'all'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            All Time
          </button>
        </div>
      </div>

      {/* Metric Cards Header */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-950/80 border border-red-800/80 flex items-center justify-center text-red-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-neutral-400 font-medium">Total Inquiries</p>
            <p className="text-xl font-extrabold text-white">{leads.length}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-950/80 border border-amber-800/80 flex items-center justify-center text-amber-400">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-neutral-400 font-medium">New Unprocessed Leads</p>
            <p className="text-xl font-extrabold text-amber-400">{newLeadsCount}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-800/80 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-neutral-400 font-medium">Completed Projects</p>
            <p className="text-xl font-extrabold text-emerald-400">{completedLeadsCount}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-950/80 border border-blue-800/80 flex items-center justify-center text-blue-400">
            <Award className="w-5 h-5" />
          </div>
          <div className="overflow-hidden">
            <p className="text-[11px] text-neutral-400 font-medium">Top Requested Service</p>
            <p className="text-xs font-bold text-white truncate max-w-[130px]" title={topService}>
              {topService}
            </p>
          </div>
        </div>
      </div>

      {/* Monthly Lead Requests & Conversion Rates Chart */}
      <MonthlyLeadConversionChart leads={leads} />

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Request Volume (Area Chart) */}
        <div className="p-5 rounded-2xl bg-neutral-950 border border-neutral-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-red-500" />
              <h4 className="text-sm font-bold text-white">Daily Inquiry Volume</h4>
            </div>
            <span className="text-[10px] text-neutral-400 bg-neutral-900 px-2 py-1 rounded-md flex items-center gap-1">
              <Calendar className="w-3 h-3 text-red-400" />
              {timeRange === '7d' ? 'Last 7 Days' : timeRange === '30d' ? 'Last 30 Days' : 'All Time'}
            </span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyVolumeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRequestsReal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis dataKey="day" stroke="#737373" fontSize={10} tickLine={false} />
                <YAxis stroke="#737373" fontSize={10} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#171717',
                    borderColor: '#404040',
                    borderRadius: '0.75rem',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [`${val} requests`, 'Count']}
                  labelFormatter={(label) => `Date: ${label}`}
                />
                <Area
                  type="monotone"
                  dataKey="requests"
                  name="Requests"
                  stroke="#ef4444"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorRequestsReal)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Requested Services (Bar Chart) */}
        <div className="p-5 rounded-2xl bg-neutral-950 border border-neutral-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-red-500" />
              <h4 className="text-sm font-bold text-white">Most Requested Services</h4>
            </div>
            <span className="text-[10px] text-neutral-400 bg-neutral-900 px-2 py-1 rounded-md">
              Real Database Analytics
            </span>
          </div>

          <div className="h-60 w-full">
            {serviceDistributionData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={serviceDistributionData}
                  layout="vertical"
                  margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" horizontal={false} />
                  <XAxis type="number" stroke="#737373" fontSize={10} tickLine={false} allowDecimals={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    stroke="#d4d4d4"
                    fontSize={10}
                    tickLine={false}
                    width={110}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#171717',
                      borderColor: '#404040',
                      borderRadius: '0.75rem',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(val: any) => [`${val} inquiries`, 'Interest']}
                  />
                  <Bar dataKey="count" name="Requests" fill="#ef4444" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-center text-xs text-neutral-500 p-6">
                No inquiries submitted yet to populate this chart.
              </div>
            )}
          </div>
        </div>

        {/* Status Distribution Donut Chart */}
        <div className="p-5 rounded-2xl bg-neutral-950 border border-neutral-800 lg:col-span-2 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="md:w-1/3 space-y-2">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-red-500" />
              Lead Status Breakdown
            </h4>
            <p className="text-xs text-neutral-400">
              Reflects the distribution of customer leads across stages (New, Contacted, Completed) in Firestore.
            </p>
          </div>

          <div className="h-52 w-full md:w-2/3">
            {statusDistributionData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDistributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#171717',
                      borderColor: '#404040',
                      borderRadius: '0.75rem',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(val: any) => [`${val} leads`, 'Count']}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-center text-xs text-neutral-500 p-6">
                No lead statuses recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

