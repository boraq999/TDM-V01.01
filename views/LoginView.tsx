
import React, { useState } from 'react';
import { useApp } from '../store';
import { Icons } from '../constants';

const LoginView = () => {
  const { login, isLoading, error } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('password'); // كلمة المرور الافتراضية

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!username) return;
    try {
      await login(username, password);
    } catch (err) {}
  };

  const quickLogin = async (user: string) => {
    setUsername(user);
    // نستخدم "password" مباشرة لضمان السرعة
    try {
      await login(user, 'password');
    } catch (err) {}
  };

  return (
    <div className="min-h-screen bg-[#F0F4F8] flex items-center justify-center p-4 md:p-6">
      <div className="w-full max-w-[900px] grid grid-cols-1 md:grid-cols-2 bg-white rounded-[40px] shadow-2xl overflow-hidden border border-white">
        
        {/* الجانب الأيمن: تسجيل الدخول التقليدي */}
        <div className="p-8 md:p-12 space-y-8 order-2 md:order-1">
          <div>
            <h1 className="text-3xl font-black text-gray-800 tracking-tight">تسجيل الدخول</h1>
            <p className="text-gray-400 text-xs font-bold mt-2 uppercase tracking-widest">أدخل بيانات الحساب للوصول للنظام</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-[10px] font-black border border-red-100 animate-shake">
                ⚠️ {error}
              </div>
            )}
            
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 mr-2 uppercase tracking-widest">اسم المستخدم</label>
              <input 
                required 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-500 rounded-2xl px-6 py-4 outline-none text-gray-900 font-black transition-all"
                placeholder="salesman / warehouse" 
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 mr-2 uppercase tracking-widest">كلمة المرور</label>
              <input 
                required 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-500 rounded-2xl px-6 py-4 outline-none text-gray-900 font-black transition-all"
                placeholder="••••••••" 
              />
            </div>
            
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black shadow-xl shadow-blue-100 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                'دخول للنظام'
              )}
            </button>
          </form>
        </div>

        {/* الجانب الأيسر: خيارات الدخول السريع */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-800 p-8 md:p-12 flex flex-col justify-center text-white order-1 md:order-2">
          <div className="mb-10 text-center">
            <div className="w-16 h-16 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-4 backdrop-blur-md border border-white/30">
              <Icons.Package />
            </div>
            <h2 className="text-2xl font-black">الدخول السريع</h2>
            <p className="text-white/60 text-[10px] font-bold mt-1 uppercase tracking-widest">اختر دورك الوظيفي للبدء فوراً</p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <button 
              onClick={() => quickLogin('salesman')}
              disabled={isLoading}
              className="group bg-white/10 hover:bg-white p-5 rounded-3xl border border-white/20 flex items-center gap-5 transition-all hover:-translate-y-1 active:scale-95"
            >
              <div className="w-12 h-12 bg-blue-500 rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:bg-blue-600 transition-colors">
                <Icons.ShoppingCart />
              </div>
              <div className="text-right">
                <p className="font-black text-lg group-hover:text-blue-900 transition-colors">دخول كمسوق</p>
                <p className="text-[10px] text-white/50 font-bold group-hover:text-blue-600 transition-colors">SALESMAN ACCOUNT</p>
              </div>
            </button>

            <button 
              onClick={() => quickLogin('warehouse')}
              disabled={isLoading}
              className="group bg-white/10 hover:bg-white p-5 rounded-3xl border border-white/20 flex items-center gap-5 transition-all hover:-translate-y-1 active:scale-95"
            >
              <div className="w-12 h-12 bg-purple-500 rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:bg-purple-600 transition-colors">
                <Icons.Package />
              </div>
              <div className="text-right">
                <p className="font-black text-lg group-hover:text-purple-900 transition-colors">أمين مخزن</p>
                <p className="text-[10px] text-white/50 font-bold group-hover:text-purple-600 transition-colors">WAREHOUSE ACCOUNT</p>
              </div>
            </button>
          </div>

          <p className="text-[9px] text-white/40 text-center mt-10 font-bold uppercase tracking-widest leading-relaxed">
            جميع الحقوق محفوظة © تقنية للتوزيع 2024<br/>إصدار النظام v2.5.0
          </p>
        </div>

      </div>
    </div>
  );
};

export default LoginView;
