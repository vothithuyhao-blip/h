import React, { useEffect, useState } from 'react';
import { useDataProvider } from '../../core/provider';
import { Announcement, TargetAudience } from '../../core/types';
import { Plus, Edit2, Trash2, Pin, PinOff, Users, User, UserCheck } from 'lucide-react';
import { Modal } from '../../components/Modal';

const AnnouncementsAdmin = () => {
  const provider = useDataProvider();
  const [list, setList] = useState<Announcement[]>([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Announcement>>({
    classId: 'c1',
    title: '',
    content: '',
    target: 'ALL',
    pinned: false,
    createdAt: ''
  });

  const loadData = async () => {
    const data = await provider.listAnnouncements();
    setList(data);
  };

  useEffect(() => {
    loadData();
  }, [provider]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ classId: 'c1', title: '', content: '', target: 'ALL', pinned: false, createdAt: new Date().toISOString() });
    setModalOpen(true);
  };

  const handleOpenEdit = (item: Announcement) => {
    setEditingId(item.id);
    setFormData(item);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc muốn xóa thông báo này?')) {
      await provider.removeAnnouncement(id);
      loadData();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.content) return;

    if (editingId) {
      await provider.updateAnnouncement({ ...formData, id: editingId } as Announcement);
    } else {
      await provider.addAnnouncement(formData as Omit<Announcement, 'id'>);
    }
    setModalOpen(false);
    loadData();
  };

  const togglePin = async (item: Announcement) => {
    await provider.updateAnnouncement({ ...item, pinned: !item.pinned });
    loadData();
  };

  const getTargetIcon = (target: TargetAudience) => {
    switch (target) {
        case 'PARENT': return <UserCheck className="w-4 h-4 text-blue-500" />;
        case 'STUDENT': return <User className="w-4 h-4 text-green-500" />;
        default: return <Users className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Quản lý Thông báo</h2>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4 mr-2" />
          Tạo thông báo
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="px-6 py-3 font-medium">Tiêu đề</th>
                <th className="px-6 py-3 font-medium">Nội dung</th>
                <th className="px-6 py-3 font-medium">Đối tượng</th>
                <th className="px-6 py-3 font-medium">Ghim</th>
                <th className="px-6 py-3 font-medium">Ngày tạo</th>
                <th className="px-6 py-3 font-medium text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {list.length === 0 ? (
                <tr><td colSpan={6} className="p-6 text-center text-gray-500">Chưa có thông báo nào.</td></tr>
              ) : (
                list.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.title}</td>
                    <td className="px-6 py-4 text-gray-600 truncate max-w-xs">{item.content}</td>
                    <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm">
                            {getTargetIcon(item.target)}
                            <span>{item.target === 'ALL' ? 'Tất cả' : item.target === 'PARENT' ? 'Phụ huynh' : 'Học sinh'}</span>
                        </div>
                    </td>
                    <td className="px-6 py-4">
                       <button onClick={() => togglePin(item)} className={`p-1 rounded hover:bg-gray-100 ${item.pinned ? 'text-orange-500' : 'text-gray-400'}`}>
                         {item.pinned ? <Pin className="w-5 h-5 fill-current" /> : <PinOff className="w-5 h-5" />}
                       </button>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-sm">
                        {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 text-right">
                       <button onClick={() => handleOpenEdit(item)} className="p-2 text-blue-600 hover:bg-blue-50 rounded mr-1">
                         <Edit2 className="w-4 h-4" />
                       </button>
                       <button onClick={() => handleDelete(item.id)} className="p-2 text-red-600 hover:bg-red-50 rounded">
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
        title={editingId ? "Cập nhật thông báo" : "Tạo thông báo mới"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Tiêu đề</label>
            <input 
              type="text" required 
              className="w-full border p-2 rounded"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nội dung</label>
            <textarea 
              rows={4} required 
              className="w-full border p-2 rounded"
              value={formData.content}
              onChange={e => setFormData({...formData, content: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Đối tượng</label>
              <select 
                className="w-full border p-2 rounded"
                value={formData.target}
                onChange={e => setFormData({...formData, target: e.target.value as TargetAudience})}
              >
                <option value="ALL">Tất cả</option>
                <option value="PARENT">Phụ huynh</option>
                <option value="STUDENT">Học sinh</option>
              </select>
            </div>
            <div className="flex items-center pt-6">
               <label className="flex items-center space-x-2 cursor-pointer">
                 <input 
                    type="checkbox" 
                    className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                    checked={formData.pinned}
                    onChange={e => setFormData({...formData, pinned: e.target.checked})}
                 />
                 <span className="text-sm font-medium text-gray-700">Ghim lên đầu</span>
               </label>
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

export default AnnouncementsAdmin;