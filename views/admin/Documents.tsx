import React, { useEffect, useState } from 'react';
import { useDataProvider } from '../../core/provider';
import { Document } from '../../core/types';
import { Plus, Edit2, Trash2, FileText, ExternalLink } from 'lucide-react';
import { Modal } from '../../components/Modal';

const DocumentsAdmin = () => {
  const provider = useDataProvider();
  const [list, setList] = useState<Document[]>([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Document>>({
    classId: 'c1',
    title: '',
    url: '',
    category: 'Nội quy',
    createdAt: ''
  });

  const loadData = async () => {
    const data = await provider.listDocuments();
    setList(data);
  };

  useEffect(() => {
    loadData();
  }, [provider]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ classId: 'c1', title: '', url: '', category: 'Nội quy', createdAt: new Date().toISOString() });
    setModalOpen(true);
  };

  const handleOpenEdit = (item: Document) => {
    setEditingId(item.id);
    setFormData(item);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc muốn xóa tài liệu này?')) {
      await provider.removeDocument(id);
      loadData();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.url) return;

    if (editingId) {
      await provider.updateDocument({ ...formData, id: editingId } as Document);
    } else {
      await provider.addDocument(formData as Omit<Document, 'id'>);
    }
    setModalOpen(false);
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Quản lý Tài liệu</h2>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm tài liệu
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="px-6 py-3 font-medium">Tiêu đề</th>
                <th className="px-6 py-3 font-medium">Danh mục</th>
                <th className="px-6 py-3 font-medium">Link</th>
                <th className="px-6 py-3 font-medium">Ngày tạo</th>
                <th className="px-6 py-3 font-medium text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {list.length === 0 ? (
                <tr><td colSpan={5} className="p-6 text-center text-gray-500">Chưa có tài liệu nào.</td></tr>
              ) : (
                list.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-500" />
                        {item.title}
                    </td>
                    <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600 font-medium">
                            {item.category}
                        </span>
                    </td>
                    <td className="px-6 py-4">
                       <a href={item.url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-1 text-sm">
                         Mở link <ExternalLink className="w-3 h-3" />
                       </a>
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
        title={editingId ? "Cập nhật tài liệu" : "Tạo tài liệu mới"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Tiêu đề tài liệu</label>
            <input 
              type="text" required 
              className="w-full border p-2 rounded"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
               <label className="block text-sm font-medium mb-1">Danh mục</label>
               <select 
                 className="w-full border p-2 rounded"
                 value={formData.category}
                 onChange={e => setFormData({...formData, category: e.target.value})}
               >
                 <option value="Nội quy">Nội quy</option>
                 <option value="Kế hoạch">Kế hoạch</option>
                 <option value="Biểu mẫu">Biểu mẫu</option>
                 <option value="Tài liệu học tập">Tài liệu học tập</option>
                 <option value="Khác">Khác</option>
               </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Đường dẫn (URL)</label>
              <input 
                type="text" required 
                className="w-full border p-2 rounded"
                placeholder="https://..."
                value={formData.url}
                onChange={e => setFormData({...formData, url: e.target.value})}
              />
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

export default DocumentsAdmin;