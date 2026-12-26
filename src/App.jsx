import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import { ROLES } from "./api/mockData";

import Login from "./pages/auth/Login";
import SchoolDashboard from "./pages/school/SchoolDashboard";
import ReportFault from "./pages/school/ReportFault";
import TicketHistory from "./pages/school/TicketHistory";
import Dashboard from "./pages/lea/Dashboard";
import TriageConsole from "./pages/lea/TriageConsole";
import Analytics from "./pages/lea/Analytics";
import ManageSchools from "./pages/admin/ManageSchools";
import ManageUsers from "./pages/admin/ManageUsers";
import TicketDetail from "./pages/shared/TicketDetail";

const ROLE_LANDING = {
  [ROLES.SCHOOL_ADMIN]: "/school/dashboard",
  [ROLES.LEA_OFFICER]: "/lea/dashboard",
  [ROLES.SYSTEM_ADMIN]: "/admin/schools",
};

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_LANDING[user.role]} replace />;
}

const routerBasename = import.meta.env.BASE_URL.replace(/\/+$/, "") || "/";

export default function App() {
  return (
    <BrowserRouter basename={routerBasename}>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<Login />} />

          <Route
            path="/school/dashboard"
            element={
              <ProtectedRoute roles={[ROLES.SCHOOL_ADMIN]}>
                <SchoolDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/school/report"
            element={
              <ProtectedRoute roles={[ROLES.SCHOOL_ADMIN]}>
                <ReportFault />
              </ProtectedRoute>
            }
          />
          <Route
            path="/school/tickets"
            element={
              <ProtectedRoute roles={[ROLES.SCHOOL_ADMIN]}>
                <TicketHistory />
              </ProtectedRoute>
            }
          />

          <Route
            path="/lea/dashboard"
            element={
              <ProtectedRoute roles={[ROLES.LEA_OFFICER]}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lea/triage"
            element={
              <ProtectedRoute roles={[ROLES.LEA_OFFICER]}>
                <TriageConsole />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lea/analytics"
            element={
              <ProtectedRoute roles={[ROLES.LEA_OFFICER]}>
                <Analytics />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/schools"
            element={
              <ProtectedRoute roles={[ROLES.SYSTEM_ADMIN]}>
                <ManageSchools />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute roles={[ROLES.SYSTEM_ADMIN]}>
                <ManageUsers />
              </ProtectedRoute>
            }
          />

          <Route
            path="/tickets/:id"
            element={
              <ProtectedRoute roles={[ROLES.SCHOOL_ADMIN, ROLES.LEA_OFFICER, ROLES.SYSTEM_ADMIN]}>
                <TicketDetail />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
