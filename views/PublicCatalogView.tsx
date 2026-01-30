
import React, { useState } from 'react';
import { Icons } from '../constants';
import { useApp } from '../store';

const PublicCatalogView = () => {
  const { mainInventory, isLoading, error, isOffline, refreshData } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'CARDS' | 'TABLE'>('CARDS');

  const filteredProducts = mainInventory.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F8FAFF]">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-[#059669] via-[#10B981] to-[#34D399] pt-12 pb-24 px-6 lg:px-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-white/10 rounded-full -mr-40 -mt-40 blur-3xl"></div>
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center gap-6 relative z-10">
          <div className="w-24 h-24 bg-white/10 backdrop-blur-xl rounded-[35px] border border-white/20 flex items-center justify-center shadow-2xl mb-4 text-white">
            <Icons.Package />
          </div>
          <h1 className="text-4xl lg:text-5xl font-black text-white tracking-tight">كتالوج المنتجات العام</h1>
          <p className="text-white/80 max-w-2xl font-bold leading-relaxed">
            استعرض أحدث المنتجات المتوفرة في نظام التوزيع الخاص بنا مع الأسعار المحدثة وحالة المخزون.
          </p>
          {isOffline && (
            <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/20 text-white text-[10px] font-black uppercase tracking-widest mt-2">
              ⚠️ يتم عرض البيانات من الذاكرة المحلية (السيرفر غير متصل)
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-t-[60px] -mt-16 relative z-20 min-h-screen pt-12 border-t border-gray-100 shadow-[0_-20px_50px_-20px_rgba(0,0,0,0.1)] px-6 lg:px-12">
        <div className="max-w-7xl mx-auto space-y-10">
          
          <div className="flex flex-col md:flex-row items-center gap-4 max-w-4xl mx-auto -mt-20 relative z-30">
            <div className="relative flex-1 w-full">
              <div className="absolute inset-y-0 right-6 flex items-center text-gray-400">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
              <input 
                type="text" 
                placeholder="ابحث عن منتج بالاسم..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border-2 border-emerald-50 rounded-[30px] pr-16 pl-8 py-6 font-black outline-none focus:border-emerald-500 transition-all shadow-2xl text-lg placeholder:text-gray-300"
              />
            </div>
            
            <div className="flex bg-white p-1.5 rounded-[25px] border-2 border-emerald-50 shadow-xl self-stretch md:self-auto">
              <button onClick={() => setViewMode('CARDS')} className={`flex items-center gap-2 px-6 py-4 rounded-[20px] text-xs font-black transition-all ${viewMode === 'CARDS' ? 'bg-emerald-600 text-white shadow-lg' : 'text-gray-400 hover:text-emerald-600'}`}>
                <Icons.Home />
                <span className="hidden sm:inline">بطاقات</span>
              </button>
              <button onClick={() => setViewMode('TABLE')} className={`flex items-center gap-2 px-6 py-4 rounded-[20px] text-xs font-black transition-all ${viewMode === 'TABLE' ? 'bg-emerald-600 text-white shadow-lg' : 'text-gray-400 hover:text-emerald-600'}`}>
                <Icons.Package />
                <span className="hidden sm:inline">جدول</span>
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="w-16 h-16 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin"></div>
              <p className="font-black text-emerald-600 animate-pulse">جاري جلب قائمة المنتجات...</p>
            </div>
          ) : (
            <>
              {/* نعرض الكتالوج دائماً إذا كانت هناك بيانات، حتى لو كان هناك خطأ اتصال */}
              {mainInventory.length > 0 ? (
                <>
                  {viewMode === 'CARDS' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 pb-20">
                      {filteredProducts.map(product => (
                        <div key={product.id} className="group bg-white rounded-[45px] p-8 border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col justify-between h-full">
                          <div className="space-y-6">
                            <div className="flex justify-between items-start">
                              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-[22px] flex items-center justify-center shadow-inner"><Icons.Package /></div>
                              <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase ${product.quantity > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                المتوفر: {product.quantity}
                              </span>
                            </div>
                            <div>
                              <h3 className="text-2xl font-black text-gray-800 mb-2 group-hover:text-emerald-700 transition-colors">{product.name}</h3>
                              <p className="text-gray-400 text-xs font-bold leading-relaxed line-clamp-2">{product.description || 'لا يوجد وصف متاح لهذا المنتج حالياً.'}</p>
                            </div>
                          </div>
                          <div className="mt-8 pt-8 border-t border-dashed border-gray-100">
                            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">السعر الحالي</p>
                            <p className="text-3xl font-black text-emerald-600 tracking-tight">{product.price.toLocaleString()} <span className="text-xs">د.ل</span></p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-white rounded-[40px] border border-emerald-50 shadow-2xl overflow-hidden mb-20">
                      <div className="overflow-x-auto">
                        <table className="w-full text-right">
                          <thead>
                            <tr className="bg-emerald-50 text-[11px] text-emerald-800 font-black uppercase tracking-widest border-b border-emerald-100">
                              <th className="p-8">المنتج</th>
                              <th className="p-8">المخزن</th>
                              <th className="p-8 text-left">السعر</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50">
                            {filteredProducts.map(product => (
                              <tr key={product.id} className="hover:bg-emerald-50/30 transition-colors">
                                <td className="p-8 font-black text-gray-800 text-lg">{product.name}</td>
                                <td className={`p-8 font-black ${product.quantity > 10 ? 'text-emerald-600' : 'text-red-500'}`}>{product.quantity} متوفر</td>
                                <td className="p-8 text-left text-2xl font-black text-emerald-600">{product.price.toLocaleString()} <span className="text-xs">د.ل</span></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="bg-red-50 p-10 rounded-[40px] border-2 border-red-100 text-center max-w-2xl mx-auto">
                  <h3 className="text-xl font-black text-red-800 mb-2">تعذر الوصول إلى البيانات</h3>
                  <p className="text-red-600 font-bold">{error || "لا توجد بيانات محلية مخزنة والاتصال بالسيرفر مقطوع."}</p>
                  <button onClick={refreshData} className="mt-6 bg-red-600 text-white px-8 py-3 rounded-2xl font-black shadow-lg">إعادة المحاولة</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublicCatalogView;
