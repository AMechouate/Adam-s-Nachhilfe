import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import {
  loadStudents,
  saveStudents,
  loadAppointments,
  saveAppointments,
} from '../utils/storage';
import { generateId } from '../utils/helpers';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [students, setStudents] = useState(loadStudents);
  const [appointments, setAppointments] = useState(loadAppointments);

  const addStudent = useCallback((student) => {
    setStudents((prev) => {
      const updated = [...prev, { ...student, id: generateId(), createdAt: new Date().toISOString() }];
      saveStudents(updated);
      return updated;
    });
  }, []);

  const updateStudent = useCallback((id, data) => {
    setStudents((prev) => {
      const updated = prev.map((s) => (s.id === id ? { ...s, ...data } : s));
      saveStudents(updated);
      return updated;
    });
  }, []);

  const deleteStudent = useCallback((id) => {
    setStudents((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      saveStudents(updated);
      return updated;
    });
  }, []);

  const addAppointment = useCallback((appointment) => {
    setAppointments((prev) => {
      const updated = [
        ...prev,
        { ...appointment, id: generateId(), createdAt: new Date().toISOString() },
      ];
      saveAppointments(updated);
      return updated;
    });
  }, []);

  const updateAppointment = useCallback((id, data) => {
    setAppointments((prev) => {
      const updated = prev.map((a) => (a.id === id ? { ...a, ...data } : a));
      saveAppointments(updated);
      return updated;
    });
  }, []);

  const deleteAppointment = useCallback((id) => {
    setAppointments((prev) => {
      const updated = prev.filter((a) => a.id !== id);
      saveAppointments(updated);
      return updated;
    });
  }, []);

  const togglePaid = useCallback((id) => {
    setAppointments((prev) => {
      const updated = prev.map((a) => (a.id === id ? { ...a, paid: !a.paid } : a));
      saveAppointments(updated);
      return updated;
    });
  }, []);

  const value = useMemo(
    () => ({
      students,
      appointments,
      addStudent,
      updateStudent,
      deleteStudent,
      addAppointment,
      updateAppointment,
      deleteAppointment,
      togglePaid,
    }),
    [students, appointments, addStudent, updateStudent, deleteStudent, addAppointment, updateAppointment, deleteAppointment, togglePaid]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
