import { Navigate, Route, Routes } from "react-router-dom";
import { parseUser } from "../lib/auth";
import Shell from "../layouts/Shell";
import AdminSeatsPage from "../pages/AdminSeatsPage";
import BooksPage from "../pages/BooksPage";
import BorrowPage from "../pages/BorrowPage";
import ConflictResolutionPage from "../pages/ConflictResolutionPage";
import DashboardPage from "../pages/DashboardPage";
import LoginPage from "../pages/LoginPage";
import SeatsPage from "../pages/SeatsPage";
import SettingsPage from "../pages/SettingsPage";
import SyncLogsPage from "../pages/SyncLogsPage";
import SyncStatsPage from "../pages/SyncStatsPage";

function AdminOnly({ children }) {
  const user = parseUser();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/conflict-resolution/:token" element={<ConflictResolutionPage />} />
      <Route path="/" element={<Shell />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="books" element={<BooksPage />} />
        <Route path="borrow" element={<BorrowPage />} />
        <Route path="seats" element={<SeatsPage />} />
        <Route path="admin/seats" element={<AdminOnly><AdminSeatsPage /></AdminOnly>} />
        <Route path="admin/data-sync" element={<AdminOnly><SyncLogsPage /></AdminOnly>} />
        <Route path="admin/sync-stats" element={<AdminOnly><SyncStatsPage /></AdminOnly>} />
        <Route path="admin/settings" element={<AdminOnly><SettingsPage /></AdminOnly>} />
      </Route>
    </Routes>
  );
}
