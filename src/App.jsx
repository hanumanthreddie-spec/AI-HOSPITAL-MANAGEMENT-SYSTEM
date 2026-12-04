import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AppLayout from './components/layout/AppLayout';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import PatientList from './pages/admin/PatientList';
import PatientCreate from './pages/admin/PatientCreate';
import PatientView from './pages/admin/PatientView';
import DoctorList from './pages/admin/DoctorList';
import DoctorCreate from './pages/admin/DoctorCreate';
import DoctorView from './pages/admin/DoctorView';
import DepartmentList from './pages/admin/DepartmentList';
import DepartmentCreate from './pages/admin/DepartmentCreate';
import AppointmentList from './pages/admin/AppointmentList';

// Doctor Pages
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import MyAvailability from './pages/doctor/MyAvailability';
import MyPatients from './pages/doctor/MyPatients';
import PatientHistory from './pages/doctor/PatientHistory';
import ConsultationForm from './pages/doctor/ConsultationForm';

// Patient Pages
import PatientDashboard from './pages/patient/PatientDashboard';
import MyProfile from './pages/patient/MyProfile';
import BookAppointment from './pages/patient/BookAppointment';
import MyAppointments from './pages/patient/MyAppointments';
import MyHistory from './pages/patient/MyHistory';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  const hasAnyRole = allowedRoles?.some(role => user?.roles?.some(r => r.name === role));
  if (allowedRoles && !hasAnyRole) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  const isRole = (role) => user?.roles?.some(r => r.name === role);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Redirect Root */}
        <Route path="/" element={
          !isAuthenticated ? <Navigate to="/login" replace /> :
          isRole('ROLE_ADMIN') ? <Navigate to="/admin" replace /> :
          isRole('ROLE_DOCTOR') ? <Navigate to="/doctor" replace /> :
          <Navigate to="/patient" replace />
        } />

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']}><AppLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="patients" element={<PatientList />} />
          <Route path="patients/:id" element={<PatientView />} />
          <Route path="doctors" element={<DoctorList />} />
          <Route path="doctors/new" element={<DoctorCreate />} />
          <Route path="doctors/:id" element={<DoctorView />} />
          <Route path="departments" element={<DepartmentList />} />
          <Route path="departments/new" element={<DepartmentCreate />} />
          <Route path="appointments" element={<AppointmentList />} />
        </Route>

        {/* Doctor Routes */}
        <Route path="/doctor" element={<ProtectedRoute allowedRoles={['ROLE_DOCTOR']}><AppLayout /></ProtectedRoute>}>
          <Route index element={<DoctorDashboard />} />
          <Route path="availability" element={<MyAvailability />} />
          <Route path="patients" element={<MyPatients />} />
          <Route path="patients/:id/history" element={<PatientHistory />} />
          <Route path="consultation/:appointmentId" element={<ConsultationForm />} />
        </Route>

        {/* Patient Routes */}
        <Route path="/patient" element={<ProtectedRoute allowedRoles={['ROLE_PATIENT']}><AppLayout /></ProtectedRoute>}>
          <Route index element={<PatientDashboard />} />
          <Route path="profile" element={<MyProfile />} />
          <Route path="book" element={<BookAppointment />} />
          <Route path="appointments" element={<MyAppointments />} />
          <Route path="history" element={<MyHistory />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
