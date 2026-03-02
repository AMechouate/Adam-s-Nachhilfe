const STORAGE_KEYS = {
  STUDENTS: 'nachhilfe_students',
  APPOINTMENTS: 'nachhilfe_appointments',
};

export function loadStudents() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveStudents(students) {
  localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
}

export function loadAppointments() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.APPOINTMENTS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveAppointments(appointments) {
  localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
}

export function exportData() {
  return JSON.stringify({
    students: loadStudents(),
    appointments: loadAppointments(),
    exportedAt: new Date().toISOString(),
  }, null, 2);
}

export function importData(jsonString) {
  const data = JSON.parse(jsonString);
  if (data.students) saveStudents(data.students);
  if (data.appointments) saveAppointments(data.appointments);
  return data;
}
