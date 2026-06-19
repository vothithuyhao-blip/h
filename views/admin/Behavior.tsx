import React, { useEffect, useState } from 'react';
import { useDataProvider } from '../../core/provider';
import { Student, Behavior, BehaviorType } from '../../core/types';
import { Star, ThumbsDown, ThumbsUp, Trash2, Edit2, Filter, Plus } from 'lucide-react';
import { Modal } from '../../components/Modal';

const BehaviorPage = () => {
  const provider = useDataProvider();
  const [students, setStudents] = useState<Student[]>([]);
  const [behaviors, setBehaviors] = useState<(Behavior & { studentName?: string })[]>([]);
  
  // Filter State
  const [filterStudentId, setFilterStudentId] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 8) + '01'); // Start of month
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  // Modal State
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Behavior>>({
    studentId: '',
    date: new Date().toISOString().split('T')[0],
    type: BehaviorType.PRAISE,
    points: 1,
    content: ''
  });

  const loadData = async () => {
    const sList = await provider.listStudents();
    setStudents(sList);
    
    const bList = await provider.getBehaviors({
      studentId: filterStudentId || undefined,
      startDate,
      endDate
    });

    // Map student names to behaviors for display
    const bListWithNames = bList.map(b => ({
      ...b,
      studentName: sList.find(s => s.id === b.studentId)?.name || 'Unknown'
    })).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    setBehaviors(bListWithNames);
  };

  useEffect(() => {
    loadData();
  }, [provider, filterStudentId, startDate, endDate]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      studentId: filterStudentId || (students[0]?.id || ''),
      date: new Date().toISOString().split('T')[0],
      type: BehaviorType.PRAISE,
      points: 1,
      content: ''
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (b: Behavior) => {
    setEditingId(b.id);
    setFormData(b);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc muốn xóa ghi nhận này?')) {
      await provider.removeBehavior(id);
      loadData();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.studentId || !formData.content) return;

    // Adjust points sign based on type logic (usually Warn is negative)
    // However, the input allows explicit number. Let's auto-fix sign if user forgets.
    let finalPoints = formData.points || 0;
    if (formData.type === BehaviorType.WARN && finalPoints > 0) finalPoints = -finalPoints;
    if (formData.type === BehaviorType.PRAISE && finalPoints < 0) finalPoints = Math.abs(finalPoints);

    const payload = { ...formData, points: finalPoints } as Behavior;

    if (editingId) {
      await provider.updateBehavior({ ...payload, id: editingId });
    } else {
      await provider.addBehavior(payload as Omit<Behavior, 'id'>);
    }
    setModalOpen(false);
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Rèn luyện & Nề nếp</h2>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm ghi nhận
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-1">
          <label className="block text-xs font-medium text-gray-500 mb-1">Học sinh</label>
          <select 
            className="w-full border p-2 rounded-lg text-sm"
            value={filterStudentId}
            onChange={e => setFilterStudentId(e.target.value)}
          >
            <option value="">-- Tất cả --</option>
            {students.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Từ ngày</label>
          <input 
            type="date" 
            className="w-full border p-2 rounded-lg text-sm"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Đến ngày</label>
          <input 
            type="date" 
            className="w-full border p-2 rounded-lg text-sm"
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
          />
        </div>
         <div className="flex items-end">
           <button onClick={() => loadData()} className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium flex justify-center items-center">
             <Filter className="w-4 h-4 mr-2" />
             Lọc dữ liệu
           </button>
         </div>
      </div>

      {/* List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {behaviors.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Chưa có dữ liệu nào trong khoảng thời gian này.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-500 text-sm">
                <tr>
                  <th className="px-6 py-3 font-medium">Ngày</th>
                  <th className="px-6 py-3 font-medium">Học sinh</th>
                  <th className="px-6 py-3 font-medium">Loại</th>
                  <th className="px-6 py-3 font-medium">Nội dung</th>
                  <th className="px-6 py-3 font-medium text-center">Điểm</th>
                  <th className="px-6 py-3 font-medium text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {behaviors.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-600 text-sm whitespace-nowrap">{b.date}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">{b.studentName}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold flex items-center w-fit gap-1 ${b.type === BehaviorType.PRAISE ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                         {b.type === BehaviorType.PRAISE ? <ThumbsUp className="w-3 h-3"/> : <ThumbsDown className="w-3 h-3"/>}
                         {b.type === BehaviorType.PRAISE ? 'Khen ngợi' : 'Nhắc nhở'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{b.content}</td>
                    <td className="px-6 py-4 text-center font-bold">
                       <span className={b.points > 0 ? 'text-green-600' : 'text-red-600'}>
                         {b.points > 0 ? '+' : ''}{b.points}
                       </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <button onClick={() => handleOpenEdit(b)} className="p-2 text-blue-600 hover:bg-blue-50 rounded mr-1">
                         <Edit2 className="w-4 h-4" />
                       </button>
                       <button onClick={() => handleDelete(b.id)} className="p-2 text-red-600 hover:bg-red-50 rounded">
                         <Trash2 className="w-4 h-4" />
                       </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setModalOpen(false)} 
        title={editingId ? "Cập nhật ghi nhận" : "Thêm ghi nhận mới"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Học sinh</label>
            <select 
              className="w-full border p-2 rounded-lg"
              value={formData.studentId}
              onChange={e => setFormData({...formData, studentId: e.target.value})}
              required
              disabled={!!editingId && !!formData.studentId} // Lock student on edit if desired, or allow change
            >
              <option value="">-- Chọn học sinh --</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ngày ghi nhận</label>
            <input 
              type="date" 
              className="w-full border p-2 rounded-lg"
              value={formData.date}
              onChange={e => setFormData({...formData, date: e.target.value})}
              required
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
             <button
                type="button"
                onClick={() => setFormData({...formData, type: BehaviorType.PRAISE, points: 1})}
                className={`p-3 rounded-lg border flex flex-col items-center justify-center transition-all ${
                  formData.type === BehaviorType.PRAISE 
                    ? 'bg-green-50 border-green-500 text-green-700 ring-1 ring-green-500' 
                    : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                }`}
              >
                <ThumbsUp className="w-6 h-6 mb-1" />
                <span className="text-sm font-medium">Khen ngợi</span>
              </button>
              <button
                type="button"
                onClick={() => setFormData({...formData, type: BehaviorType.WARN, points: 1})} // Default UI shows positive, logic flips sign
                className={`p-3 rounded-lg border flex flex-col items-center justify-center transition-all ${
                  formData.type === BehaviorType.WARN
                    ? 'bg-red-50 border-red-500 text-red-700 ring-1 ring-red-500' 
                    : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                }`}
              >
                <ThumbsDown className="w-6 h-6 mb-1" />
                <span className="text-sm font-medium">Nhắc nhở</span>
              </button>
          </div>

          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Điểm số (Độ lớn)</label>
             <input 
                type="number" min="1" max="100"
                className="w-full border p-2 rounded-lg"
                value={Math.abs(formData.points || 0)}
                onChange={e => setFormData({...formData, points: parseInt(e.target.value)})}
             />
             <p className="text-xs text-gray-400 mt-1">
               {formData.type === BehaviorType.WARN ? 'Hệ thống sẽ tự động trừ điểm này.' : 'Điểm sẽ được cộng vào tổng.'}
             </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nội dung / Lý do</label>
            <textarea 
              rows={3}
              className="w-full border p-2 rounded-lg"
              placeholder="Nhập nội dung chi tiết..."
              value={formData.content}
              onChange={e => setFormData({...formData, content: e.target.value})}
              required
            />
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

export default BehaviorPage;