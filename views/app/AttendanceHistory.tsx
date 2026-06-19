import React, { useEffect, useState } from 'react';
import { useDataProvider } from '../../core/provider';
import { Attendance, AttendanceStatus, Student } from '../../core/types';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

const AttendanceHistory = () => {
  const provider = useDataProvider();
  const [student, setStudent] = useState<Student | null>(null);
  const [attendanceList, setAttendanceList] = useState<Attendance[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const loadData = async () => {
      // Mock Login: Assuming Parent 1 -> Student 1 (s1)
      const s = await provider.getStudent('s1');
      setStudent(s || null);
    };
    loadData();
  }, [provider]);

  useEffect(() => {
    if (!student) return;

    const fetchHistory = async () => {
      // Calculate start and end of month
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const start = new Date(year, month, 1);
      const end = new Date(year, month + 1, 0);

      const data = await provider.listAttendanceByStudent(
        student.id,
        start.toISOString().split('T')[0],
        end.toISOString().split('T')[0]
      );
      
      // Sort by date descending
      setAttendanceList(data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    };

    fetchHistory();
  }, [provider, student, currentDate]);

  const changeMonth = (delta: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + delta);
    setCurrentDate(newDate);
  };

  const getStatusBadge = (status: AttendanceStatus) => {
    switch (status) {
      case AttendanceStatus.PRESENT:
        return <span className="px-2 py-1 rounded bg-green-100 text-green-700 text-xs font-bold">Có mặt</span>;
      case AttendanceStatus.ABSENT:
        return <span className="px-2 py-1 rounded bg-red-100 text-red-700 text-xs font-bold">Vắng</span>;
      case AttendanceStatus.LATE:
        return <span className="px-2 py-1 rounded bg-yellow-100 text-yellow-800 text-xs font-bold">Muộn</span>;
      case AttendanceStatus.EXCUSED:
        return <span className="px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs font-bold">Phép</span>;
      default:
        return null;
    }
  };

  if (!student) return <div className="p-4 text-center">Đang tải...</div>;

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-lg font-bold text-gray-800 flex items-center mb-4">
          <Calendar className="w-5 h-5 mr-2 text-blue-600" />
          Lịch sử chuyên cần
        </h2>
        
        <div className="flex items-center justify-between mb-4 bg-gray-50 p-2 rounded-lg">
          <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-white rounded-md transition shadow-sm">
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <span className="font-bold text-gray-800">
            Tháng {currentDate.getMonth() + 1}/{currentDate.getFullYear()}
          </span>
          <button onClick={() => changeMonth(1)} className="p-2 hover:bg-white rounded-md transition shadow-sm">
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="space-y-3">
          {attendanceList.length === 0 ? (
            <div className="text-center text-gray-500 py-4">Không có dữ liệu trong tháng này.</div>
          ) : (
            attendanceList.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div className="flex flex-col">
                  <span className="font-bold text-gray-800">
                    {new Date(item.date).toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' })}
                  </span>
                  {item.note && <span className="text-xs text-gray-500 italic mt-1">{item.note}</span>}
                </div>
                {getStatusBadge(item.status)}
              </div>
            ))
          )}
        </div>
      </div>
      
      {/* Summary Stats for Month */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white p-3 rounded-xl border border-gray-200 text-center">
          <span className="text-2xl font-bold text-green-600">
            {attendanceList.filter(a => a.status === AttendanceStatus.PRESENT).length}
          </span>
          <p className="text-xs text-gray-500 uppercase mt-1">Buổi có mặt</p>
        </div>
        <div className="bg-white p-3 rounded-xl border border-gray-200 text-center">
          <span className="text-2xl font-bold text-red-600">
            {attendanceList.filter(a => a.status === AttendanceStatus.ABSENT).length}
          </span>
          <p className="text-xs text-gray-500 uppercase mt-1">Buổi vắng</p>
        </div>
      </div>
    </div>
  );
};

export default AttendanceHistory;