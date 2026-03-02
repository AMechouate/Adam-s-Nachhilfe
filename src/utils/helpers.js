import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  isWithinInterval,
  parseISO,
} from 'date-fns';
import { de } from 'date-fns/locale';

export function formatDate(date, fmt = 'dd.MM.yyyy') {
  return format(typeof date === 'string' ? parseISO(date) : date, fmt, { locale: de });
}

export function formatTime(date) {
  return format(typeof date === 'string' ? parseISO(date) : date, 'HH:mm', { locale: de });
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
}

export function getWeekRange(date) {
  return {
    start: startOfWeek(date, { weekStartsOn: 1 }),
    end: endOfWeek(date, { weekStartsOn: 1 }),
  };
}

export function getMonthRange(date) {
  return {
    start: startOfMonth(date),
    end: endOfMonth(date),
  };
}

export function filterAppointmentsByRange(appointments, start, end) {
  return appointments.filter((apt) => {
    const aptDate = parseISO(apt.date);
    return isWithinInterval(aptDate, { start, end });
  });
}

export function calculateStats(appointments) {
  const total = appointments.length;
  const paid = appointments.filter((a) => a.paid).length;
  const unpaid = total - paid;
  const totalEarned = appointments
    .filter((a) => a.paid)
    .reduce((sum, a) => sum + a.price, 0);
  const totalOpen = appointments
    .filter((a) => !a.paid)
    .reduce((sum, a) => sum + a.price, 0);
  const totalRevenue = appointments.reduce((sum, a) => sum + a.price, 0);

  return { total, paid, unpaid, totalEarned, totalOpen, totalRevenue };
}

export function generateId() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export const SUBJECTS = ['Mathematik', 'Informatik'];

export const SUBJECT_COLORS = {
  Mathematik: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500' },
  Informatik: { bg: 'bg-purple-100', text: 'text-purple-700', dot: 'bg-purple-500' },
};
