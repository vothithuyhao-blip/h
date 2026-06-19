import React, { useEffect, useState, useRef } from 'react';
import { useDataProvider } from '../../core/provider';
import { MessageThread, Message, Student } from '../../core/types';
import { Search, Send, User, MessageCircle } from 'lucide-react';

const MessagesAdmin = () => {
  const provider = useDataProvider();
  const [students, setStudents] = useState<Student[]>([]);
  const [threads, setThreads] = useState<MessageThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initData = async () => {
        const [sList, tList] = await Promise.all([
            provider.listStudents(),
            provider.listThreads()
        ]);
        setStudents(sList);
        setThreads(tList);
        // Automatically select the first thread if exists
        if (tList.length > 0) setActiveThreadId(tList[0].id);
    };
    initData();
  }, [provider]);

  // Poll for messages or reload when thread changes
  useEffect(() => {
    if (activeThreadId) {
        loadMessages(activeThreadId);
    }
  }, [activeThreadId, provider]);

  const loadMessages = async (threadId: string) => {
      const msgs = await provider.getMessages(threadId);
      setMessages(msgs);
      setTimeout(() => scrollToBottom(), 100);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThreadId || !inputText.trim()) return;

    await provider.sendMessage(activeThreadId, 'TEACHER', inputText);
    setInputText('');
    loadMessages(activeThreadId);
    // Refresh threads to update lastMessageAt order
    const tList = await provider.listThreads();
    setThreads(tList);
  };

  const handleSelectStudent = async (student: Student) => {
      // Find existing thread or create one locally to display (in mock, getOrCreate handles it)
      const thread = await provider.getOrCreateThread(student.id, `PHHS ${student.name}`);
      // If newly created, add to list
      if (!threads.find(t => t.id === thread.id)) {
          setThreads([thread, ...threads]);
      }
      setActiveThreadId(thread.id);
  };

  const getThreadDisplayName = (thread: MessageThread) => {
      // If we have student list, we can format name better, else use thread title
      return thread.title; 
  };

  return (
    <div className="h-[calc(100vh-140px)] flex bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Sidebar: Student List / Threads */}
      <div className="w-1/3 border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200 bg-gray-50">
           <h3 className="font-bold text-gray-700 mb-2">Hộp thư</h3>
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Tìm học sinh..." 
                className="w-full pl-9 pr-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
           </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
            {/* List Threads first (Active chats) */}
            {threads.map(t => (
                <div 
                    key={t.id}
                    onClick={() => setActiveThreadId(t.id)}
                    className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${activeThreadId === t.id ? 'bg-blue-50 border-l-4 border-l-blue-600' : ''}`}
                >
                    <div className="flex items-center justify-between">
                         <span className="font-medium text-gray-800 text-sm truncate">{getThreadDisplayName(t)}</span>
                         <span className="text-[10px] text-gray-400">{new Date(t.lastMessageAt).toLocaleDateString('vi-VN')}</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-500 mt-1">
                        <MessageCircle className="w-3 h-3 mr-1" />
                        <span className="truncate">Nhấn để xem tin nhắn</span>
                    </div>
                </div>
            ))}

            <div className="p-2 bg-gray-100 text-xs font-bold text-gray-500 uppercase mt-2">Danh sách lớp</div>
            {/* List all students to start new chat */}
            {students.filter(s => !threads.find(t => t.threadKey === s.id)).map(s => (
                <div 
                    key={s.id} 
                    onClick={() => handleSelectStudent(s)}
                    className="p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 flex items-center gap-2"
                >
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                        {s.name.charAt(0)}
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-700">{s.name}</p>
                        <p className="text-xs text-gray-400">Chưa có tin nhắn</p>
                    </div>
                </div>
            ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-gray-50">
        {activeThreadId ? (
            <>
                {/* Chat Header */}
                <div className="p-4 bg-white border-b border-gray-200 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                         <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                             <User className="w-6 h-6" />
                         </div>
                         <div>
                             <h3 className="font-bold text-gray-800">
                                 {threads.find(t => t.id === activeThreadId)?.title || 'Cuộc hội thoại'}
                             </h3>
                             <span className="text-xs text-green-600 flex items-center">
                                 <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span> Online
                             </span>
                         </div>
                    </div>
                </div>

                {/* Messages List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.map(msg => {
                        const isMe = msg.fromRole === 'TEACHER';
                        return (
                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[70%] rounded-2xl px-4 py-2 shadow-sm text-sm ${
                                    isMe 
                                    ? 'bg-blue-600 text-white rounded-br-none' 
                                    : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
                                }`}>
                                    <p>{msg.content}</p>
                                    <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-blue-100' : 'text-gray-400'}`}>
                                        {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </p>
                                </div>
                            </div>
                        )
                    })}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white border-t border-gray-200">
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                        <input 
                            type="text" 
                            className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                            placeholder="Nhập tin nhắn..."
                            value={inputText}
                            onChange={e => setInputText(e.target.value)}
                        />
                        <button 
                            type="submit" 
                            disabled={!inputText.trim()}
                            className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </form>
                </div>
            </>
        ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                <MessageCircle className="w-16 h-16 mb-4 opacity-20" />
                <p>Chọn một cuộc hội thoại để bắt đầu</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default MessagesAdmin;