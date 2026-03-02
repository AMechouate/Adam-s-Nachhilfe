import { useState, useMemo } from 'react';
import { Plus, Search, Filter, Pencil, Trash2, ArrowUpDown } from 'lucide-react';
import { parseISO, compareDesc, compareAsc } from 'date-fns';
import { useApp } from '../context/AppContext';
import { formatDate, formatCurrency, SUBJECT_COLORS, SUBJECTS } from '../utils/helpers';
import AppointmentModal from '../components/AppointmentModal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Appointments() {
  const { appointments, students, deleteAppointment, togglePaid } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editAppointment, setEditAppointment] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [search, setSearch] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterPaid, setFilterPaid] = useState('');
  const [sortDir, setSortDir] = useState('desc');

  function getStudentName(id) {
    return students.find((s) => s.id === id)?.name || 'Unbekannt';
  }

  const filtered = useMemo(() => {
    let result = [...appointments];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (a) =>
          getStudentName(a.studentId).toLowerCase().includes(q) ||
          a.subject.toLowerCase().includes(q) ||
          a.notes?.toLowerCase().includes(q)
      );
    }

    if (filterSubject) {
      result = result.filter((a) => a.subject === filterSubject);
    }

    if (filterPaid === 'paid') {
      result = result.filter((a) => a.paid);
    } else if (filterPaid === 'unpaid') {
      result = result.filter((a) => !a.paid);
    }

    result.sort((a, b) =>
      sortDir === 'desc'
        ? compareDesc(parseISO(a.date), parseISO(b.date))
        : compareAsc(parseISO(a.date), parseISO(b.date))
    );

    return result;
  }, [appointments, search, filterSubject, filterPaid, sortDir]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Termine</h1>
          <p className="text-slate-500 text-sm mt-1">
            {appointments.length} Termine verwalten
          </p>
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

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Suchen..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary outline-none"
            >
              <option value="">Alle Fächer</option>
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              value={filterPaid}
              onChange={(e) => setFilterPaid(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary outline-none"
            >
              <option value="">Alle Status</option>
              <option value="paid">Bezahlt</option>
              <option value="unpaid">Offen</option>
            </select>
            <button
              onClick={() => setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
              className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              title="Sortierung ändern"
            >
              <ArrowUpDown className="w-4 h-4 text-slate-600" />
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-12">
            Keine Termine gefunden
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-3 font-medium text-slate-500">Datum</th>
                  <th className="text-left py-3 px-3 font-medium text-slate-500">Schüler</th>
                  <th className="text-left py-3 px-3 font-medium text-slate-500">Fach</th>
                  <th className="text-left py-3 px-3 font-medium text-slate-500">Zeit</th>
                  <th className="text-right py-3 px-3 font-medium text-slate-500">Preis</th>
                  <th className="text-center py-3 px-3 font-medium text-slate-500">Status</th>
                  <th className="text-right py-3 px-3 font-medium text-slate-500">Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((apt) => {
                  const colors = SUBJECT_COLORS[apt.subject] || SUBJECT_COLORS.Mathematik;
                  return (
                    <tr
                      key={apt.id}
                      className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3 px-3 font-medium">{formatDate(apt.date)}</td>
                      <td className="py-3 px-3">{getStudentName(apt.studentId)}</td>
                      <td className="py-3 px-3">
                        <span className={`text-xs px-2 py-1 rounded-full ${colors.bg} ${colors.text}`}>
                          {apt.subject}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-500">
                        {apt.startTime} – {apt.endTime}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold">
                        {formatCurrency(apt.price)}
                      </td>
                      <td className="py-3 px-3 text-center">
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
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setEditAppointment(apt);
                              setShowModal(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setConfirmDelete(apt)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <AppointmentModal
          appointment={editAppointment}
          onClose={() => {
            setShowModal(false);
            setEditAppointment(null);
          }}
        />
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="Termin löschen"
          message={`Möchtest du den Termin mit ${getStudentName(confirmDelete.studentId)} am ${formatDate(confirmDelete.date)} wirklich löschen?`}
          onConfirm={() => {
            deleteAppointment(confirmDelete.id);
            setConfirmDelete(null);
          }}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}
