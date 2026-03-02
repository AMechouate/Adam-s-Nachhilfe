import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import {
  format,
  parseISO,
  startOfMonth,
  endOfMonth,
  eachWeekOfInterval,
  startOfWeek,
  endOfWeek,
  subMonths,
  isWithinInterval,
  eachMonthOfInterval,
  subYears,
} from 'date-fns';
import { de } from 'date-fns/locale';
import { Euro, TrendingUp, TrendingDown, PiggyBank, Download } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatCurrency,
  calculateStats,
  filterAppointmentsByRange,
} from '../utils/helpers';
import StatCard from '../components/StatCard';
import { exportData } from '../utils/storage';

const PIE_COLORS = ['#10b981', '#ef4444'];
const SUBJECT_PIE_COLORS = ['#6366f1', '#a855f7', '#f59e0b', '#06b6d4'];

export default function Finances() {
  const { appointments } = useApp();
  const [period, setPeriod] = useState('month');

  const today = new Date();
  const allStats = calculateStats(appointments);

  const currentMonthRange = useMemo(
    () => ({ start: startOfMonth(today), end: endOfMonth(today) }),
    []
  );
  const lastMonthRange = useMemo(
    () => ({
      start: startOfMonth(subMonths(today, 1)),
      end: endOfMonth(subMonths(today, 1)),
    }),
    []
  );

  const currentMonthStats = calculateStats(
    filterAppointmentsByRange(appointments, currentMonthRange.start, currentMonthRange.end)
  );
  const lastMonthStats = calculateStats(
    filterAppointmentsByRange(appointments, lastMonthRange.start, lastMonthRange.end)
  );

  const monthDiff = currentMonthStats.totalEarned - lastMonthStats.totalEarned;

  const weeklyData = useMemo(() => {
    const monthStart = startOfMonth(today);
    const monthEnd = endOfMonth(today);
    const weeks = eachWeekOfInterval({ start: monthStart, end: monthEnd }, { weekStartsOn: 1 });

    return weeks.map((weekStart, i) => {
      const wEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
      const weekApts = filterAppointmentsByRange(appointments, weekStart, wEnd);
      const stats = calculateStats(weekApts);
      return {
        name: `KW ${i + 1}`,
        Einnahmen: stats.totalEarned,
        Offen: stats.totalOpen,
        Termine: stats.total,
      };
    });
  }, [appointments]);

  const monthlyData = useMemo(() => {
    const yearAgo = subYears(today, 1);
    const months = eachMonthOfInterval({ start: yearAgo, end: today });

    return months.map((m) => {
      const mStart = startOfMonth(m);
      const mEnd = endOfMonth(m);
      const monthApts = filterAppointmentsByRange(appointments, mStart, mEnd);
      const stats = calculateStats(monthApts);
      return {
        name: format(m, 'MMM yy', { locale: de }),
        Einnahmen: stats.totalEarned,
        Offen: stats.totalOpen,
        Termine: stats.total,
      };
    });
  }, [appointments]);

  const paymentPieData = useMemo(
    () => [
      { name: 'Bezahlt', value: allStats.totalEarned },
      { name: 'Offen', value: allStats.totalOpen },
    ],
    [allStats]
  );

  const subjectData = useMemo(() => {
    const map = {};
    appointments.forEach((a) => {
      if (!map[a.subject]) map[a.subject] = { count: 0, revenue: 0 };
      map[a.subject].count++;
      map[a.subject].revenue += a.price;
    });
    return Object.entries(map).map(([name, { count, revenue }]) => ({
      name,
      value: revenue,
      count,
    }));
  }, [appointments]);

  const chartData = period === 'month' ? monthlyData : weeklyData;

  function handleExport() {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nachhilfe-backup-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const avgPerAppointment =
    allStats.total > 0 ? allStats.totalRevenue / allStats.total : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Finanzen</h1>
          <p className="text-slate-500 text-sm mt-1">
            Detaillierte Finanzübersicht
          </p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 border border-slate-300 px-4 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <Download className="w-4 h-4" />
          Daten exportieren
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Euro}
          label="Gesamteinnahmen"
          value={formatCurrency(allStats.totalEarned)}
          subtext={`${allStats.paid} bezahlte Termine`}
          color="success"
        />
        <StatCard
          icon={TrendingUp}
          label="Dieser Monat"
          value={formatCurrency(currentMonthStats.totalEarned)}
          subtext={`${monthDiff >= 0 ? '+' : ''}${formatCurrency(monthDiff)} vs. letzter Monat`}
          color="primary"
        />
        <StatCard
          icon={TrendingDown}
          label="Offene Beträge"
          value={formatCurrency(allStats.totalOpen)}
          subtext={`${allStats.unpaid} offene Termine`}
          color="danger"
        />
        <StatCard
          icon={PiggyBank}
          label="Durchschnitt / Termin"
          value={formatCurrency(avgPerAppointment)}
          subtext={`${allStats.total} Termine gesamt`}
          color="warning"
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-base font-semibold text-slate-900">Einnahmen-Übersicht</h2>
          <div className="flex bg-slate-100 rounded-lg p-0.5">
            <button
              onClick={() => setPeriod('week')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                period === 'week'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Wöchentlich
            </button>
            <button
              onClick={() => setPeriod('month')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                period === 'month'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Monatlich
            </button>
          </div>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  fontSize: '13px',
                }}
                formatter={(value) => formatCurrency(value)}
              />
              <Bar dataKey="Einnahmen" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Offen" fill="#fca5a5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Zahlungsstatus</h2>
          {allStats.total === 0 ? (
            <p className="text-sm text-slate-400 text-center py-12">Noch keine Daten</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {paymentPieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Einnahmen nach Fach</h2>
          {subjectData.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-12">Noch keine Daten</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={subjectData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {subjectData.map((_, i) => (
                      <Cell key={i} fill={SUBJECT_PIE_COLORS[i % SUBJECT_PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Termine-Verlauf (12 Monate)</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  fontSize: '13px',
                }}
              />
              <Line
                type="monotone"
                dataKey="Termine"
                stroke="#6366f1"
                strokeWidth={2}
                dot={{ r: 4, fill: '#6366f1' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
