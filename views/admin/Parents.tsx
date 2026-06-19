import React, { useEffect, useState } from 'react';
import { useDataProvider } from '../../core/provider';
import { Parent, Student } from '../../core/types';
import { Plus, Search, Trash2, Edit2, Phone, Mail } from 'lucide-react';
import { Modal } from '../../components/Modal';

const ParentList = () => {
  const provider = useDataProvider();
  const [parents, setParents] = useState<Parent[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal State
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Parent>>({
    name: '',
    phone: '',
    email: '',
    relationship: 'Bố',
    studentId: ''
  });

  const loadData = async () => {
    setLoading(true);
    const [pList, sList] = await Promise.all([
      provider.listParents(),
      provider.listStudents()
    ]);
    setParents(pList);
    setStudents(sList);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [provider]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ name: '', phone: '', email: '', relationship: 'Bố', studentId: students[0]?.id || '' });
    setModalOpen(true);
  };

  const handleOpenEdit = (parent: Parent) => {
    setEditingId(parent.id);
    setFormData(parent);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.studentId) return;

    if (editingId) {
      await provider.updateParent({ ...formData, id: editingId } as Parent);
    } else {
      await provider.addParent(formData as Omit<Parent, 'id'>);
    }
    setModalOpen(false);
    loadData();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc muốn xóa phụ huynh này?')) {
      await provider.removeParent(id);
      loadData();
    }
  };

  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || 'Unknown';

  const filteredParents = parents.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    getStudentName(p.studentId).toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Danh sách Phụ huynh</h2>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm phụ huynh
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Tìm kiếm theo tên PH hoặc HS..." 
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="px-6 py-3 font-medium">Họ tên</th>
                <th className="px-6 py-3 font-medium">Liên hệ</th>
                <th className="px-6 py-3 font-medium">Quan hệ</th>
                <th className="px-6 py-3 font-medium">Phụ huynh của</th>
                <th className="px-6 py-3 font-medium text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-4 text-center">Đang tải...</td></tr>
              ) : filteredParents.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-4 text-center text-gray-500">Không tìm thấy dữ liệu</td></tr>
              ) : (
                filteredParents.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{p.name}</td>
                    <td className="px-6 py-4 text-gray-600">
                      <div className="flex flex-col text-sm">
                        <span className="flex items-center gap-1"><Phone className="w-3 h-3"/> {p.phone}</span>
                        <span className="flex items-center gap-1 text-gray-400"><Mail className="w-3 h-3"/> {p.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{p.relationship}</td>
                    <td className="px-6 py-4">
                      <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-sm font-medium">
                        {getStudentName(p.studentId)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <button onClick={() => handleOpenEdit(p)} className="p-2 text-blue-600 hover:bg-blue-50 rounded mr-1">
                         <Edit2 className="w-4 h-4" />
                       </button>
                       <button onClick={() => handleDelete(p.id)} className="p-2 text-red-600 hover:bg-red-50 rounded">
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

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setModalOpen(false)}
        title={editingId ? "Cập nhật phụ huynh" : "Thêm phụ huynh mới"}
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
              <label className="block text-sm font-medium mb-1">Số điện thoại</label>
              <input 
                type="text" required 
                className="w-full border p-2 rounded"
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
              />
            </div>
             <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input 
                type="email" 
                className="w-full border p-2 rounded"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
               <label className="block text-sm font-medium mb-1">Quan hệ</label>
               <select 
                className="w-full border p-2 rounded"
                value={formData.relationship}
                onChange={e => setFormData({...formData, relationship: e.target.value})}
              >
                <option value="Bố">Bố</option>
                <option value="Mẹ">Mẹ</option>
                <option value="Ông">Ông</option>
                <option value="Bà">Bà</option>
                <option value="Khác">Khác</option>
              </select>
            </div>
            <div>
               <label className="block text-sm font-medium mb-1">Phụ huynh của em</label>
               <select 
                className="w-full border p-2 rounded"
                value={formData.studentId}
                onChange={e => setFormData({...formData, studentId: e.target.value})}
                required
              >
                <option value="">-- Chọn học sinh --</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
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

export default ParentList;