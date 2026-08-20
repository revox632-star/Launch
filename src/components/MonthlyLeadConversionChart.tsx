import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { LeadSubmission } from '../hooks/useFirebaseData';
import { useLanguage } from '../context/LanguageContext';
import { BarChart2, TrendingUp, CheckCircle, Percent, Calendar, Sparkles } from 'lucide-react';

interface MonthlyLeadConversionChartProps {
  leads: LeadSubmission[];
}

export const MonthlyLeadConversionChart: React.FC<MonthlyLeadConversionChartProps> = ({ leads }) => {
  const { lang } = useLanguage();
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  // Aggregate monthly data (Requests & Conversion Rate)
  const monthlyData = useMemo(() => {
    const monthsAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    // Default base structure for 12 months
    const monthlyStats = Array.from({ length: 12 }, (_, i) => ({
      monthIndex: i,
      monthName: lang === 'ar' ? monthsAr[i] : monthsEn[i],
      totalRequests: 0,
      convertedLeads: 0,
      conversionRate: 0,
    }));

    // Process actual leads
    leads.forEach((lead) => {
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
        if (leadDate.getFullYear() === selectedYear) {
          const monthIdx = leadDate.getMonth();
          monthlyStats[monthIdx].totalRequests += 1;
          if (lead.status === 'completed' || lead.status === 'in_progress' || lead.status === 'proposal') {
            monthlyStats[monthIdx].convertedLeads += 1;
          }
        }
      } else {
        // Fallback to current month if no valid date
        const currentMonthIdx = new Date().getMonth();
        monthlyStats[currentMonthIdx].totalRequests += 1;
        if (lead.status === 'completed' || lead.status === 'in_progress' || lead.status === 'proposal') {
          monthlyStats[currentMonthIdx].convertedLeads += 1;
        }
      }
    });

    return monthlyStats.map((item) => {
      const requests = item.totalRequests;
      const converted = item.convertedLeads;
      const rate = requests > 0 ? Math.round((converted / requests) * 100) : 0;

      return {
        month: item.monthName,
        requests,
        converted,
        conversionRate: rate,
      };
    });
  }, [leads, selectedYear, lang]);

  // Overall KPI Calculations
  const totalYearRequests = useMemo(() => monthlyData.reduce((acc, m) => acc + m.requests, 0), [monthlyData]);
  const totalYearConverted = useMemo(() => monthlyData.reduce((acc, m) => acc + m.converted, 0), [monthlyData]);
  const avgConversionRate = useMemo(() => {
    return totalYearRequests > 0 ? Math.round((totalYearConverted / totalYearRequests) * 100) : 0;
  }, [totalYearRequests, totalYearConverted]);

  const peakMonth = useMemo(() => {
    return [...monthlyData].sort((a, b) => b.requests - a.requests)[0];
  }, [monthlyData]);

  return (
    <div className="p-6 rounded-3xl bg-neutral-900/90 border border-neutral-800 shadow-2xl space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800/80">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/80 border border-red-800/60 text-red-400 text-xs font-bold mb-1">
            <BarChart2 className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'تحليلات المبيعات والتحويل' : 'Conversion & Demand Analytics'}</span>
          </div>
          <h3 className="text-lg font-black text-white flex items-center gap-2">
            {lang === 'ar' ? 'معدل الطلبات الشهري ونسبة التحويل' : 'Monthly Lead Requests & Conversion Rates'}
          </h3>
          <p className="text-xs text-neutral-400 mt-0.5">
            {lang === 'ar'
              ? 'متابعة أداء العروض والتحويلات للطلبات عبر شهور السنة'
              : 'Tracking monthly lead acquisition volume alongside deal closing percentages'}
          </p>
        </div>

        {/* Year Selector */}
        <div className="flex items-center gap-2 bg-neutral-950 p-1.5 rounded-2xl border border-neutral-800">
          <Calendar className="w-4 h-4 text-red-500 ml-2 rtl:mr-2 rtl:ml-0" />
          {[2026, 2025].map((year) => (
            <button
              key={year}
              onClick={() => setSelectedYear(year)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedYear === year
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {year}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Metric Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-neutral-950/80 border border-neutral-800/80">
          <div className="flex items-center justify-between text-neutral-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {lang === 'ar' ? 'إجمالي الطلبات' : 'Total Requests'}
            </span>
            <TrendingUp className="w-4 h-4 text-red-500" />
          </div>
          <p className="text-2xl font-black text-white">{totalYearRequests}</p>
          <span className="text-[10px] text-neutral-500">{lang === 'ar' ? 'طلب مسجل' : 'Inquiries'}</span>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-950/80 border border-neutral-800/80">
          <div className="flex items-center justify-between text-neutral-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {lang === 'ar' ? 'الصفقات المحولة' : 'Converted Deals'}
            </span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400">{totalYearConverted}</p>
          <span className="text-[10px] text-emerald-500/80">{lang === 'ar' ? 'مشروع جاري/مكتمل' : 'Approved Projects'}</span>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-950/80 border border-neutral-800/80">
          <div className="flex items-center justify-between text-neutral-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {lang === 'ar' ? 'متوسط نسبة التحويل' : 'Avg Conversion Rate'}
            </span>
            <Percent className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-amber-400">{avgConversionRate}%</p>
          <span className="text-[10px] text-amber-500/80">{lang === 'ar' ? 'معدل النجاح السنوي' : 'Annual Close Rate'}</span>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-950/80 border border-neutral-800/80">
          <div className="flex items-center justify-between text-neutral-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {lang === 'ar' ? 'الشهر الأعلى نمواً' : 'Peak Month'}
            </span>
            <Sparkles className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-xl font-black text-white truncate">{peakMonth?.month || 'N/A'}</p>
          <span className="text-[10px] text-blue-400">{peakMonth?.requests || 0} {lang === 'ar' ? 'طلب' : 'requests'}</span>
        </div>
      </div>

      {/* Main Recharts Composed Chart */}
      <div className="h-80 w-full pt-4">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={monthlyData} margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
            <defs>
              <linearGradient id="leadBarGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ef4444" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#991b1b" stopOpacity={0.4} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
            <XAxis dataKey="month" stroke="#a3a3a3" fontSize={11} tickLine={false} />
            <YAxis
              yAxisId="left"
              stroke="#ef4444"
              fontSize={11}
              tickLine={false}
              allowDecimals={false}
              label={{
                value: lang === 'ar' ? 'عدد الطلبات' : 'Lead Requests',
                angle: -90,
                position: 'insideLeft',
                style: { fill: '#ef4444', fontSize: '10px', fontWeight: 'bold' },
              }}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              stroke="#10b981"
              fontSize={11}
              tickLine={false}
              domain={[0, 100]}
              unit="%"
              label={{
                value: lang === 'ar' ? 'نسبة التحويل %' : 'Conversion Rate %',
                angle: 90,
                position: 'insideRight',
                style: { fill: '#10b981', fontSize: '10px', fontWeight: 'bold' },
              }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0a0a0a',
                borderColor: '#404040',
                borderRadius: '1rem',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
                color: '#fff',
                fontSize: '12px',
                padding: '12px',
              }}
              formatter={(value: any, name: any) => {
                if (name === (lang === 'ar' ? 'عدد الطلبات' : 'Lead Requests')) {
                  return [`${value} ${lang === 'ar' ? 'طلب' : 'leads'}`, name];
                }
                if (name === (lang === 'ar' ? 'الصفقات المحولة' : 'Converted Deals')) {
                  return [`${value} ${lang === 'ar' ? 'صفقة' : 'deals'}`, name];
                }
                if (name === (lang === 'ar' ? 'نسبة التحويل (%)' : 'Conversion Rate (%)')) {
                  return [`${value}%`, name];
                }
                return [value, name];
              }}
              labelFormatter={(label) => `${lang === 'ar' ? 'الشهر' : 'Month'}: ${label}`}
            />
            <Legend
              verticalAlign="top"
              height={36}
              wrapperStyle={{ fontSize: '12px', paddingTop: '0px' }}
            />
            <Bar
              yAxisId="left"
              dataKey="requests"
              name={lang === 'ar' ? 'عدد الطلبات' : 'Lead Requests'}
              fill="url(#leadBarGradient)"
              radius={[6, 6, 0, 0]}
              barSize={24}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="conversionRate"
              name={lang === 'ar' ? 'نسبة التحويل (%)' : 'Conversion Rate (%)'}
              stroke="#10b981"
              strokeWidth={3}
              dot={{ fill: '#10b981', r: 5, strokeWidth: 2, stroke: '#0a0a0a' }}
              activeDot={{ r: 8, stroke: '#10b981', strokeWidth: 2, fill: '#fff' }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
