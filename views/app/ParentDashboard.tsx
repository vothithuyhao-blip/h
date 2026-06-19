import React, { useEffect, useState } from 'react';
import { useDataProvider } from '../../core/provider';
import { Student, Behavior, Announcement, BehaviorType } from '../../core/types';
import { Bell, User, Star, Calendar, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const ParentDashboard = () => {
  const provider = useDataProvider();
  const [student, setStudent] = useState<Student | null>(null);
  const [behaviors, setBehaviors] = useState<Behavior[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    const loadData = async () => {
      // Mock Login: Assuming Parent 1 (p1) -> Student 1 (s1)
      const s = await provider.getStudent('s1'); 
      if (s) {
        setStudent(s);
        const b = await provider.getBehaviors({ studentId: s.id });
        setBehaviors(b.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      }
      const a = await provider.listAnnouncements();
      // Filter for parent/all view
      setAnnouncements(a.filter(item => item.target === 'ALL' || item.target === 'PARENT'));
    };
    loadData();
  }, [provider]);

  if (!student) return <div className="p-4 text-center">Đang tải thông tin học sinh...</div>;

  const totalPoints = behaviors.reduce((acc, curr) => acc + curr.points, 0);

  return (
    <div className="space-y-4">
      {/* Student Profile Card */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold backdrop-blur-sm">
            {student.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-xl font-bold">{student.name}</h2>
            <p className="text-emerald-100 text-sm">Lớp 10A1 • Mã HS: {student.id}</p>
            <div className="mt-2 inline-flex items-center px-3 py-1 bg-white/20 rounded-full text-sm backdrop-blur-sm">
              <Star className="w-4 h-4 mr-1 text-yellow-300 fill-current" />
              Điểm thi đua: <span className="font-bold ml-1">{totalPoints}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Announcements */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
            <h3 className="font-bold text-gray-700 flex items-center">
            <Bell className="w-5 h-5 mr-2 text-orange-500" />
            Thông báo mới
            </h3>
            <Link to="/app/announcements" className="text-xs text-blue-600 flex items-center">
                Xem tất cả <ArrowRight className="w-3 h-3 ml-1" />
            </Link>
        </div>
        
        {announcements.slice(0, 3).map(a => (
          <div key={a.id} className={`bg-white p-4 rounded-xl shadow-sm border border-l-4 ${a.pinned ? 'border-l-red-500 border-red-100 bg-red-50/20' : 'border-l-orange-400 border-gray-100'}`}>
            <h4 className="font-bold text-gray-800">
                {a.pinned && <span className="text-red-500 mr-1">[GHIM]</span>}
                {a.title}
            </h4>
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">{a.content}</p>
            <p className="text-xs text-gray-400 mt-2">{new Date(a.createdAt).toLocaleDateString('vi-VN')}</p>
          </div>
        ))}
      </div>

      {/* Recent Behavior */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-gray-700 flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-blue-500" />
            Hoạt động gần đây
          </h3>
          <Link to="/app/behavior" className="text-xs text-blue-600 flex items-center">
            Xem tất cả <ArrowRight className="w-3 h-3 ml-1" />
          </Link>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-100">
          {behaviors.length === 0 ? (
            <div className="p-4 text-center text-gray-500">Chưa có ghi nhận nào.</div>
          ) : (
            behaviors.slice(0, 5).map(b => (
              <div key={b.id} className="p-4 flex justify-between items-start">
                <div>
                  <p className="font-medium text-gray-800">{b.content}</p>
                  <p className="text-xs text-gray-400">{b.date}</p>
                </div>
                <span className={`font-bold ${b.type === BehaviorType.PRAISE ? 'text-green-600' : 'text-red-600'}`}>
                  {b.points > 0 ? '+' : ''}{b.points}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ParentDashboard;