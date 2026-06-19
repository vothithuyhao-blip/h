import React, { Suspense } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import AdminDashboard from './views/admin/Dashboard';
import StudentList from './views/admin/Students';
import AttendancePage from './views/admin/Attendance';
import BehaviorPage from './views/admin/Behavior';
import ClassInfoManager from './views/admin/ClassInfoManager';
import ParentList from './views/admin/Parents';
import AnnouncementsAdmin from './views/admin/Announcements';
import DocumentsAdmin from './views/admin/Documents';
import TasksAdmin from './views/admin/Tasks';
import MessagesAdmin from './views/admin/Messages';
import ReportsPage from './views/admin/Reports';

import AppLayout from './components/AppLayout';
import ParentDashboard from './views/app/ParentDashboard';
import AttendanceHistory from './views/app/AttendanceHistory';
import BehaviorHistory from './views/app/BehaviorHistory';
import AnnouncementsApp from './views/app/AppAnnouncements';
import DocumentsApp from './views/app/AppDocuments';
import TasksApp from './views/app/AppTasks';
import AppMessages from './views/app/AppMessages';
import Login from './views/Login';

// Simple loading
const Loading = () => <div className="p-8 text-center text-gray-500">Đang tải dữ liệu...</div>;

export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={<Loading />}>
        <Routes>
          {/* Default Redirect to Login */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />

          {/* Teacher / Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="class-info" element={<ClassInfoManager />} />
            <Route path="students" element={<StudentList />} />
            <Route path="parents" element={<ParentList />} />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="behavior" element={<BehaviorPage />} />
            <Route path="announcements" element={<AnnouncementsAdmin />} />
            <Route path="tasks" element={<TasksAdmin />} />
            <Route path="messages" element={<MessagesAdmin />} />
            <Route path="documents" element={<DocumentsAdmin />} />
          </Route>

          {/* Parent / App Routes */}
          <Route path="/app" element={<AppLayout />}>
            <Route path="dashboard" element={<ParentDashboard />} />
            <Route path="attendance" element={<AttendanceHistory />} />
            <Route path="behavior" element={<BehaviorHistory />} />
            <Route path="announcements" element={<AnnouncementsApp />} />
            <Route path="tasks" element={<TasksApp />} />
            <Route path="messages" element={<AppMessages />} />
            <Route path="documents" element={<DocumentsApp />} />
          </Route>

          <Route path="*" element={<div className="p-10">404 - Not Found</div>} />
        </Routes>
      </Suspense>
    </HashRouter>
  );
}