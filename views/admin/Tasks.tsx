import React, { useEffect, useState } from 'react';
import { useDataProvider } from '../../core/provider';
import { Task, Student, TaskReply } from '../../core/types';
import { Plus, Edit2, Trash2, CheckSquare, MessageSquare, X, Eye, ExternalLink } from 'lucide-react';
import { Modal } from '../../components/Modal';

const TasksAdmin = () => {
  const provider = useDataProvider();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  
  // Modal State
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Task>>({
    classId: 'c1',
    title: '',
    description: '',
    dueDate: '',
    requireReply: false,
    createdAt: ''
  });

  // Reply View State
  const [viewingTask, setViewingTask] = useState<Task | null>(null);
  const [replies, setReplies] = useState<TaskReply[]>([]);
  const [isRepliesOpen, setRepliesOpen] = useState(false);

  const loadData = async () => {
    const [tList, sList] = await Promise.all([
        provider.listTasks(),
        provider.listStudents()
    ]);
    setTasks(tList);
    setStudents(sList);
  };

  useEffect(() => {
    loadData();
  }, [provider]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ 
        classId: 'c1', 
        title: '', 
        description: '', 
        dueDate: new Date().toISOString().split('T')[0], 
        requireReply: false, 
        createdAt: new Date().toISOString() 
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (task: Task) => {
    setEditingId(task.id);
    setFormData(task);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc muốn xóa công việc này?')) {
      await provider.removeTask(id);
      loadData();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) return;

    if (editingId) {
      await provider.updateTask({ ...formData, id: editingId } as Task);
    } else {
      await provider.addTask(formData as Omit<Task, 'id'>);
    }
    setModalOpen(false);
    loadData();
  };

  const handleViewReplies = async (task: Task) => {
      setViewingTask(task);
      const r = await provider.getTaskReplies(task.id);
      setReplies(r);
      setRepliesOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Nhắc việc & Bài tập</h2>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4 mr-2" />
          Tạo việc mới
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="px-6 py-3 font-medium">Tiêu đề</th>
                <th className="px-6 py-3 font-medium">Nội dung</th>
                <th className="px-6 py-3 font-medium">Hạn nộp</th>
                <th className="px-6 py-3 font-medium text-center">Yêu cầu phản hồi</th>
                <th className="px-6 py-3 font-medium text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {tasks.length === 0 ? (
                <tr><td colSpan={5} className="p-6 text-center text-gray-500">Chưa có công việc nào.</td></tr>
              ) : (
                tasks.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.title}</td>
                    <td className="px-6 py-4 text-gray-600 truncate max-w-xs">{item.description}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(item.dueDate).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 text-center">
                        {item.requireReply ? (
                             <button 
                                onClick={() => handleViewReplies(item)}
                                className="inline-flex items-center px-2 py-1 bg-indigo-50 text-indigo-700 rounded text-xs font-medium hover:bg-indigo-100"
                             >
                                <MessageSquare className="w-3 h-3 mr-1" />
                                Xem phản hồi
                             </button>
                        ) : (
                            <span className="text-gray-400 text-xs">Không</span>
                        )}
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

      {/* Task Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setModalOpen(false)}
        title={editingId ? "Cập nhật công việc" : "Tạo công việc mới"}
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
            <label className="block text-sm font-medium mb-1">Nội dung chi tiết</label>
            <textarea 
              rows={4} required 
              className="w-full border p-2 rounded"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Hạn hoàn thành</label>
              <input 
                type="date" required 
                className="w-full border p-2 rounded"
                value={formData.dueDate}
                onChange={e => setFormData({...formData, dueDate: e.target.value})}
              />
            </div>
            <div className="flex items-center pt-6">
               <label className="flex items-center space-x-2 cursor-pointer">
                 <input 
                    type="checkbox" 
                    className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                    checked={formData.requireReply}
                    onChange={e => setFormData({...formData, requireReply: e.target.checked})}
                 />
                 <span className="text-sm font-medium text-gray-700">Yêu cầu phản hồi</span>
               </label>
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-gray-600 mr-2">Hủy</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Lưu</button>
          </div>
        </form>
      </Modal>

      {/* Replies Modal */}
      <Modal 
        isOpen={isRepliesOpen} 
        onClose={() => setRepliesOpen(false)}
        title={`Phản hồi: ${viewingTask?.title}`}
      >
        <div className="space-y-4 max-h-[60vh] overflow-y-auto">
            <div className="grid grid-cols-1 divide-y divide-gray-100">
                {students.map(student => {
                    const reply = replies.find(r => r.studentId === student.id);
                    return (
                        <div key={student.id} className="py-3 flex items-start justify-between">
                            <div>
                                <p className="font-bold text-gray-800">{student.name}</p>
                                {reply ? (
                                    <div className="mt-1">
                                        <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">{reply.replyText}</p>
                                        {reply.attachmentsJson && (
                                            <a href={reply.attachmentsJson} target="_blank" rel="noreferrer" className="text-xs text-blue-600 flex items-center mt-1 hover:underline">
                                                <ExternalLink className="w-3 h-3 mr-1" />
                                                Xem đính kèm
                                            </a>
                                        )}
                                        <p className="text-xs text-gray-400 mt-1">{new Date(reply.createdAt).toLocaleString('vi-VN')}</p>
                                    </div>
                                ) : (
                                    <p className="text-sm text-red-500 italic mt-1">Chưa phản hồi</p>
                                )}
                            </div>
                            <div className="ml-4">
                                {reply ? (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                        Đã nộp
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                                        Chưa nộp
                                    </span>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
      </Modal>
    </div>
  );
};

export default TasksAdmin;