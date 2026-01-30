
import React from 'react';
import { useApp } from '../store';

const UserSelector = () => {
  const { currentUser, isOffline, isLoading, logout } = useApp();
  
  if (!currentUser) return null;

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'bg-red-600';
      case 'MARKETER': return 'bg-blue-600';
      case 'STOREKEEPER': return 'bg-purple-600';
      case 'STORE': return 'bg-orange-600';
      default: return 'bg-emerald-600';
    }
  };

  const getRoleName = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'إدارة النظام';
      case 'MARKETER': return 'مسوق';
      case 'STOREKEEPER': return 'أمين مخزن';
      case 'STORE': return 'متجر';
      default: return 'كتالوج عام';
    }
  };

  return (
    <header className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* شعار النظام */}
          <div className="flex items-center gap-3">
             <div className={`w-10 h-10 ${getRoleColor(currentUser.role)} rounded-xl flex items-center justify-center text-white shadow-lg`}>
               <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
             </div>
             <div className="hidden sm:block">
               <h3 className="text-sm font-black text-gray-800 leading-tight">تقنية للتوزيع</h3>
               <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest">{getRoleName(currentUser.role)}</p>
             </div>
          </div>
          
          {/* مؤشرات الحالة والمعلومات */}
          <div className="flex items-center gap-3">
             {/* مؤشر السيرفر */}
             <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all duration-500 ${
               isOffline 
               ? 'bg-red-50 border-red-100 text-red-700 shadow-sm' 
               : 'bg-green-50 border-green-100 text-green-700'
             }`}>
               <div className={`w-2 h-2 rounded-full ${
                 isOffline ? 'bg-red-500 animate-pulse' : 'bg-green-500'
               }`}></div>
               <span className="text-[9px] font-black uppercase tracking-tighter">
                 {isOffline ? 'السيرفر متوقف' : 'متصل'}
               </span>
             </div>

             {/* بروفايل المستخدم */}
             <div className="flex items-center gap-3 bg-gray-50 pl-4 pr-1 py-1 rounded-full border border-gray-100 shadow-inner">
                <span className="text-[11px] font-black text-gray-700 whitespace-nowrap hidden md:inline">{currentUser.name}</span>
                <button 
                  onClick={logout}
                  className="bg-white text-gray-400 hover:text-red-500 p-2 rounded-full shadow-sm border border-gray-100 transition-colors group"
                  title="تسجيل الخروج"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                </button>
             </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default UserSelector;
