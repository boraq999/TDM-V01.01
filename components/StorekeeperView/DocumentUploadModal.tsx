
import React, { useState, useRef } from 'react';
import { Icons } from '../../constants';

interface DocumentUploadModalProps {
  onUpload: (base64: string) => void;
  onClose: () => void;
}

const DocumentUploadModal: React.FC<DocumentUploadModalProps> = ({ onUpload, onClose }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex flex-col items-center justify-center z-[200] p-4">
      <div className="bg-white w-full max-w-lg rounded-[45px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
        <div className="p-8 bg-gray-50 border-b flex justify-between items-center">
          <div>
            <h3 className="font-black text-gray-800">إرفاق مستند التوثيق</h3>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">يرجى اختيار صورة الفاتورة المختومة</p>
          </div>
          <button onClick={onClose} className="bg-white p-2.5 rounded-2xl shadow-sm text-gray-400 hover:text-red-500 transition-all">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        <div className="p-8">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />

          {!selectedImage ? (
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full aspect-[4/3] border-4 border-dashed border-gray-100 rounded-[35px] flex flex-col items-center justify-center gap-4 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all group"
            >
              <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
                <Icons.FileText />
              </div>
              <div className="text-center">
                <p className="font-black text-gray-700">اضغط لاختيار صورة</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">PNG, JPG أو JPEG</p>
              </div>
            </button>
          ) : (
            <div className="space-y-6">
              <div className="relative aspect-[4/3] bg-gray-50 rounded-[35px] overflow-hidden border-4 border-white shadow-lg animate-in fade-in zoom-in-95">
                <img src={selectedImage} className="w-full h-full object-contain" alt="المستند المرفق" />
                <button 
                  onClick={() => setSelectedImage(null)}
                  className="absolute top-4 right-4 bg-white/90 backdrop-blur-md p-3 rounded-2xl text-red-500 shadow-xl hover:bg-red-50 transition-all"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
              
              <div className="flex gap-3">
                <button 
                  onClick={() => fileInputRef.current?.click()} 
                  className="flex-1 bg-gray-100 text-gray-600 py-4 rounded-[22px] font-black active:scale-95 transition-all"
                >
                  تغيير الصورة
                </button>
                <button 
                  onClick={() => onUpload(selectedImage)} 
                  className="flex-[2] bg-emerald-600 text-white py-4 rounded-[22px] font-black shadow-xl shadow-emerald-100 active:scale-95 transition-all"
                >
                  تأكيد وحفظ التوثيق
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentUploadModal;
