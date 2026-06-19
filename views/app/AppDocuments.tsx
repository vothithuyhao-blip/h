import React, { useEffect, useState } from 'react';
import { useDataProvider } from '../../core/provider';
import { Document } from '../../core/types';
import { FolderOpen, FileText, ExternalLink, Download } from 'lucide-react';

const DocumentsApp = () => {
  const provider = useDataProvider();
  const [list, setList] = useState<Document[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const data = await provider.listDocuments();
      setList(data);
    };
    loadData();
  }, [provider]);

  // Group by category
  const grouped = list.reduce((acc, doc) => {
    if (!acc[doc.category]) acc[doc.category] = [];
    acc[doc.category].push(doc);
    return acc;
  }, {} as Record<string, Document[]>);

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center space-x-2 text-gray-800 mb-4">
        <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
          <FolderOpen className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold">Tài liệu & Biểu mẫu</h2>
      </div>

      {list.length === 0 ? (
          <div className="text-center text-gray-500 py-10 bg-white rounded-xl shadow-sm">
            Chưa có tài liệu nào được chia sẻ.
          </div>
      ) : (
        Object.entries(grouped).map(([category, docs]) => (
          <div key={category} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
             <div className="bg-gray-50 px-4 py-2 font-bold text-gray-700 text-sm border-b border-gray-100 uppercase">
                {category}
             </div>
             <div className="divide-y divide-gray-100">
                {docs.map(doc => (
                   <a 
                     key={doc.id} 
                     href={doc.url} 
                     target="_blank" 
                     rel="noreferrer"
                     className="block p-4 hover:bg-blue-50 transition-colors group"
                   >
                     <div className="flex items-center justify-between">
                       <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 text-blue-600 rounded-lg group-hover:bg-blue-200 transition-colors">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900 group-hover:text-blue-700">{doc.title}</h4>
                            <p className="text-xs text-gray-400 mt-0.5">Đăng ngày: {new Date(doc.createdAt).toLocaleDateString('vi-VN')}</p>
                          </div>
                       </div>
                       <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                     </div>
                   </a>
                ))}
             </div>
          </div>
        ))
      )}
    </div>
  );
};

export default DocumentsApp;