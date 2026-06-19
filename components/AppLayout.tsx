import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Home, CalendarCheck, User, Star, Megaphone, FolderOpen, CheckSquare, MessageCircle, LogOut } from 'lucide-react';

const AppLayout: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-20 md:pb-0">
      <header className="bg-emerald-600 text-white p-4 sticky top-0 z-10 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-lg font-bold">PHHS - Ứng dụng</h1>
          <div className="flex items-center gap-3">
            <NavLink to="/admin/dashboard" className="text-xs bg-emerald-700 hover:bg-emerald-800 px-3 py-1 rounded transition-colors">
               GVCN View
            </NavLink>
            <button 
              onClick={handleLogout}
              className="p-1 hover:bg-emerald-700 rounded-full transition-colors"
              title="Thoát"
            >
              <LogOut className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4">
        <Outlet />
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around p-2 md:hidden overflow-x-auto no-scrollbar z-20">
        <NavLink to="/app/dashboard" className={({isActive}) => `flex flex-col items-center min-w-[56px] text-[10px] ${isActive ? 'text-emerald-600' : 'text-gray-500'}`}>
          <Home className="w-5 h-5 mb-1" />
          Trang chủ
        </NavLink>
        <NavLink to="/app/announcements" className={({isActive}) => `flex flex-col items-center min-w-[56px] text-[10px] ${isActive ? 'text-emerald-600' : 'text-gray-500'}`}>
          <Megaphone className="w-5 h-5 mb-1" />
          Thông báo
        </NavLink>
        <NavLink to="/app/messages" className={({isActive}) => `flex flex-col items-center min-w-[56px] text-[10px] ${isActive ? 'text-emerald-600' : 'text-gray-500'}`}>
          <MessageCircle className="w-5 h-5 mb-1" />
          Tin nhắn
        </NavLink>
        <NavLink to="/app/tasks" className={({isActive}) => `flex flex-col items-center min-w-[56px] text-[10px] ${isActive ? 'text-emerald-600' : 'text-gray-500'}`}>
          <CheckSquare className="w-5 h-5 mb-1" />
          Bài tập
        </NavLink>
        <NavLink to="/app/attendance" className={({isActive}) => `flex flex-col items-center min-w-[56px] text-[10px] ${isActive ? 'text-emerald-600' : 'text-gray-500'}`}>
          <CalendarCheck className="w-5 h-5 mb-1" />
          Chuyên cần
        </NavLink>
        <NavLink to="/app/behavior" className={({isActive}) => `flex flex-col items-center min-w-[56px] text-[10px] ${isActive ? 'text-emerald-600' : 'text-gray-500'}`}>
          <Star className="w-5 h-5 mb-1" />
          Rèn luyện
        </NavLink>
      </nav>
    </div>
  );
};

export default AppLayout;