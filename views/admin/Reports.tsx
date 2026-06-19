import React, { useEffect, useState } from 'react';
import { useDataProvider } from '../../core/provider';
import { Report, StudentSummary } from '../../core/types';
import { BarChart2, Calendar, Download, Trophy, AlertTriangle, Users, CheckSquare, Clock } from 'lucide-react';

const ReportsPage = () => {
  const provider = useDataProvider();
  const [activeTab, setActiveTab] = useState<'WEEKLY' | 'MONTHLY'>('WEEKLY');
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);

  // Date filters
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]); // For weekly (start date)
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const loadData = async () => {
    setLoading(true);
    if (activeTab === 'WEEKLY') {
      const data = await provider.reportsWeekly(selectedDate);
      setReport(data);
    } else {
      const data = await provider.reportsMonthly(selectedMonth, selectedYear);
      setReport(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [activeTab, selectedDate, selectedMonth, selectedYear, provider]);

  const handleExportCSV = async (type: 'ATTENDANCE' | 'BEHAVIOR') => {
    // Generate simple CSV content based on current view timeframe
    if (!report) return;
    
    // In a real app, this would fetch raw data specifically for export.
    // Here we will fetch raw data again using the dates from the report.
    const start = report.startDate;
    const end = report.endDate;
    let csvContent = "data:text/csv;charset=utf-8,";
    let filename = "";

    if (type === 'ATTENDANCE') {
        filename = `attendance_${start}_to_${end}.csv`;
        const students = await provider.listStudents();
        const attendanceList = [];
        // Hack: mockProvider doesn't have "listAttendanceByDateRange" for whole class easily exposed
        // For "Mock" purposes, we will iterate all students. (Not efficient for real app)
        csvContent += "Student Name,Date,Status,Note\n";
        
        for (const s of students) {
            const atts = await provider.listAttendanceByStudent(s.id, start, end);
            atts.forEach(a => {
                csvContent += `${s.name},${a.date},${a.status},${a.note || ''}\n`;
            });
        }
    } else {
        filename = `behavior_${start}_to_${end}.csv`;
        const behaviors = await provider.getBehaviors({ startDate: start, endDate: end });
        const students = await provider.listStudents();
        csvContent += "Date,Student Name,Type,Points,Content\n";
        behaviors.forEach(b => {
            const sName = students.find(s => s.id === b.studentId)?.name || "Unknown";
            csvContent += `${b.date},${sName},${b.type},${b.points},"${b.content}"\n`;
        });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading && !report) return <div className="p-8 text-center">Đang tải báo cáo...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Báo cáo & Thống kê</h2>
        <div className="flex bg-gray-100 p-1 rounded-lg">
            <button 
                onClick={() => setActiveTab('WEEKLY')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'WEEKLY' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
                Theo Tuần
            </button>
            <button 
                onClick={() => setActiveTab('MONTHLY')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'MONTHLY' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
                Theo Tháng
            </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-wrap gap-4 items-center">
        {activeTab === 'WEEKLY' ? (
            <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Chọn tuần bắt đầu:</span>
                <input 
                    type="date" 
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="border p-2 rounded-lg text-sm"
                />
                <span className="text-xs text-gray-500">(Xem 7 ngày từ ngày chọn)</span>
            </div>
        ) : (
            <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Chọn tháng:</span>
                <select 
                    value={selectedMonth} 
                    onChange={e => setSelectedMonth(Number(e.target.value))}
                    className="border p-2 rounded-lg text-sm"
                >
                    {Array.from({length: 12}, (_, i) => i + 1).map(m => (
                        <option key={m} value={m}>Tháng {m}</option>
                    ))}
                </select>
                <select 
                    value={selectedYear} 
                    onChange={e => setSelectedYear(Number(e.target.value))}
                    className="border p-2 rounded-lg text-sm"
                >
                    <option value={2024}>2024</option>
                    <option value={2025}>2025</option>
                </select>
            </div>
        )}
        <div className="ml-auto flex gap-2">
            <button onClick={() => handleExportCSV('ATTENDANCE')} className="flex items-center px-3 py-2 bg-green-50 text-green-700 rounded-lg text-sm font-medium hover:bg-green-100 border border-green-200">
                <Download className="w-4 h-4 mr-2" /> Xuất Điểm danh
            </button>
            <button onClick={() => handleExportCSV('BEHAVIOR')} className="flex items-center px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-100 border border-blue-200">
                <Download className="w-4 h-4 mr-2" /> Xuất Rèn luyện
            </button>
        </div>
      </div>

      {report && (
      <>
        {/* Main Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-2 text-gray-500 mb-2">
                    <Users className="w-5 h-5" /> <span className="text-sm">Tỉ lệ chuyên cần</span>
                </div>
                <div className="text-3xl font-bold text-gray-800">{report.attendance.rate}%</div>
                <div className="text-xs text-red-500 mt-1">{report.attendance.absent} vắng, {report.attendance.late} muộn</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                 <div className="flex items-center gap-2 text-gray-500 mb-2">
                    <Trophy className="w-5 h-5 text-yellow-500" /> <span className="text-sm">Lời khen</span>
                </div>
                <div className="text-3xl font-bold text-gray-800">{report.behavior.praiseCount}</div>
            </div>
             <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                 <div className="flex items-center gap-2 text-gray-500 mb-2">
                    <AlertTriangle className="w-5 h-5 text-red-500" /> <span className="text-sm">Nhắc nhở</span>
                </div>
                <div className="text-3xl font-bold text-gray-800">{report.behavior.warnCount}</div>
            </div>
             <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                 <div className="flex items-center gap-2 text-gray-500 mb-2">
                    <CheckSquare className="w-5 h-5 text-blue-500" /> <span className="text-sm">Phản hồi BTVN</span>
                </div>
                <div className="text-3xl font-bold text-gray-800">{report.tasks.responseRate}%</div>
                <div className="text-xs text-gray-400 mt-1">{report.tasks.parentResponseCount} lượt phản hồi</div>
            </div>
        </div>

        {/* Detailed Lists */}
        <div className="grid md:grid-cols-2 gap-6">
            {/* Top Students */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center">
                    <Trophy className="w-5 h-5 mr-2 text-yellow-500" /> Top Học Sinh (Khen ngợi)
                </h3>
                <div className="space-y-3">
                    {report.behavior.topPraised.length === 0 ? <p className="text-gray-400 text-sm">Chưa có dữ liệu.</p> : 
                        report.behavior.topPraised.map((s, idx) => (
                            <div key={s.studentId} className="flex justify-between items-center border-b border-gray-50 pb-2">
                                <div className="flex items-center gap-3">
                                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${idx < 3 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}`}>
                                        {idx + 1}
                                    </span>
                                    <span className="font-medium text-gray-700">{s.studentName}</span>
                                </div>
                                <span className="font-bold text-green-600">+{s.count}</span>
                            </div>
                        ))
                    }
                </div>

                 <h3 className="font-bold text-gray-800 mt-8 mb-4 flex items-center">
                    <AlertTriangle className="w-5 h-5 mr-2 text-red-500" /> Cần lưu ý (Nhắc nhở)
                </h3>
                <div className="space-y-3">
                    {report.behavior.topWarned.length === 0 ? <p className="text-gray-400 text-sm">Chưa có dữ liệu.</p> : 
                        report.behavior.topWarned.map((s, idx) => (
                            <div key={s.studentId} className="flex justify-between items-center border-b border-gray-50 pb-2">
                                <div className="flex items-center gap-3">
                                    <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-red-50 text-red-700">
                                        {idx + 1}
                                    </span>
                                    <span className="font-medium text-gray-700">{s.studentName}</span>
                                </div>
                                <span className="font-bold text-red-600">{s.count}</span>
                            </div>
                        ))
                    }
                </div>
            </div>

            {/* Task & Attendance Details */}
            <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                     <h3 className="font-bold text-gray-800 mb-4 flex items-center">
                        <CheckSquare className="w-5 h-5 mr-2 text-indigo-500" /> Thống kê Bài tập
                    </h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600">Tổng số bài tập/việc:</span>
                            <span className="font-bold text-gray-800">{report.tasks.totalDue}</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                            <div className="bg-indigo-500 h-2 rounded-full" style={{ width: '100%' }}></div>
                        </div>

                         <div className="flex justify-between items-center mt-2">
                            <span className="text-gray-600">Nhiệm vụ quá hạn:</span>
                            <span className="font-bold text-red-600">{report.tasks.overdueCount}</span>
                        </div>
                         <div className="flex justify-between items-center">
                            <span className="text-gray-600">Tỉ lệ phản hồi của PH:</span>
                            <span className="font-bold text-blue-600">{report.tasks.responseRate}%</span>
                        </div>
                         <div className="w-full bg-gray-100 rounded-full h-2">
                            <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${report.tasks.responseRate}%` }}></div>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h3 className="font-bold text-gray-800 mb-4 flex items-center">
                        <Clock className="w-5 h-5 mr-2 text-gray-500" /> Thời gian báo cáo
                    </h3>
                    <div className="text-sm text-gray-600">
                        <p className="mb-2"><span className="font-bold">Bắt đầu:</span> {new Date(report.startDate).toLocaleDateString('vi-VN')}</p>
                        <p><span className="font-bold">Kết thúc:</span> {new Date(report.endDate).toLocaleDateString('vi-VN')}</p>
                    </div>
                </div>
            </div>
        </div>
      </>
      )}
    </div>
  );
};

export default ReportsPage;