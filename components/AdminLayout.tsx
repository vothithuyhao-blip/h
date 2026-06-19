import React from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, CalendarCheck, Star, Menu, BookOpen, UserRound, Megaphone, FolderOpen, CheckSquare, MessageCircle, BarChart2, LogOut } from 'lucide-react';

const AdminLayout: React.FC = () => {
  const [isSidebarOpen, setSidebarOpen] = React.useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Close sidebar on mobile when route changes
  React.useEffect(() => {
    setSidebarOpen(false);
  }, [location]);

  const handleLogout = () => {
    navigate('/login');
  };

  const navItems = [
    { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Tổng quan' },
    { to: '/admin/reports', icon: BarChart2, label: 'Báo cáo' },
    { to: '/admin/class-info', icon: BookOpen, label: 'Lớp học' },
    { to: '/admin/announcements', icon: Megaphone, label: 'Thông báo' },
    { to: '/admin/tasks', icon: CheckSquare, label: 'Nhắc việc' },
    { to: '/admin/messages', icon: MessageCircle, label: 'Tin nhắn' },
    { to: '/admin/documents', icon: FolderOpen, label: 'Tài liệu' },
    { to: '/admin/students', icon: Users, label: 'Học sinh' },
    { to: '/admin/parents', icon: UserRound, label: 'Phụ huynh' },
    { to: '/admin/attendance', icon: CalendarCheck, label: 'Điểm danh' },
    { to: '/admin/behavior', icon: Star, label: 'Rèn luyện' },
  ];

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-20 md:hidden" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center h-16 px-6 border-b border-gray-100">
          <span className="text-xl font-bold text-blue-600">Lớp Chủ Nhiệm</span>
        </div>
        
        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-180px)]">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `
                flex items-center px-4 py-3 rounded-lg transition-colors
                ${isActive ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}
              `}
            >
              <item.icon className="w-5 h-5 mr-3" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-100 bg-white space-y-2">
          <NavLink to="/app/dashboard" className="block px-4 py-2 text-sm text-center text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50">
            Xem giao diện P.Huynh
          </NavLink>
          <button 
            onClick={handleLogout}
            className="flex items-center justify-center w-full px-4 py-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg hover:bg-red-100 transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Thoát
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between h-16 px-6 bg-white border-b border-gray-200">
          <button 
            className="md:hidden p-2 -ml-2 text-gray-600"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="ml-auto flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-700">GV. Nguyễn Văn Teacher</span>
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
              T
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-5xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;