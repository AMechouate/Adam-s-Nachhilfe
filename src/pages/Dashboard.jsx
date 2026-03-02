import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  formatCurrency,
  formatDate,
  getWeekRange,
  getMonthRange,
  filterAppointmentsByRange,
  calculateStats,
  SUBJECT_COLORS,
} from '../utils/helpers';
import StatCard from '../components/StatCard';
import {
  Euro,
  CalendarDays,
  CheckCircle2,
  Clock,
  TrendingUp,
  Users,
} from 'lucide-react';
import { parseISO, isToday, isFuture, compareAsc } from 'date-fns';

export default function Dashboard() {
  const { appointments, students } = useApp();

  const today = new Date();
  const weekRange = getWeekRange(today);
  const monthRange = getMonthRange(today);

  const weekAppointments = useMemo(
    () => filterAppointmentsByRange(appointments, weekRange.start, weekRange.end),
    [appointments, weekRange.start, weekRange.end]
  );

  const monthAppointments = useMemo(
    () => filterAppointmentsByRange(appointments, monthRange.start, monthRange.end),
    [appointments, monthRange.start, monthRange.end]
  );

  const weekStats = calculateStats(weekAppointments);
  const monthStats = calculateStats(monthAppointments);
  const allStats = calculateStats(appointments);

  const todaysAppointments = useMemo(
    () =>
      appointments
        .filter((a) => isToday(parseISO(a.date)))
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [appointments]
  );

  const upcomingAppointments = useMemo(
    () =>
      appointments
        .filter((a) => isFuture(parseISO(a.date)) && !isToday(parseISO(a.date)))
        .sort((a, b) => compareAsc(parseISO(a.date), parseISO(b.date)))
        .slice(0, 5),
    [appointments]
  );

  const unpaidAppointments = useMemo(
    () => appointments.filter((a) => !a.paid).sort((a, b) => compareAsc(parseISO(a.date), parseISO(b.date))),
    [appointments]
  );

  function getStudentName(id) {
    return students.find((s) => s.id === id)?.name || 'Unbekannt';
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">
          Willkommen zurück, Adam! Hier ist deine Übersicht.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Euro}
          label="Einnahmen diese Woche"
          value={formatCurrency(weekStats.totalEarned)}
          subtext={`${weekStats.paid} von ${weekStats.total} bezahlt`}
          color="success"
        />
        <StatCard
          icon={TrendingUp}
          label="Einnahmen diesen Monat"
          value={formatCurrency(monthStats.totalEarned)}
          subtext={`${monthStats.total} Termine`}
          color="primary"
        />
        <StatCard
          icon={Clock}
          label="Offene Zahlungen"
          value={formatCurrency(allStats.totalOpen)}
          subtext={`${allStats.unpaid} unbezahlt`}
          color="danger"
        />
        <StatCard
          icon={Users}
          label="Aktive Schüler"
          value={students.length}
          subtext={`${allStats.total} Termine gesamt`}
          color="blue"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-primary" />
            Heutige Termine ({todaysAppointments.length})
          </h2>
          {todaysAppointments.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">
              Keine Termine heute
            </p>
          ) : (
            <div className="space-y-3">
              {todaysAppointments.map((apt) => {
                const colors = SUBJECT_COLORS[apt.subject] || SUBJECT_COLORS.Mathematik;
                return (
                  <div
                    key={apt.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
                  >
                    <div className={`w-2 h-2 rounded-full ${colors.dot}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {getStudentName(apt.studentId)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {apt.startTime} – {apt.endTime} · {apt.subject}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{formatCurrency(apt.price)}</p>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          apt.paid
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {apt.paid ? 'Bezahlt' : 'Offen'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-500" />
            Offene Zahlungen ({unpaidAppointments.length})
          </h2>
          {unpaidAppointments.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">
              Alle Zahlungen erhalten!
            </p>
          ) : (
            <div className="space-y-3 max-h-80 overflow-auto">
              {unpaidAppointments.slice(0, 10).map((apt) => (
                <div
                  key={apt.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-red-50/50"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {getStudentName(apt.studentId)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDate(apt.date)} · {apt.subject}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-red-600">
                    {formatCurrency(apt.price)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {upcomingAppointments.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            Nächste Termine
          </h2>
          <div className="space-y-3">
            {upcomingAppointments.map((apt) => {
              const colors = SUBJECT_COLORS[apt.subject] || SUBJECT_COLORS.Mathematik;
              return (
                <div
                  key={apt.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-slate-50"
                >
                  <div className={`w-2 h-2 rounded-full ${colors.dot}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {getStudentName(apt.studentId)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDate(apt.date)} · {apt.startTime} – {apt.endTime} · {apt.subject}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">{formatCurrency(apt.price)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
