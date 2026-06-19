import React, { useEffect, useState } from 'react';
import { useDataProvider } from '../../core/provider';
import { Announcement } from '../../core/types';
import { Megaphone, Pin, Clock } from 'lucide-react';

const AnnouncementsApp = () => {
  const provider = useDataProvider();
  const [list, setList] = useState<Announcement[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const data = await provider.listAnnouncements();
      // Filter target (mock: assuming current user is Parent)
      const filtered = data.filter(a => a.target === 'ALL' || a.target === 'PARENT');
      setList(filtered);
    };
    loadData();
  }, [provider]);

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center space-x-2 text-gray-800 mb-4">
        <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
          <Megaphone className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold">Thông báo lớp học</h2>
      </div>

      <div className="space-y-4">
        {list.length === 0 ? (
          <div className="text-center text-gray-500 py-10 bg-white rounded-xl shadow-sm">
            Không có thông báo nào.
          </div>
        ) : (
          list.map(item => (
            <div 
              key={item.id} 
              className={`bg-white rounded-xl shadow-sm border p-4 transition-shadow hover:shadow-md ${item.pinned ? 'border-orange-200 bg-orange-50/30' : 'border-gray-200'}`}
            >
              <div className="flex justify-between items-start">
                <h3 className={`font-bold text-lg mb-2 ${item.pinned ? 'text-orange-900' : 'text-gray-900'}`}>
                   {item.pinned && <Pin className="w-4 h-4 inline-block mr-2 text-orange-500 fill-current" />}
                   {item.title}
                </h3>
                <span className="text-xs text-gray-400 flex items-center shrink-0 ml-2">
                  <Clock className="w-3 h-3 mr-1" />
                  {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                </span>
              </div>
              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{item.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AnnouncementsApp;