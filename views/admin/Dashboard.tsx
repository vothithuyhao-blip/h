import React, { useEffect, useState } from 'react';
import { useDataProvider } from '../../core/provider';
import { ClassInfo, Report, Student, Task, Announcement } from '../../core/types';
import { Users, AlertTriangle, CheckCircle, TrendingUp, CheckSquare, Bell } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const AdminDashboard = () => {
  const provider = useDataProvider();
  const [info, setInfo] = useState<ClassInfo | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [report, setReport] = useState<Report | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const classInfo = await provider.getClassInfo();
      const studentList = await provider.listStudents();
      const weeklyReport = await provider.reportsWeekly(new Date().toISOString().split('T')[0]);
      const taskList = await provider.listTasks();
      const annList = await provider.listAnnouncements();
      
      setInfo(classInfo);
      setStudents(studentList);
      setReport(weeklyReport);
      setTasks(taskList);
      setAnnouncements(annList);
    };
    loadData();
  }, [provider]);

  if (!info || !report) return <div>Đang tải dashboard...</div>;

  const attendanceRate = report.attendance.rate;

  const stats = [
    { label: 'Sĩ số', value: students.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Tỉ lệ chuyên cần', value: `${attendanceRate}%`, icon: AlertTriangle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Lời khen (Tuần)', value: report.behavior.praiseCount, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Nhắc nhở (Tuần)', value: report.behavior.warnCount, icon: TrendingUp, color: 'text-red-600', bg: 'bg-red-50' },
  ];

  const chartData = [
    { name: 'Có mặt', value: report.attendance.present, color: '#10b981' },
    { name: 'Vắng', value: report.attendance.absent, color: '#ef4444' },
    { name: 'Đi muộn', value: report.attendance.late, color: '#f59e0b' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Lớp {info.name}</h2>
        <p className="text-gray-500">GVCN: {info.homeroomTeacher} • Năm học {info.academicYear}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className={`p-3 rounded-lg ${stat.bg}`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4">Biểu đồ chuyên cần (Tuần)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: 'transparent' }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
             <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center">
                <CheckSquare className="w-5 h-5 mr-2 text-indigo-500" />
                Việc cần xử lý
              </h3>
              <div className="space-y-3">
                {tasks.length === 0 ? <p className="text-gray-400 text-sm">Không có công việc nào.</p> : tasks.slice(0, 3).map(task => (
                  <div key={task.id} className="p-3 bg-indigo-50 text-indigo-900 rounded-lg text-sm border border-indigo-100 flex justify-between items-center">
                    <div>
                      <span className="font-bold block">{task.title}</span>
                      <span className="text-xs opacity-75">Hạn: {task.dueDate}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center">
                <Bell className="w-5 h-5 mr-2 text-orange-500" />
                Thông báo mới
              </h3>
              <div className="space-y-3">
                {announcements.length === 0 ? <p className="text-gray-400 text-sm">Không có thông báo nào.</p> : announcements.slice(0, 3).map(a => (
                   <div key={a.id} className="p-3 bg-white border border-gray-200 rounded-lg text-sm">
                    <span className="font-bold block text-gray-800 mb-1">{a.title}</span>
                    <p className="text-gray-600 line-clamp-1">{a.content}</p>
                  </div>
                ))}
              </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;