import { useState, useMemo } from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
  parseISO,
} from 'date-fns';
import { de } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBJECT_COLORS } from '../utils/helpers';
import AppointmentModal from '../components/AppointmentModal';

export default function CalendarView() {
  const { appointments, students, togglePaid } = useApp();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editAppointment, setEditAppointment] = useState(null);

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
    return eachDayOfInterval({ start: calStart, end: calEnd });
  }, [currentMonth]);

  const appointmentsByDate = useMemo(() => {
    const map = {};
    appointments.forEach((apt) => {
      if (!map[apt.date]) map[apt.date] = [];
      map[apt.date].push(apt);
    });
    return map;
  }, [appointments]);

  function getStudentName(id) {
    return students.find((s) => s.id === id)?.name || 'Unbekannt';
  }

  const selectedDayAppointments = useMemo(() => {
    if (!selectedDate) return [];
    const key = format(selectedDate, 'yyyy-MM-dd');
    return (appointmentsByDate[key] || []).sort((a, b) =>
      a.startTime.localeCompare(b.startTime)
    );
  }, [selectedDate, appointmentsByDate]);

  const weekDays = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kalender</h1>
          <p className="text-slate-500 text-sm mt-1">Übersicht aller Termine</p>
        </div>
        <button
          onClick={() => {
            setEditAppointment(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors"
        >
          <Plus className="w-4 h-4" />
          Neuer Termin
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <button
            onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-slate-600" />
          </button>
          <h2 className="text-lg font-semibold text-slate-900">
            {format(currentMonth, 'MMMM yyyy', { locale: de })}
          </h2>
          <button
            onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        <div className="grid grid-cols-7">
          {weekDays.map((day) => (
            <div
              key={day}
              className="px-2 py-2 text-xs font-medium text-slate-500 text-center border-b border-slate-100"
            >
              {day}
            </div>
          ))}

          {calendarDays.map((day) => {
            const key = format(day, 'yyyy-MM-dd');
            const dayAppointments = appointmentsByDate[key] || [];
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isSelected = selectedDate && isSameDay(day, selectedDate);

            return (
              <div
                key={key}
                onClick={() => setSelectedDate(day)}
                className={`min-h-[80px] lg:min-h-[100px] p-1.5 border-b border-r border-slate-100 cursor-pointer transition-colors ${
                  isCurrentMonth ? 'bg-white' : 'bg-slate-50/50'
                } ${isSelected ? 'ring-2 ring-primary ring-inset' : ''} hover:bg-slate-50`}
              >
                <span
                  className={`inline-flex items-center justify-center w-7 h-7 text-xs font-medium rounded-full ${
                    isToday(day)
                      ? 'bg-primary text-white'
                      : isCurrentMonth
                      ? 'text-slate-900'
                      : 'text-slate-400'
                  }`}
                >
                  {format(day, 'd')}
                </span>
                <div className="mt-0.5 space-y-0.5">
                  {dayAppointments.slice(0, 3).map((apt) => {
                    const colors = SUBJECT_COLORS[apt.subject] || SUBJECT_COLORS.Mathematik;
                    return (
                      <div
                        key={apt.id}
                        className={`text-[10px] lg:text-xs px-1.5 py-0.5 rounded truncate ${colors.bg} ${colors.text}`}
                      >
                        <span className="hidden lg:inline">{apt.startTime} </span>
                        {getStudentName(apt.studentId)}
                      </div>
                    );
                  })}
                  {dayAppointments.length > 3 && (
                    <span className="text-[10px] text-slate-400 px-1.5">
                      +{dayAppointments.length - 3} mehr
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedDate && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-slate-900">
              {format(selectedDate, 'EEEE, dd. MMMM yyyy', { locale: de })}
            </h3>
            <button
              onClick={() => {
                setEditAppointment(null);
                setShowModal(true);
              }}
              className="text-sm text-primary hover:text-primary-dark font-medium"
            >
              + Termin hinzufügen
            </button>
          </div>

          {selectedDayAppointments.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">
              Keine Termine an diesem Tag
            </p>
          ) : (
            <div className="space-y-3">
              {selectedDayAppointments.map((apt) => {
                const colors = SUBJECT_COLORS[apt.subject] || SUBJECT_COLORS.Mathematik;
                return (
                  <div
                    key={apt.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
                  >
                    <div className={`w-2 h-8 rounded-full ${colors.dot}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900">
                        {getStudentName(apt.studentId)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {apt.startTime} – {apt.endTime} · {apt.subject}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">
                        {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(apt.price)}
                      </span>
                      <button
                        onClick={() => togglePaid(apt.id)}
                        className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${
                          apt.paid
                            ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                            : 'bg-red-100 text-red-700 hover:bg-red-200'
                        }`}
                      >
                        {apt.paid ? 'Bezahlt' : 'Offen'}
                      </button>
                      <button
                        onClick={() => {
                          setEditAppointment(apt);
                          setShowModal(true);
                        }}
                        className="text-xs text-slate-500 hover:text-primary font-medium"
                      >
                        Bearbeiten
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {showModal && (
        <AppointmentModal
          appointment={editAppointment}
          defaultDate={selectedDate ? format(selectedDate, 'yyyy-MM-dd') : undefined}
          onClose={() => {
            setShowModal(false);
            setEditAppointment(null);
          }}
        />
      )}
    </div>
  );
}
