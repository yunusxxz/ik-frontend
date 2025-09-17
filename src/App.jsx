import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/auth/Login";
import AdminLayout from "./layouts/AdminLayout";
import Dashboard from "./pages/dashboard/Dashboard";
import EmployeesList from "./pages/employees/EmployeesList";
import EmployeeDetail from "./pages/employees/EmployeeDetail";
import LeavesPage from "./pages/leaves/LeavesPage";
import AdminLeaves from "./pages/leaves/AdminLeaves";
import AdvanceRequests from "./pages/advances/AdvanceRequests";
import Settings from "./pages/settings/Settings";
import AssetAssignments from "./pages/assets/AssetAssignments";
import Announcements from "./pages/announcements/Announcements";
import ProtectedRoute from "./routes/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="employees" element={<EmployeesList />} />
          <Route path="employees/:id" element={<EmployeeDetail />} />
          <Route path="leaves" element={<LeavesPage />} />
          <Route path="leaves/subordinates" element={<LeavesPage />} />
          <Route path="leaves/manage" element={<AdminLeaves />} />
          <Route path="advances" element={<AdvanceRequests />} />
          <Route path="assets" element={<AssetAssignments />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
