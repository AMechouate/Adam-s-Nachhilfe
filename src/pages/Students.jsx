import { useState, useMemo } from 'react';
import { Plus, Search, Pencil, Trash2, Mail, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBJECT_COLORS, formatCurrency, calculateStats } from '../utils/helpers';
import StudentModal from '../components/StudentModal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Students() {
  const { students, appointments, deleteStudent } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [search, setSearch] = useState('');

  const studentsWithStats = useMemo(() => {
    return students.map((student) => {
      const studentAppointments = appointments.filter((a) => a.studentId === student.id);
      const stats = calculateStats(studentAppointments);
      return { ...student, stats, appointmentCount: studentAppointments.length };
    });
  }, [students, appointments]);

  const filtered = useMemo(() => {
    if (!search) return studentsWithStats;
    const q = search.toLowerCase();
    return studentsWithStats.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q) ||
        s.subject?.toLowerCase().includes(q)
    );
  }, [studentsWithStats, search]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Schüler</h1>
          <p className="text-slate-500 text-sm mt-1">
            {students.length} Schüler verwalten
          </p>
        </div>
        <button
          onClick={() => {
            setEditStudent(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors"
        >
          <Plus className="w-4 h-4" />
          Neuer Schüler
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Schüler suchen..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary focus:border-primary outline-none"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-slate-400 text-sm">
            {students.length === 0
              ? 'Noch keine Schüler vorhanden. Füge deinen ersten Schüler hinzu!'
              : 'Keine Schüler gefunden'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((student) => {
            const colors = SUBJECT_COLORS[student.subject] || SUBJECT_COLORS.Mathematik;
            return (
              <div
                key={student.id}
                className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-sm">
                      {student.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .toUpperCase()
                        .slice(0, 2)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">{student.name}</h3>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${colors.bg} ${colors.text}`}
                      >
                        {student.subject}
                        {student.grade ? ` · Klasse ${student.grade}` : ''}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditStudent(student);
                        setShowModal(true);
                      }}
                      className="p-1.5 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setConfirmDelete(student)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 mb-3">
                  {student.email && (
                    <p className="flex items-center gap-2 text-xs text-slate-500">
                      <Mail className="w-3.5 h-3.5" />
                      {student.email}
                    </p>
                  )}
                  {student.phone && (
                    <p className="flex items-center gap-2 text-xs text-slate-500">
                      <Phone className="w-3.5 h-3.5" />
                      {student.phone}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-lg font-bold text-slate-900">{student.appointmentCount}</p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Termine</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-emerald-600">
                      {formatCurrency(student.stats.totalEarned)}
                    </p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Bezahlt</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-red-600">
                      {formatCurrency(student.stats.totalOpen)}
                    </p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Offen</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <StudentModal
          student={editStudent}
          onClose={() => {
            setShowModal(false);
            setEditStudent(null);
          }}
        />
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="Schüler löschen"
          message={`Möchtest du ${confirmDelete.name} wirklich löschen? Die zugehörigen Termine bleiben erhalten.`}
          onConfirm={() => {
            deleteStudent(confirmDelete.id);
            setConfirmDelete(null);
          }}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}
