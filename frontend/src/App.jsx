import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./features/auth/AuthProvider";
import RequireAuth from "./components/RequireAuth";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import AdminLayout from "./pages/admin/AdminLayout";
import Students from "./pages/admin/Students";
import Teachers from "./pages/admin/Teachers";
import Payroll from "./pages/admin/Payroll";
import TeacherHome from "./pages/teacher/TeacherHome";
import TeacherLayout from "./pages/teacher/TeacherLayout";
import TeacherHistory from "./pages/teacher/TeacherHistory";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />

          <Route
            path="/admin"
            element={
              <RequireAuth role="admin">
                <AdminLayout />
              </RequireAuth>
            }
          >
            <Route index element={<Navigate to="siswa" replace />} />
            <Route path="siswa" element={<Students />} />
            <Route path="pengajar" element={<Teachers />} />
            <Route path="payroll" element={<Payroll />} />
          </Route>

          <Route
            path="/guru"
            element={
              <RequireAuth role="teacher">
                <TeacherLayout />
              </RequireAuth>
            }
          >
            <Route index element={<TeacherHome />} />
            <Route path="riwayat" element={<TeacherHistory />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
