
import React, { useState, useEffect } from 'react';
import { useApp } from '../store';
import { Icons } from '../constants';
import { InventoryItem, InventoryLog } from '../types';

const AdminView = () => {
  const { mainInventory, inventoryLogs, addProduct, editProduct, deleteProduct } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'INVENTORY' | 'LOGS'>('INVENTORY');
  
  // التمرير لأعلى عند تغيير التبويب
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [formData, setFormData] = useState({ name: '', quantity: '0', unit: 'قطعة', price: '0' });

  // إحصائيات سريعة
  const totalItems = mainInventory.length;
  const totalStockValue = mainInventory.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({ name: '', quantity: '0', unit: 'قطعة', price: '0' });
    setShowModal(true);
  };

  const openEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData({ name: item.name, quantity: item.quantity.toString(), unit: item.unit, price: item.price.toString() });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const productData = {
      name: formData.name,
      quantity: parseInt(formData.quantity) || 0,
      unit: formData.unit,
      price: parseFloat(formData.price) || 0
    };
    if (editingItem) editProduct({ ...productData, id: editingItem.id });
    else addProduct(productData);
    setShowModal(false);
  };

  const exportToCSV = () => {
    if (mainInventory.length === 0) return alert('لا يوجد بيانات');
    const headers = ['المعرف', 'اسم المنتج', 'الكمية', 'الوحدة', 'السعر'];
    const rows = mainInventory.map(item => [item.id, item.name, item.quantity, item.unit, item.price]);
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `inventory_${new Date().toLocaleDateString()}.csv`;
    link.click();
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="w-14 h-14 bg-red-600 text-white rounded-[22px] flex items-center justify-center shadow-lg shadow-red-100">
                <Icons.Package />
             </div>
             <div>
                <h1 className="text-3xl font-black text-gray-900 tracking-tight">إدارة المخزن</h1>
                <p className="text-gray-400 font-bold text-sm tracking-wide">التحكم المركزي في الأصناف والأسعار</p>
             </div>
          </div>
        </div>
        
        <div className="flex gap-3 w-full md:w-auto">
          <button onClick={exportToCSV} className="flex-1 md:flex-none bg-white border-2 border-gray-100 px-6 py-3.5 rounded-[22px] text-gray-600 font-black text-sm hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
             <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
             تصدير البيانات
          </button>
          <button onClick={openAddModal} className="flex-1 md:flex-none bg-red-600 text-white px-8 py-3.5 rounded-[22px] font-black shadow-xl shadow-red-100 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2">
             <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path d="M12 4.5v15m7.5-7.5h-15" /></svg>
             إضافة صنف
          </button>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="bg-white p-8 rounded-[35px] border-2 border-gray-50 shadow-sm">
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">إجمالي الأصناف</p>
            <h4 className="text-3xl font-black text-gray-800">{totalItems} <span className="text-sm text-gray-400">صنف</span></h4>
         </div>
         <div className="bg-white p-8 rounded-[35px] border-2 border-gray-50 shadow-sm md:col-span-2 flex flex-col justify-center">
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">قيمة المخزن الإجمالية (تقديري)</p>
            <h4 className="text-3xl font-black text-red-600">{totalStockValue.toLocaleString()} <span className="text-sm font-bold">د.ل</span></h4>
         </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-gray-100 pb-2">
         <button 
           onClick={() => setActiveTab('INVENTORY')}
           className={`pb-2 px-4 font-black text-sm transition-all relative ${activeTab === 'INVENTORY' ? 'text-red-600' : 'text-gray-400'}`}
         >
           قائمة الأصناف
           {activeTab === 'INVENTORY' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-red-600 rounded-full"></div>}
         </button>
         <button 
           onClick={() => setActiveTab('LOGS')}
           className={`pb-2 px-4 font-black text-sm transition-all relative ${activeTab === 'LOGS' ? 'text-red-600' : 'text-gray-400'}`}
         >
           سجل النشاط
           {activeTab === 'LOGS' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-red-600 rounded-full"></div>}
         </button>
      </div>

      {/* Main Content Area */}
      {activeTab === 'INVENTORY' ? (
        <div className="bg-white rounded-[45px] shadow-sm border border-gray-50 overflow-hidden">
          {/* Desktop Clean Table View */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="p-6 text-[10px] text-gray-400 font-black uppercase tracking-widest">معلومات الصنف</th>
                  <th className="p-6 text-[10px] text-gray-400 font-black uppercase tracking-widest">الكمية المتوفرة</th>
                  <th className="p-6 text-[10px] text-gray-400 font-black uppercase tracking-widest">سعر الوحدة</th>
                  <th className="p-6 text-[10px] text-gray-400 font-black uppercase tracking-widest text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {mainInventory.length === 0 ? (
                  <tr><td colSpan={4} className="p-20 text-center text-gray-400 font-bold italic">لا يوجد أصناف في المخزن حالياً</td></tr>
                ) : mainInventory.map(item => (
                  <tr key={item.id} className="group hover:bg-gray-50/50 transition-colors">
                    <td className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-red-50 group-hover:text-red-500 transition-colors">
                            <Icons.Package />
                        </div>
                        <div>
                            <p className="font-black text-gray-800 text-lg">{item.name}</p>
                            <p className="text-[10px] text-gray-400 font-bold tracking-tight uppercase">ID: {item.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="inline-flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
                        <span className={`w-2 h-2 rounded-full ${item.quantity > 50 ? 'bg-green-500' : 'bg-red-500'}`}></span>
                        <span className="font-black text-gray-700">{item.quantity} {item.unit}</span>
                      </div>
                    </td>
                    <td className="p-6">
                      <span className="text-xl font-black text-red-600">{item.price} <span className="text-xs">د.ل</span></span>
                    </td>
                    <td className="p-6">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => openEditModal(item)} className="w-10 h-10 flex items-center justify-center text-blue-600 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors"><Icons.FileText /></button>
                        <button onClick={() => { if(confirm('هل أنت متأكد من حذف هذا الصنف؟')) deleteProduct(item.id) }} className="w-10 h-10 flex items-center justify-center text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-colors">
                          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Modern Card Grid View */}
          <div className="lg:hidden p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {mainInventory.length === 0 ? (
              <div className="col-span-full p-20 text-center text-gray-400 font-bold italic">لا يوجد أصناف في المخزن حالياً</div>
            ) : mainInventory.map(item => (
              <div key={item.id} className="bg-white p-6 rounded-[35px] border-2 border-gray-50 shadow-sm flex flex-col justify-between space-y-6">
                <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <h4 className="font-black text-gray-800 text-xl">{item.name}</h4>
                      <p className="text-[10px] text-gray-400 font-bold uppercase">{item.id}</p>
                    </div>
                    <div className="w-12 h-12 bg-red-50 text-red-600 rounded-[18px] flex items-center justify-center">
                      <Icons.Package />
                    </div>
                </div>
                
                <div className="flex justify-between items-end">
                    <div className="space-y-1">
                      <p className="text-[10px] text-gray-400 font-black uppercase">الكمية</p>
                      <p className="font-black text-gray-700">{item.quantity} {item.unit}</p>
                    </div>
                    <div className="text-left">
                      <p className="text-[10px] text-gray-400 font-black uppercase">السعر</p>
                      <p className="text-xl font-black text-red-600">{item.price} <span className="text-xs">د.ل</span></p>
                    </div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-gray-50">
                    <button onClick={() => openEditModal(item)} className="flex-1 bg-blue-50 text-blue-600 py-3 rounded-2xl font-black text-sm flex items-center justify-center gap-2">
                      <Icons.FileText /> تعديل
                    </button>
                    <button onClick={() => { if(confirm('حذف؟')) deleteProduct(item.id) }} className="w-14 bg-red-50 text-red-600 py-3 rounded-2xl flex items-center justify-center">
                      <svg className="w-6 h-6" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {inventoryLogs.length === 0 ? (
            <div className="p-20 text-center text-gray-400 bg-white rounded-[45px] border border-gray-50 italic">لا توجد سجلات نشاط حالياً</div>
          ) : inventoryLogs.map(log => (
            <div key={log.id} className="bg-white p-6 rounded-[30px] shadow-sm border border-gray-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all hover:shadow-md animate-in slide-in-from-right-4 duration-300">
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400">
                     <Icons.FileText />
                  </div>
                  <div>
                     <h4 className="font-black text-gray-800 text-sm">تغيير في صنف: {log.itemName}</h4>
                     <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">{new Date(log.timestamp).toLocaleString('ar-LY')}</p>
                  </div>
               </div>
               
               <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider">{log.field}</span>
                  <div className="flex items-center gap-2 text-xs font-bold">
                     <span className="text-gray-400 line-through decoration-red-300 decoration-2">{log.oldValue}</span>
                     <svg className="w-4 h-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
                     <span className="text-red-600 bg-red-50 px-3 py-1 rounded-xl font-black">{log.newValue}</span>
                  </div>
               </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6 z-[100]">
          <div className="bg-white rounded-t-[45px] sm:rounded-[45px] w-full max-w-lg overflow-hidden shadow-2xl animate-in slide-in-from-bottom-full sm:slide-in-from-bottom-10 duration-500">
            <div className="p-8 bg-red-600 text-white flex justify-between items-center relative">
               <div className="absolute top-4 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-white/20 rounded-full sm:hidden"></div>
               <div>
                <h2 className="text-2xl font-black tracking-tight">{editingItem ? 'تعديل بيانات الصنف' : 'إضافة صنف جديد'}</h2>
                <p className="text-white/60 text-xs font-bold mt-1">يرجى ملء البيانات بدقة لضمان دقة التقارير</p>
               </div>
               <button onClick={() => setShowModal(false)} className="bg-white/20 p-2.5 rounded-2xl hover:bg-white/30 transition-colors"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 mr-1 uppercase tracking-widest">اسم المنتج</label>
                <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-gray-50 border-2 border-transparent focus:border-red-500 rounded-[22px] px-6 py-4 outline-none text-gray-900 font-black transition-all" placeholder="أدخل اسم المنتج هنا..." />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 mr-1 uppercase tracking-widest">الكمية</label>
                  <input required type="number" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} className="w-full bg-gray-50 border-2 border-transparent focus:border-red-500 rounded-[22px] px-6 py-4 outline-none font-black transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 mr-1 uppercase tracking-widest">الوحدة</label>
                  <select value={formData.unit} onChange={(e) => setFormData({...formData, unit: e.target.value})} className="w-full bg-gray-50 border-2 border-transparent focus:border-red-500 rounded-[22px] px-6 py-4 outline-none font-black transition-all appearance-none cursor-pointer">
                    <option value="قطعة">قطعة</option>
                    <option value="كرتونة">كرتونة</option>
                    <option value="صندوق">صندوق</option>
                    <option value="كيلو">كيلو</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 mr-1 uppercase tracking-widest">سعر الوحدة (د.ل)</label>
                <div className="relative">
                  <input required type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="w-full bg-gray-50 border-2 border-transparent focus:border-red-500 rounded-[22px] px-6 py-4 outline-none pr-16 font-black text-xl transition-all" />
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 font-black">LYD</span>
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <button type="submit" className="flex-1 bg-red-600 text-white py-5 rounded-[22px] font-black shadow-xl shadow-red-100 hover:scale-[1.02] active:scale-95 transition-all">
                   {editingItem ? 'حفظ التغييرات' : 'إضافة للمخزن'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="px-8 bg-gray-100 text-gray-500 py-5 rounded-[22px] font-black hover:bg-gray-200 transition-all">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminView;
