import React, { useEffect, useState, useRef } from 'react';
import { useDataProvider } from '../../core/provider';
import { MessageThread, Message, Student } from '../../core/types';
import { Send, User, AlertCircle } from 'lucide-react';

const AppMessages = () => {
  const provider = useDataProvider();
  const [student, setStudent] = useState<Student | null>(null);
  const [thread, setThread] = useState<MessageThread | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
        // Mock Login: s1
        const s = await provider.getStudent('s1');
        setStudent(s || null);
        
        if (s) {
            // Find or Create thread for this student
            const t = await provider.getOrCreateThread(s.id, `PHHS ${s.name}`);
            setThread(t);
            const msgs = await provider.getMessages(t.id);
            setMessages(msgs);
            setTimeout(() => scrollToBottom(), 100);
        }
        setLoading(false);
    };
    init();
  }, [provider]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!thread || !inputText.trim()) return;

    // Send as PARENT
    const newMsg = await provider.sendMessage(thread.id, 'PARENT', inputText);
    setMessages([...messages, newMsg]);
    setInputText('');
    setTimeout(() => scrollToBottom(), 100);
  };

  if (loading) return <div>Đang tải...</div>;
  if (!student) return <div>Không tìm thấy thông tin học sinh.</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-w-2xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-emerald-600 text-white flex items-center justify-between shadow-md z-10">
            <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm border border-white/30">
                        <User className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold">GVCN Lớp {student.classId}</h3>
                        <span className="text-xs text-emerald-100 opacity-90">Phản hồi trong 24h</span>
                    </div>
            </div>
            <AlertCircle className="w-5 h-5 opacity-50" />
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
             {messages.length === 0 ? (
                 <div className="text-center text-gray-400 mt-10">
                     <p>Bắt đầu cuộc trò chuyện với giáo viên chủ nhiệm.</p>
                 </div>
             ) : (
                messages.map(msg => {
                    const isMe = msg.fromRole === 'PARENT'; // Or STUDENT
                    return (
                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[75%] rounded-2xl px-4 py-2 shadow-sm text-sm ${
                                isMe 
                                ? 'bg-emerald-600 text-white rounded-br-none' 
                                : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
                            }`}>
                                <p>{msg.content}</p>
                                <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-emerald-100' : 'text-gray-400'}`}>
                                    {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </p>
                            </div>
                        </div>
                    )
                })
             )}
             <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 bg-white border-t border-gray-200">
            <form onSubmit={handleSendMessage} className="flex gap-2 items-end">
                <textarea 
                    className="flex-1 border border-gray-300 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 resize-none max-h-24"
                    rows={1}
                    placeholder="Nhập tin nhắn..."
                    value={inputText}
                    onChange={e => setInputText(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage(e);
                        }
                    }}
                />
                <button 
                    type="submit" 
                    disabled={!inputText.trim()}
                    className="p-3 bg-emerald-600 text-white rounded-full hover:bg-emerald-700 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed mb-0.5"
                >
                    <Send className="w-5 h-5" />
                </button>
            </form>
        </div>
    </div>
  );
};

export default AppMessages;