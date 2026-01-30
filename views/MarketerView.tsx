
import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../store';
import { RequestStatus, SaleStatus, GoodsRequest, SaleInvoice, RequestType } from '../types';
import { Icons, STATUS_LABELS } from '../constants';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import DashboardCard from '../components/DashboardCard';

type SubView = 'DASHBOARD' | 'STOCK_FILLING' | 'STOCK_RETURN' | 'MY_STOCK' | 'SALES' | 'STATS';

const MarketerView = () => {
  const { 
    currentUser, 
    mainInventory, 
    marketerActualStock, 
    requests, 
    sales, 
    createRequest, 
    cancelRequest, 
    createSale,
    refreshData,
    isLoading
  } = useApp();

  const [view, setView] = useState<SubView>('DASHBOARD');
  
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view]);

  const [showReqModal, setShowReqModal] = useState(false);
  const [showSaleModal, setShowSaleModal] = useState(false);
  const [showConfirmSaleModal, setShowConfirmSaleModal] = useState(false);
  const [pendingSaleItems, setPendingSaleItems] = useState<{ itemId: string; name: string; quantity: number; price: number }[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<GoodsRequest | null>(null);
  const [selectedSale, setSelectedSale] = useState<SaleInvoice | null>(null);
  const [activeTab, setActiveTab] = useState<'ALL' | RequestStatus>('ALL');

  // تصفية الطلبات والمبيعات الخاصة بالمستخدم الحالي
  const myRequests = useMemo(() => {
    return requests.filter(r => r.marketerId.toString() === currentUser?.id.toString());
  }, [requests, currentUser?.id]);

  const mySales = useMemo(() => {
    return sales.filter(s => s.marketerId.toString() === currentUser?.id.toString());
  }, [sales, currentUser?.id]);

  const myActual = useMemo(() => {
    return marketerActualStock[currentUser?.id || ''] || [];
  }, [marketerActualStock, currentUser?.id]);

  const filteredRequests = useMemo(() => {
    return activeTab === 'ALL' 
      ? myRequests 
      : myRequests.filter(r => r.status === activeTab);
  }, [myRequests, activeTab]);

  const totalSalesValue = mySales.filter(s => s.status === SaleStatus.CONFIRMED).reduce((acc, s) => acc + s.totalAmount, 0);
  const actualItemsCount = myActual.reduce((acc, i) => acc + i.quantity, 0);

  const handlePreSale = () => {
    const items = myActual.map(i => {
      const input = document.getElementById(`sale-qty-${i.id}`) as HTMLInputElement;
      return { itemId: i.id, name: i.name, quantity: parseInt(input?.value || '0'), price: i.price };
    }).filter(i => i.quantity > 0);

    if (items.length === 0) {
      alert('يرجى اختيار كمية واحدة على الأقل لمنتج واحد على الأقل');
      return;
    }

    setPendingSaleItems(items);
    setShowConfirmSaleModal(true);
    setShowSaleModal(false);
  };

  const executeSale = async () => {
    if (!currentUser) return;
    try {
      await createSale(currentUser.id, '1', pendingSaleItems);
      setShowConfirmSaleModal(false);
      setPendingSaleItems([]);
      alert('تم تسجيل الفاتورة بنجاح وبانتظار توثيق أمين المخزن');
      refreshData();
    } catch (err) {
      alert('فشل تسجيل الفاتورة، يرجى المحاولة لاحقاً');
    }
  };

  const StatsBar = () => (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
      <div className="bg-white p-6 rounded-[30px] shadow-sm border border-gray-100 flex items-center gap-4">
        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center"><Icons.ShoppingCart /></div>
        <div><p className="text-[10px] text-gray-400 font-black uppercase">إجمالي المبيعات</p><p className="text-xl font-black text-gray-800">{totalSalesValue.toLocaleString()} <span className="text-[10px]">د.ل</span></p></div>
      </div>
      <div className="bg-white p-6 rounded-[30px] shadow-sm border border-gray-100 flex items-center gap-4">
        <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center"><Icons.Package /></div>
        <div><p className="text-[10px] text-gray-400 font-black uppercase">العهدة الحالية</p><p className="text-xl font-black text-gray-800">{actualItemsCount} <span className="text-[10px]">قطعة</span></p></div>
      </div>
      <div className="bg-white p-6 rounded-[30px] shadow-sm border border-gray-100 flex items-center gap-4">
        <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center"><Icons.FileText /></div>
        <div><p className="text-[10px] text-gray-400 font-black uppercase">طلبات معلقة</p><p className="text-xl font-black text-gray-800">{myRequests.filter(r => r.status === RequestStatus.PENDING_REVIEW).length}</p></div>
      </div>
    </div>
  );

  const DashboardHome = () => (
    <div className="max-w-7xl mx-auto px-6 py-8 animate-in fade-in duration-500">
      <StatsBar />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center px-2">
            <h3 className="text-[11px] font-black text-gray-400 tracking-widest uppercase flex items-center gap-2">
              <div className="w-1.5 h-4 bg-blue-600 rounded-full"></div> الإجراءات السريعة
            </h3>
            <button onClick={refreshData} disabled={isLoading} className="text-blue-600 text-[10px] font-black uppercase hover:bg-blue-50 px-3 py-1 rounded-lg transition-colors">
              {isLoading ? 'جاري التحديث...' : 'تحديث البيانات 🔄'}
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <DashboardCard 
              onClick={() => { setView('STOCK_FILLING'); setActiveTab('ALL'); }}
              title="تعبئة مخزون"
              description="طلب بضاعة"
              icon={<Icons.Package />}
              gradient="from-purple-500 to-indigo-600"
              shadow="shadow-purple-100/30"
            />
            <DashboardCard 
              onClick={() => { setView('STOCK_RETURN'); setActiveTab('ALL'); }}
              title="ترجيع مخزن"
              description="إرجاع الفائض"
              icon={<Icons.Scan />}
              gradient="from-pink-500 to-rose-600"
              shadow="shadow-pink-100/30"
            />
            <DashboardCard 
              onClick={() => { setView('SALES'); setActiveTab('ALL'); }}
              title="بيع بضاعة"
              description="تسجيل فاتورة"
              icon={<Icons.ShoppingCart />}
              gradient="from-emerald-500 to-teal-600"
              shadow="shadow-emerald-100/30"
            />
            <DashboardCard 
              onClick={() => setView('MY_STOCK')}
              title="مخزني"
              description="جرد العهدة"
              icon={<Icons.Home />}
              gradient="from-blue-500 to-cyan-600"
              shadow="shadow-blue-100/30"
            />
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-[11px] font-black text-gray-400 px-2 tracking-widest uppercase flex items-center justify-between">
            <span>النشاط الأخير</span>
            <button onClick={() => setView('STOCK_FILLING')} className="text-blue-600 text-[9px] hover:underline font-black">عرض الكل</button>
          </h3>
          <div className="bg-white rounded-[35px] border border-gray-100 overflow-hidden shadow-sm flex flex-col h-[400px]">
            <div className="overflow-y-auto flex-1 no-scrollbar">
              {myRequests.length === 0 && mySales.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 p-10 text-center">
                  <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4"><Icons.Package /></div>
                  <p className="text-xs font-bold italic">لا توجد عمليات نشطة حالياً</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {myRequests.slice(0, 10).map(req => (
                    <div key={req.id} onClick={() => setSelectedRequest(req)} className="flex items-center justify-between p-5 active:bg-gray-50 cursor-pointer transition-colors group">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${req.type === RequestType.FILL ? 'bg-purple-50 text-purple-600' : 'bg-pink-50 text-pink-600'}`}>
                          {req.type === RequestType.FILL ? <Icons.Package /> : <Icons.Scan />}
                        </div>
                        <div>
                          <p className="text-[11px] font-black text-gray-800">طلب #{req.id}</p>
                          <p className="text-[9px] text-gray-400 font-bold">{new Date(req.createdAt).toLocaleDateString('ar-LY')}</p>
                        </div>
                      </div>
                      <StatusBadge status={req.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFF] pb-10">
      <div className="bg-gradient-to-br from-[#1E40AF] via-[#2563EB] to-[#3B82F6] pt-12 pb-24 px-6 lg:px-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 rounded-full -mr-40 -mt-40 blur-3xl"></div>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 relative z-10">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-white/10 backdrop-blur-xl rounded-[30px] border border-white/20 flex items-center justify-center shadow-2xl text-white">
              <Icons.ShoppingCart />
            </div>
            <div>
              <h1 className="text-3xl lg:text-4xl font-black text-white tracking-tight">لوحة المسوق</h1>
              <div className="flex items-center gap-2 mt-2">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                <p className="text-white/70 text-[11px] font-bold uppercase tracking-widest">{currentUser?.name}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <button onClick={() => setView('DASHBOARD')} className="bg-white/10 p-4 rounded-2xl backdrop-blur-md text-white border border-white/10 hover:bg-white/20 transition-all"><Icons.Home /></button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-t-[60px] -mt-16 relative z-20 min-h-screen pt-4 border-t border-gray-100 shadow-[0_-20px_50px_-20px_rgba(0,0,0,0.1)]">
        {view === 'DASHBOARD' ? <DashboardHome /> : (
          <div className="max-w-7xl mx-auto px-6 lg:px-12 py-8 animate-in fade-in slide-in-from-bottom-5 duration-300">
            <div className="flex items-center justify-between mb-8">
              <button onClick={() => setView('DASHBOARD')} className="flex items-center gap-2 text-blue-600 font-black text-[11px] bg-blue-50 px-6 py-3 rounded-2xl border border-blue-100 hover:bg-blue-100 transition-all">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>العودة للرئيسية
              </button>
            </div>

            {view === 'STOCK_FILLING' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center"><h3 className="text-xl font-black text-gray-800">طلبات التعبئة</h3><button onClick={() => setShowReqModal(true)} className="bg-blue-600 text-white px-8 py-3.5 rounded-[22px] font-black text-xs shadow-xl shadow-blue-100 active:scale-95 transition-all">+ إنشاء طلب جديد</button></div>
                <div className="flex bg-gray-100 p-1.5 rounded-[25px] overflow-x-auto no-scrollbar max-w-2xl">
                  {['ALL', RequestStatus.PENDING_REVIEW, RequestStatus.RESERVED, RequestStatus.ACTUAL_STOCK].map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab as any)} className={`flex-1 min-w-[100px] py-3.5 rounded-[20px] text-[10px] font-black transition-all ${activeTab === tab ? 'bg-white text-blue-600 shadow-md' : 'text-gray-400 hover:text-gray-600'}`}>
                      {tab === 'ALL' ? 'الكل' : tab === RequestStatus.PENDING_REVIEW ? 'قيد المراجعة' : tab === RequestStatus.RESERVED ? 'محجوزة' : 'تم الاستلام'}
                    </button>
                  ))}
                </div>
                
                {filteredRequests.length === 0 && !isLoading ? (
                  <div className="bg-gray-50 border border-gray-100 p-20 rounded-[50px] text-center flex flex-col items-center">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-gray-300 mb-4"><Icons.Package /></div>
                    <p className="text-gray-500 font-black">لا توجد طلبات في هذا القسم حالياً</p>
                    <button onClick={refreshData} className="mt-4 text-blue-600 text-xs font-bold underline">تحديث القائمة</button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredRequests.map(req => (
                      <div key={req.id} onClick={() => setSelectedRequest(req)} className="bg-white p-6 rounded-[35px] border border-gray-50 flex flex-col justify-between shadow-sm hover:shadow-xl hover:border-blue-100 transition-all cursor-pointer group">
                        <div className="flex justify-between items-start mb-4">
                          <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors"><Icons.Package /></div>
                          <StatusBadge status={req.status} />
                        </div>
                        <div>
                          <h4 className="font-black text-gray-800">طلب رقم #{req.id}</h4>
                          <p className="text-[10px] text-gray-400 font-bold mt-1">{req.items.length} أصناف • {new Date(req.createdAt).toLocaleDateString('ar-LY')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {view === 'SALES' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center"><h3 className="text-xl font-black text-gray-800">سجل المبيعات</h3><button onClick={() => setShowSaleModal(true)} className="bg-emerald-600 text-white px-8 py-3.5 rounded-[22px] font-black text-xs shadow-xl shadow-emerald-100 hover:scale-105 active:scale-95 transition-all">تسجيل فاتورة جديدة</button></div>
                <div className="bg-white rounded-[40px] border border-gray-100 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-sm">
                      <thead className="bg-gray-50/50 border-b border-gray-100 text-[10px] text-gray-400 font-black uppercase">
                        <tr><th className="p-6">رقم الفاتورة</th><th className="p-6">التاريخ</th><th className="p-6">إجمالي المبلغ</th><th className="p-6">الحالة</th><th className="p-6">الإجراء</th></tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {mySales.length === 0 ? (
                          <tr><td colSpan={5} className="p-10 text-center text-gray-400 font-bold">لا توجد فواتير مبيعات مسجلة</td></tr>
                        ) : mySales.map(sale => (
                          <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                            <td className="p-6 font-black text-gray-700">#{sale.id}</td>
                            <td className="p-6 text-gray-500 font-bold">{new Date(sale.createdAt).toLocaleDateString('ar-LY')}</td>
                            <td className="p-6 font-black text-emerald-600">{sale.totalAmount.toLocaleString()} د.ل</td>
                            <td className="p-6"><StatusBadge status={sale.status} /></td>
                            <td className="p-6"><button onClick={() => setSelectedSale(sale)} className="text-blue-600 font-black text-xs bg-blue-50 px-4 py-2 rounded-xl">عرض التفاصيل</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <Modal 
        isOpen={!!selectedRequest} 
        onClose={() => setSelectedRequest(null)} 
        title={selectedRequest?.type === RequestType.RETURN ? 'تفاصيل الترجيع' : 'تفاصيل التعبئة'}
        variant={selectedRequest?.type === RequestType.RETURN ? 'pink' : 'blue'}
      >
        <div className="space-y-6">
           <div className="flex justify-between items-center bg-gray-50 p-6 rounded-3xl border border-gray-100">
             <div><p className="text-[10px] text-gray-400 font-black uppercase mb-1">حالة الطلب</p><p className="text-sm font-black text-gray-800">{selectedRequest && STATUS_LABELS[selectedRequest.status].label}</p></div>
             <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white text-blue-600 shadow-sm border border-gray-50"><Icons.FileText /></div>
           </div>
           <div className="space-y-3">
             <h3 className="text-[10px] font-black text-gray-400 px-2 uppercase tracking-widest">محتويات الطلب</h3>
             {selectedRequest?.items.map((item, idx) => (
               <div key={idx} className="flex items-center justify-between p-6 bg-white rounded-3xl border border-gray-100 shadow-sm"><p className="font-black text-gray-800 text-sm">{item.name}</p><div className="bg-blue-50 text-blue-600 px-6 py-2.5 rounded-2xl font-black text-xs">{item.quantity} قطعة</div></div>
             ))}
           </div>
        </div>
      </Modal>

      <Modal 
        isOpen={showReqModal} 
        onClose={() => setShowReqModal(false)} 
        title="طلب بضاعة جديد"
        variant="blue"
        footer={<button onClick={async () => {
            const items = mainInventory.map(i => ({ itemId: i.id, name: i.name, quantity: parseInt((document.getElementById(`fill-qty-${i.id}`) as HTMLInputElement).value || '0') })).filter(i => i.quantity > 0);
            if (items.length && currentUser) {
              try {
                await createRequest(currentUser.id, items, RequestType.FILL);
                setShowReqModal(false);
                alert('تم إرسال الطلب بنجاح');
                refreshData();
              } catch (e) {
                alert('فشل إرسال الطلب');
              }
            } else {
              alert('يرجى اختيار صنف واحد على الأقل');
            }
          }} className="w-full bg-blue-600 text-white py-5 rounded-[25px] font-black shadow-xl shadow-blue-100 active:scale-95 transition-all">تأكيد وإرسال الطلب</button>}
      >
        <div className="space-y-4">
          {mainInventory.length === 0 ? (
            <p className="text-center py-10 text-gray-400 font-bold">لا توجد منتجات متوفرة في المخزن حالياً</p>
          ) : mainInventory.map(item => (
            <div key={item.id} className="flex items-center justify-between p-5 bg-gray-50 rounded-[30px] border border-gray-100 hover:border-blue-200 transition-colors">
              <div className="flex flex-col"><span className="font-black text-gray-800">{item.name}</span><span className="text-[10px] text-gray-400 font-bold uppercase">متوفر: {item.quantity}</span></div>
              <input type="number" placeholder="0" id={`fill-qty-${item.id}`} className="w-24 bg-white border border-gray-200 rounded-2xl px-4 py-3 text-center font-black outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all" />
            </div>
          ))}
        </div>
      </Modal>

      {/* مودالات أخرى */}
    </div>
  );
};

export default MarketerView;
