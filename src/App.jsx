import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import CalendarView from './pages/CalendarView';
import Appointments from './pages/Appointments';
import Students from './pages/Students';
import Finances from './pages/Finances';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="kalender" element={<CalendarView />} />
            <Route path="termine" element={<Appointments />} />
            <Route path="schueler" element={<Students />} />
            <Route path="finanzen" element={<Finances />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
