import React, { useEffect, useState } from 'react';
import { useDataProvider } from '../../core/provider';
import { Task, TaskReply, Student } from '../../core/types';
import { CheckSquare, Clock, Send, Paperclip } from 'lucide-react';

const AppTasks = () => {
  const provider = useDataProvider();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [student, setStudent] = useState<Student | null>(null);
  const [replies, setReplies] = useState<TaskReply[]>([]);
  
  // Reply Form State
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadData = async () => {
       const s = await provider.getStudent('s1'); // Mock logged in student
       setStudent(s || null);
       const tList = await provider.listTasks();
       setTasks(tList);

       if (s) {
           // Fetch all replies (in a real app, optimize this or fetch per task)
           // For mock, we can iterate tasks and fetch replies
           const allReplies: TaskReply[] = [];
           for (const t of tList) {
               const r = await provider.getTaskReplies(t.id);
               const myReply = r.find(x => x.studentId === s.id);
               if (myReply) allReplies.push(myReply);
           }
           setReplies(allReplies);
       }
    };
    loadData();
  }, [provider]);

  const handleSubmitReply = async (taskId: string) => {
    if (!student || !replyText) return;
    setSubmitting(true);
    
    await provider.replyTask({
        taskId,
        studentId: student.id,
        parentId: 'p1', // Mock parent ID
        replyText,
        attachmentsJson: attachmentUrl,
        createdAt: new Date().toISOString()
    });

    // Refresh replies
    const r = await provider.getTaskReplies(taskId);
    const myReply = r.find(x => x.studentId === student.id);
    if (myReply) {
        setReplies(prev => [...prev.filter(x => x.taskId !== taskId), myReply]);
    }

    setSubmitting(false);
    setExpandedTaskId(null);
    setReplyText('');
    setAttachmentUrl('');
  };

  if (!student) return <div>Đang tải...</div>;

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center space-x-2 text-gray-800 mb-4">
        <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
          <CheckSquare className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold">Nhắc việc & Bài tập</h2>
      </div>

      <div className="space-y-4">
        {tasks.length === 0 ? (
          <div className="text-center text-gray-500 py-10 bg-white rounded-xl shadow-sm">
            Không có công việc nào.
          </div>
        ) : (
          tasks.map(task => {
            const myReply = replies.find(r => r.taskId === task.id);
            const isDue = new Date(task.dueDate) < new Date();
            
            return (
                <div 
                key={task.id} 
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
                >
                <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-gray-900 text-lg">{task.title}</h3>
                        {myReply ? (
                             <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded">Đã xong</span>
                        ) : (
                             isDue ? (
                                <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-bold rounded">Quá hạn</span>
                             ) : (
                                <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-bold rounded">Đang thực hiện</span>
                             )
                        )}
                    </div>
                    <p className="text-gray-600 mb-3">{task.description}</p>
                    
                    <div className="flex items-center text-sm text-gray-500 border-t border-gray-100 pt-3">
                        <Clock className="w-4 h-4 mr-1" />
                        Hạn nộp: <span className="font-medium ml-1 text-gray-700">{new Date(task.dueDate).toLocaleDateString('vi-VN')}</span>
                    </div>
                </div>

                {/* Reply Section */}
                {task.requireReply && (
                    <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
                        {myReply ? (
                            <div>
                                <p className="text-sm font-bold text-gray-700 mb-1">Phản hồi của bạn:</p>
                                <p className="text-sm text-gray-600">{myReply.replyText}</p>
                                {myReply.attachmentsJson && (
                                     <a href={myReply.attachmentsJson} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline mt-1 inline-flex items-center">
                                         <Paperclip className="w-3 h-3 mr-1" /> Link đính kèm
                                     </a>
                                )}
                                <p className="text-xs text-gray-400 mt-1">Gửi lúc: {new Date(myReply.createdAt).toLocaleString('vi-VN')}</p>
                            </div>
                        ) : (
                            expandedTaskId === task.id ? (
                                <div className="space-y-3">
                                    <textarea 
                                        className="w-full p-2 border rounded text-sm"
                                        rows={3}
                                        placeholder="Nhập nội dung phản hồi..."
                                        value={replyText}
                                        onChange={e => setReplyText(e.target.value)}
                                    />
                                    <div className="flex items-center space-x-2">
                                        <Paperclip className="w-4 h-4 text-gray-400" />
                                        <input 
                                            type="text" 
                                            className="flex-1 p-2 border rounded text-sm"
                                            placeholder="Dán link bài tập (Google Drive, v.v...)"
                                            value={attachmentUrl}
                                            onChange={e => setAttachmentUrl(e.target.value)}
                                        />
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <button 
                                            onClick={() => setExpandedTaskId(null)}
                                            className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-200 rounded"
                                        >
                                            Hủy
                                        </button>
                                        <button 
                                            onClick={() => handleSubmitReply(task.id)}
                                            disabled={submitting || !replyText}
                                            className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center"
                                        >
                                            <Send className="w-3 h-3 mr-1" /> Gửi
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <button 
                                    onClick={() => setExpandedTaskId(task.id)}
                                    className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-blue-500 hover:text-blue-500 transition-colors"
                                >
                                    Gửi phản hồi / Nộp bài
                                </button>
                            )
                        )}
                    </div>
                )}
                </div>
            )
          })
        )}
      </div>
    </div>
  );
};

export default AppTasks;