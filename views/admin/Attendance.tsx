import React, { useEffect, useState } from 'react';
import { useDataProvider } from '../../core/provider';
import { Student, AttendanceStatus, ClassInfo } from '../../core/types';
import { Calendar, Save, Check, Users } from 'lucide-react';

const AttendancePage = () => {
  const provider = useDataProvider();
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [classInfo, setClassInfo] = useState<ClassInfo | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, {status: AttendanceStatus, note: string}>>({});
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Initial load: Get Class Info
    const loadClass = async () => {
      const info = await provider.getClassInfo();
      setClassInfo(info);
    };
    loadClass();
  }, [provider]);

  useEffect(() => {
    const fetchData = async () => {
      if (!classInfo) return;
      setLoading(true);
      
      const [studentList, attendanceList] = await Promise.all([
        provider.listStudents(),
        provider.getAttendance(classInfo.id, date)
      ]);
      
      // Filter students by class (though mock provider listStudents returns all currently)
      const classStudents = studentList.filter(s => s.classId === classInfo.id && s.status === 'Đang học');
      setStudents(classStudents);
      
      const map: Record<string, {status: AttendanceStatus, note: string}> = {};
      classStudents.forEach(s => {
        const record = attendanceList.find(a => a.studentId === s.id);
        map[s.id] = {
          status: record ? record.status : AttendanceStatus.PRESENT,
          note: record ? record.note || '' : ''
        };
      });
      setAttendanceMap(map);
      setLoading(false);
      setSaved(false);
    };
    fetchData();
  }, [provider, date, classInfo]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setAttendanceMap(prev => ({ 
      ...prev, 
      [studentId]: { ...prev[studentId], status } 
    }));
    setSaved(false);
  };

  const handleNoteChange = (studentId: string, note: string) => {
     setAttendanceMap(prev => ({ 
      ...prev, 
      [studentId]: { ...prev[studentId], note } 
    }));
    setSaved(false);
  }

  const handleSave = async () => {
    if (!classInfo) return;
    setLoading(true);
    
    const items = Object.entries(attendanceMap).map(([studentId, data]) => ({
      studentId,
      status: data.status,
      note: data.note
    }));

    await provider.markAttendance({
      classId: classInfo.id,
      date,
      items
    });

    setLoading(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const getStatusColor = (status: AttendanceStatus) => {
    switch (status) {
      case AttendanceStatus.PRESENT: return 'bg-green-100 text-green-700 border-green-200';
      case AttendanceStatus.ABSENT: return 'bg-red-100 text-red-700 border-red-200';
      case AttendanceStatus.LATE: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case AttendanceStatus.EXCUSED: return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-gray-100';
    }
  };

  if (!classInfo) return <div>Đang tải thông tin lớp học...</div>;

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex items-center space-x-2 bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
            <Users className="w-5 h-5 text-gray-500" />
            <span className="font-bold text-gray-700">{classInfo.name}</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-gray-500" />
            <span className="font-medium text-gray-700">Ngày:</span>
            <input 
              type="date" 
              value={date} 
              onChange={(e) => setDate(e.target.value)}
              className="border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
        </div>

        <button 
          onClick={handleSave}
          disabled={loading}
          className={`flex items-center px-6 py-2 rounded-lg text-white font-medium transition-all shadow-sm ${
            saved ? 'bg-green-600' : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {saved ? <Check className="w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
          {saved ? 'Đã lưu thành công' : 'Lưu Điểm Danh'}
        </button>
      </div>

      {/* Attendance Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="px-6 py-3 font-medium w-16">STT</th>
                <th className="px-6 py-3 font-medium">Họ tên</th>
                <th className="px-6 py-3 font-medium text-center">Trạng thái</th>
                <th className="px-6 py-3 font-medium">Ghi chú</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {students.length === 0 ? (
                <tr><td colSpan={4} className="p-6 text-center text-gray-500">Chưa có học sinh trong danh sách.</td></tr>
              ) : (
                students.map((student, index) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-500">{index + 1}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">{student.name}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center space-x-2">
                        {[
                          { val: AttendanceStatus.PRESENT, label: 'Có mặt' },
                          { val: AttendanceStatus.ABSENT, label: 'Vắng' },
                          { val: AttendanceStatus.LATE, label: 'Muộn' },
                          { val: AttendanceStatus.EXCUSED, label: 'Phép' },
                        ].map((option) => (
                          <button
                            key={option.val}
                            onClick={() => handleStatusChange(student.id, option.val)}
                            className={`
                              px-3 py-1.5 rounded-md text-sm font-medium border transition-all
                              ${attendanceMap[student.id]?.status === option.val 
                                ? getStatusColor(option.val) + ' shadow-sm ring-1 ring-offset-1 ring-gray-200' 
                                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}
                            `}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <input 
                        type="text" 
                        placeholder="Ghi chú..."
                        className="w-full border border-gray-200 rounded px-2 py-1 text-sm focus:outline-none focus:border-blue-500"
                        value={attendanceMap[student.id]?.note || ''}
                        onChange={(e) => handleNoteChange(student.id, e.target.value)}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AttendancePage;