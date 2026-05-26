import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminProtectedRoute from "./components/AdminProtectedRoute";

// ── Auth Pages ──
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";

// ── User Pages ──
import Dashboard from "./pages/user/Dashboard";
import Services from "./pages/user/Services";
import HealthRecords from "./pages/user/HealthRecords";
import Profile from "./pages/user/Profile";
import Medicines from "./pages/user/Medicines";

// ── Admin Auth ──
import AdminLogin from "./pages/admin/AdminLogin";

// ── Admin Pages ──
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminAppointments from "./pages/admin/AdminAppointments";
import AdminServices from "./pages/admin/AdminServices";
import AdminRecords from "./pages/admin/AdminRecords";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminMedicines from "./pages/admin/AdminMedicines";
import AdminManagement from "./pages/admin/AdminManagement";
import AdminUsers from "./pages/admin/AdminUsers";

const App = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <Routes>
          {/* Auth */}
          <Route path="/" element={<Login/>}/>
          <Route path="/login" element={<Login/>}/>
          <Route path="/signup" element={<Signup/>}/>

          {/* User / Resident (Protected) */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard/></ProtectedRoute>}/>
          <Route path="/services" element={<ProtectedRoute><Services/></ProtectedRoute>}/>
          <Route path="/medicines" element={<ProtectedRoute><Medicines/></ProtectedRoute>}/>
          <Route path="/health-records" element={<ProtectedRoute><HealthRecords/></ProtectedRoute>}/>
          <Route path="/profile" element={<ProtectedRoute><Profile/></ProtectedRoute>}/>

          {/* Admin Auth */}
          <Route path="/admin/login" element={<AdminLogin/>}/>

          {/* Admin (Protected) */}
          <Route path="/admin/dashboard" element={<AdminProtectedRoute><AdminDashboard/></AdminProtectedRoute>}/>
          <Route path="/admin/users" element={<AdminProtectedRoute><AdminUsers/></AdminProtectedRoute>}/>
          <Route path="/admin/appointments" element={<AdminProtectedRoute><AdminAppointments/></AdminProtectedRoute>}/>
          <Route path="/admin/services" element={<AdminProtectedRoute><AdminServices/></AdminProtectedRoute>}/>
          <Route path="/admin/medicines" element={<AdminProtectedRoute><AdminMedicines/></AdminProtectedRoute>}/>
          <Route path="/admin/records" element={<AdminProtectedRoute><AdminRecords/></AdminProtectedRoute>}/>
          <Route path="/admin/settings" element={<AdminProtectedRoute><AdminSettings/></AdminProtectedRoute>}/>
          <Route path="/admin/management" element={<AdminProtectedRoute><AdminManagement/></AdminProtectedRoute>}/>
          <Route path="/admin" element={<Navigate to="/admin/login" replace/>}/>
          <Route path="*" element={<Navigate to="/login" replace/>}/>
        </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

export default App;