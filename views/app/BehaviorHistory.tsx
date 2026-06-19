import React, { useEffect, useState } from 'react';
import { useDataProvider } from '../../core/provider';
import { Behavior, BehaviorType, Student } from '../../core/types';
import { Star, ThumbsUp, ThumbsDown, Trophy } from 'lucide-react';

const BehaviorHistory = () => {
  const provider = useDataProvider();
  const [student, setStudent] = useState<Student | null>(null);
  const [behaviors, setBehaviors] = useState<Behavior[]>([]);

  useEffect(() => {
    const loadData = async () => {
      // Mock Login: Assuming Parent 1 -> Student 1 (s1)
      const s = await provider.getStudent('s1');
      if (s) {
        setStudent(s);
        const list = await provider.getBehaviors({ studentId: s.id });
        setBehaviors(list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      }
    };
    loadData();
  }, [provider]);

  if (!student) return <div className="p-4 text-center">Đang tải...</div>;

  const totalPoints = behaviors.reduce((acc, curr) => acc + curr.points, 0);
  const praiseCount = behaviors.filter(b => b.type === BehaviorType.PRAISE).length;
  const warnCount = behaviors.filter(b => b.type === BehaviorType.WARN).length;

  return (
    <div className="space-y-4">
      {/* Summary Card */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-lg font-bold text-gray-800 flex items-center mb-4">
          <Star className="w-5 h-5 mr-2 text-yellow-500" />
          Tổng kết rèn luyện
        </h2>
        <div className="grid grid-cols-3 gap-2">
           <div className="text-center p-3 bg-purple-50 rounded-lg">
             <Trophy className="w-6 h-6 mx-auto text-purple-600 mb-1" />
             <div className="text-2xl font-bold text-purple-700">{totalPoints}</div>
             <div className="text-xs text-purple-500 uppercase">Điểm thi đua</div>
           </div>
           <div className="text-center p-3 bg-green-50 rounded-lg">
             <ThumbsUp className="w-6 h-6 mx-auto text-green-600 mb-1" />
             <div className="text-2xl font-bold text-green-700">{praiseCount}</div>
             <div className="text-xs text-green-500 uppercase">Lời khen</div>
           </div>
           <div className="text-center p-3 bg-red-50 rounded-lg">
             <ThumbsDown className="w-6 h-6 mx-auto text-red-600 mb-1" />
             <div className="text-2xl font-bold text-red-700">{warnCount}</div>
             <div className="text-xs text-red-500 uppercase">Nhắc nhở</div>
           </div>
        </div>
      </div>

      {/* History List */}
      <div className="space-y-3">
        <h3 className="font-bold text-gray-700 px-1">Chi tiết hoạt động</h3>
        {behaviors.length === 0 ? (
          <div className="text-center text-gray-500 py-8 bg-white rounded-xl">Chưa có ghi nhận nào.</div>
        ) : (
          behaviors.map(b => (
            <div key={b.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-start gap-4">
              <div className={`p-2 rounded-full shrink-0 ${b.type === BehaviorType.PRAISE ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                {b.type === BehaviorType.PRAISE ? <ThumbsUp className="w-5 h-5" /> : <ThumbsDown className="w-5 h-5" />}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full mb-1 inline-block ${b.type === BehaviorType.PRAISE ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {b.type === BehaviorType.PRAISE ? 'Khen ngợi' : 'Nhắc nhở'}
                  </span>
                  <span className="text-xs text-gray-400">{b.date}</span>
                </div>
                <p className="text-gray-800 font-medium">{b.content}</p>
              </div>
              <div className={`font-bold text-lg ${b.points > 0 ? 'text-green-600' : 'text-red-600'}`}>
                 {b.points > 0 ? '+' : ''}{b.points}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default BehaviorHistory;