import React, { useEffect, useState } from 'react';
import { useDataProvider } from '../../core/provider';
import { ClassInfo } from '../../core/types';
import { Save, School } from 'lucide-react';

const ClassInfoManager = () => {
  const provider = useDataProvider();
  const [info, setInfo] = useState<ClassInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const load = async () => {
      const data = await provider.getClassInfo();
      setInfo(data);
    };
    load();
  }, [provider]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!info) return;
    setLoading(true);
    await provider.updateClassInfo(info);
    setLoading(false);
    setMessage('Đã cập nhật thông tin lớp học thành công!');
    setTimeout(() => setMessage(''), 3000);
  };

  if (!info) return <div>Đang tải...</div>;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center space-x-3">
          <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
            <School className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-gray-800">Thông tin lớp học</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tên lớp</label>
              <input 
                type="text" 
                value={info.name} 
                onChange={(e) => setInfo({...info, name: e.target.value})}
                className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Khối</label>
              <input 
                type="number" 
                value={info.grade} 
                onChange={(e) => setInfo({...info, grade: parseInt(e.target.value)})}
                className="w-full border border-gray-300 p-2 rounded-lg"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Năm học</label>
            <input 
              type="text" 
              value={info.academicYear} 
              onChange={(e) => setInfo({...info, academicYear: e.target.value})}
              className="w-full border border-gray-300 p-2 rounded-lg"
              placeholder="Ví dụ: 2024-2025"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Giáo viên chủ nhiệm</label>
            <input 
              type="text" 
              value={info.homeroomTeacher} 
              onChange={(e) => setInfo({...info, homeroomTeacher: e.target.value})}
              className="w-full border border-gray-300 p-2 rounded-lg"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ghi chú / Mô tả</label>
            <textarea 
              value={info.note || ''} 
              onChange={(e) => setInfo({...info, note: e.target.value})}
              className="w-full border border-gray-300 p-2 rounded-lg"
              rows={4}
            />
          </div>

          {message && (
            <div className="p-3 bg-green-50 text-green-700 rounded-lg text-sm">
              {message}
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button 
              type="submit" 
              disabled={loading}
              className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              <Save className="w-4 h-4 mr-2" />
              Lưu thay đổi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClassInfoManager;