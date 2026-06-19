import React, { useEffect, useState } from 'react';
import { useDataProvider } from '../../core/provider';
import { Student } from '../../core/types';
import { Plus, Search, Trash2, Edit2, Filter } from 'lucide-react';
import { Modal } from '../../components/Modal';

const StudentList = () => {
  const provider = useDataProvider();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal & Form State
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Student>>({
    classId: 'c1', // Default class
    name: '',
    dob: '',
    gender: 'Nam',
    address: '',
    status: 'Đang học'
  });

  const loadStudents = async () => {
    setLoading(true);
    const list = await provider.listStudents();
    setStudents(list);
    setLoading(false);
  };

  useEffect(() => {
    loadStudents();
  }, [provider]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ classId: 'c1', name: '', dob: '', gender: 'Nam', address: '', status: 'Đang học' });
    setModalOpen(true);
  };

  const handleOpenEdit = (student: Student) => {
    setEditingId(student.id);
    setFormData(student);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    if (editingId) {
      await provider.updateStudent({ ...formData, id: editingId } as Student);
    } else {
      await provider.addStudent(formData as Omit<Student, 'id'>);
    }
    setModalOpen(false);
    loadStudents();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc muốn xóa học sinh này?')) {
      await provider.removeStudent(id);
      loadStudents();
    }
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Danh sách học sinh</h2>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm học sinh
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Tìm kiếm học sinh..." 
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center text-sm text-gray-500">
            <Filter className="w-4 h-4 mr-1" />
            Lọc theo lớp: 10A1 (Default)
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="px-6 py-3 font-medium">Họ tên</th>
                <th className="px-6 py-3 font-medium">Ngày sinh</th>
                <th className="px-6 py-3 font-medium">Giới tính</th>
                <th className="px-6 py-3 font-medium">Địa chỉ</th>
                <th className="px-6 py-3 font-medium">Trạng thái</th>
                <th className="px-6 py-3 font-medium text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-4 text-center">Đang tải...</td></tr>
              ) : filteredStudents.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-4 text-center text-gray-500">Không tìm thấy học sinh nào</td></tr>
              ) : (
                filteredStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{s.name}</td>
                    <td className="px-6 py-4 text-gray-600">{s.dob}</td>
                    <td className="px-6 py-4 text-gray-600">
                      <span className={`px-2 py-1 rounded-full text-xs ${s.gender === 'Nam' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'}`}>
                        {s.gender}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600 truncate max-w-xs">{s.address}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-1 rounded-full ${s.status === 'Đang học' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <button onClick={() => handleOpenEdit(s)} className="p-2 text-blue-600 hover:bg-blue-50 rounded mr-1">
                         <Edit2 className="w-4 h-4" />
                       </button>
                       <button onClick={() => handleDelete(s.id)} className="p-2 text-red-600 hover:bg-red-50 rounded">
                         <Trash2 className="w-4 h-4" />
                       </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setModalOpen(false)}
        title={editingId ? "Cập nhật học sinh" : "Thêm học sinh mới"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Họ và tên</label>
            <input 
              type="text" required 
              className="w-full border p-2 rounded"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Ngày sinh</label>
              <input 
                type="date" required 
                className="w-full border p-2 rounded"
                value={formData.dob}
                onChange={e => setFormData({...formData, dob: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Giới tính</label>
              <select 
                className="w-full border p-2 rounded"
                value={formData.gender}
                onChange={e => setFormData({...formData, gender: e.target.value as 'Nam' | 'Nữ'})}
              >
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Địa chỉ</label>
            <input 
              type="text" 
              className="w-full border p-2 rounded"
              value={formData.address}
              onChange={e => setFormData({...formData, address: e.target.value})}
            />
          </div>
           <div>
            <label className="block text-sm font-medium mb-1">Trạng thái</label>
            <select 
                className="w-full border p-2 rounded"
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value as any})}
              >
                <option value="Đang học">Đang học</option>
                <option value="Đã chuyển">Đã chuyển</option>
                <option value="Nghỉ học">Nghỉ học</option>
              </select>
          </div>
          <div className="flex justify-end pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-gray-600 mr-2">Hủy</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Lưu</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StudentList;