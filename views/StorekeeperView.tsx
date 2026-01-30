
import React, { useState, useEffect } from 'react';
import { useApp } from '../store';
import { RequestStatus, SaleStatus, RequestType, GoodsRequest, InventoryItem } from '../types';
import { STATUS_LABELS, Icons } from '../constants';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import DashboardCard from '../components/DashboardCard';

import DocumentUploadModal from '../components/StorekeeperView/DocumentUploadModal';
import StatsBar from '../components/StorekeeperView/StatsBar';
import DeliveryCard from '../components/StorekeeperView/DeliveryCard';
import StockCard from '../components/StorekeeperView/StockCard';

type SubView = 'DASHBOARD' | 'PENDING_REVIEW' | 'PENDING_DELIVERY' | 'SALES_DOCS' | 'STOCK_STATUS';
type ViewMode = 'CARDS' | 'TABLE';

const StorekeeperView = () => {
  const { 
    mainInventory, 
    requests, 
    sales, 
    approveRequest, 
    confirmReceipt, 
    verifySale, 
    currentUser, 
    isLoading, 
    // Fix: Use refreshData instead of refreshProducts to match AppState definition
    refreshData 
  } = useApp();
  
  const [view, setView] = useState<SubView>('DASHBOARD');
  
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view]);

  const [stockViewMode, setStockViewMode] = useState<ViewMode>('CARDS');
  const [verifyingSaleId, setVerifyingSaleId] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<GoodsRequest | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const pendingRequests = requests.filter(r => r.status === RequestStatus.PENDING_REVIEW);
  const reservedRequests = requests.filter(r => r.status === RequestStatus.RESERVED);
  const pendingSales = sales.filter(s => s.status === SaleStatus.AWAITING_DOCS);

  const filteredInventory = mainInventory.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleUploadComplete = (base64: string) => {
    if (verifyingSaleId) {
      verifySale(verifyingSaleId, base64);
      setVerifyingSaleId(null);
      alert('تم توثيق الفاتورة بنجاح وتحويلها إلى مديونية المتجر');
    }
  };

  const DashboardHome = () => (
    <div className="max-w-7xl mx-auto px-6 py-8 animate-in fade-in duration-500">
      <StatsBar 
        pendingRequests={pendingRequests.length} 
        reservedRequests={reservedRequests.length} 
        pendingSales={pendingSales.length} 
      />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-[11px] font-black text-gray-400 px-2 tracking-widest uppercase flex items-center gap-2">
            <div className="w-1.5 h-4 bg-indigo-600 rounded-full"></div> الإجراءات الرئيسية
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <DashboardCard 
              onClick={() => setView('PENDING_REVIEW')}
              title="مراجعة الطلبات"
              description="طلبات معلقة للموافقة"
              icon={<Icons.FileText />}
              gradient="from-yellow-500 to-orange-600"
              shadow="shadow-yellow-100/30"
            />
            <DashboardCard 
              onClick={() => setView('PENDING_DELIVERY')}
              title="تسليم واستلام"
              description="إتمام تسليم البضائع"
              icon={<Icons.Package />}
              gradient="from-blue-500 to-indigo-600"
              shadow="shadow-blue-100/30"
            />
            <DashboardCard 
              onClick={() => setView('SALES_DOCS')}
              title="توثيق المبيعات"
              description="إرفاق صورة الفاتورة"
              icon={<Icons.Scan />}
              gradient="from-emerald-500 to-teal-600"
              shadow="shadow-emerald-100/30"
            />
            <DashboardCard 
              onClick={() => setView('STOCK_STATUS')}
              title="رصيد المخزن"
              description="جرد المخزن الرئيسي"
              icon={<Icons.Home />}
              gradient="from-slate-600 to-slate-800"
              shadow="shadow-slate-100/30"
            />
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-[11px] font-black text-gray-400 px-2 tracking-widest uppercase flex items-center justify-between">
            <span>النشاط الأخير</span>
            <button onClick={() => setView('PENDING_REVIEW')} className="text-indigo-600 text-[9px] hover:underline font-black">مشاهدة الكل</button>
          </h3>
          <div className="bg-white rounded-[35px] border border-gray-100 overflow-hidden shadow-sm flex flex-col h-[400px]">
            <div className="overflow-y-auto flex-1 no-scrollbar">
              {requests.slice(0, 10).map(req => (
                <div key={req.id} onClick={() => setSelectedRequest(req)} className="flex items-center justify-between p-5 border-b border-gray-50 last:border-0 active:bg-gray-50 cursor-pointer transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${req.type === RequestType.FILL ? 'bg-purple-50 text-purple-600' : 'bg-pink-50 text-pink-600'}`}>
                      {req.type === RequestType.FILL ? <Icons.Package /> : <Icons.Scan />}
                    </div>
                    <div>
                      <p className="text-[11px] font-black text-gray-800">{req.marketerId}</p>
                      <p className="text-[9px] text-gray-400 font-bold">{new Date(req.createdAt).toLocaleDateString('ar-LY', {day: 'numeric', month: 'short'})}</p>
                    </div>
                  </div>
                  <StatusBadge status={req.status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFF] pb-10">
      <div className="bg-gradient-to-br from-[#4F46E5] via-[#6366F1] to-[#818CF8] pt-12 pb-24 px-6 lg:px-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 rounded-full -mr-40 -mt-40 blur-3xl"></div>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 relative z-10">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-white/10 backdrop-blur-xl rounded-[30px] border border-white/20 flex items-center justify-center shadow-2xl text-white">
              <Icons.Home />
            </div>
            <div>
              <h1 className="text-3xl lg:text-4xl font-black text-white tracking-tight">إدارة العمليات</h1>
              <div className="flex items-center gap-2 mt-2">
                <div className="w-2 h-2 rounded-full bg-indigo-200 animate-pulse"></div>
                <p className="text-white/70 text-[11px] font-bold uppercase tracking-widest">{currentUser.name}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <button onClick={() => setView('DASHBOARD')} className={`p-4 rounded-2xl backdrop-blur-md border transition-all shadow-xl ${view === 'DASHBOARD' ? 'bg-white text-indigo-600' : 'bg-white/10 text-white border-white/10 hover:bg-white/20'}`}><Icons.Home /></button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-t-[60px] -mt-16 relative z-20 min-h-screen pt-4 border-t border-gray-100 shadow-[0_-20px_50px_-20px_rgba(0,0,0,0.1)]">
        {view === 'DASHBOARD' ? <DashboardHome /> : (
          <div className="max-w-7xl mx-auto px-6 lg:px-12 py-8 animate-in fade-in slide-in-from-bottom-5 duration-300">
            <div className="flex items-center justify-between mb-8">
              <button onClick={() => setView('DASHBOARD')} className="flex items-center gap-2 text-indigo-600 font-black text-[11px] bg-indigo-50 px-6 py-3 rounded-2xl border border-indigo-100 hover:bg-indigo-100 transition-all">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>العودة للرئيسية
              </button>
              <div className="flex items-center gap-4">
                {isLoading && <div className="animate-spin text-indigo-600"><Icons.Scan /></div>}
                {/* Fix: Use refreshData instead of refreshProducts */}
                <button onClick={refreshData} className="text-xs font-black text-indigo-600 bg-indigo-50 px-4 py-2 rounded-xl">تحديث المخزن</button>
              </div>
            </div>

            {view === 'STOCK_STATUS' && (
              <div className="space-y-6">
                <div className="relative w-full max-w-xl">
                  <input 
                    type="text" 
                    placeholder="البحث عن منتج..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border-2 border-gray-100 rounded-[25px] pr-12 pl-6 py-4 font-black outline-none focus:border-indigo-500 transition-all shadow-sm"
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredInventory.map(item => (
                    <StockCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            )}
            
            {/* باقي العروض (PENDING_REVIEW, etc) تظل كما هي لكن تستهلك بيانات الـ Context */}
            {view === 'PENDING_REVIEW' && (
              <div className="bg-white rounded-[40px] border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-sm">
                    <thead className="bg-gray-50/50 border-b border-gray-100 text-[10px] text-gray-400 font-black uppercase">
                      <tr><th className="p-6">المسوق</th><th className="p-6">الأصناف</th><th className="p-6 text-center">الإجراء</th></tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {pendingRequests.map(req => (
                        <tr key={req.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="p-6 font-black text-gray-700">{req.marketerId}</td>
                          <td className="p-6 text-gray-500 font-bold">{req.items.map(i => i.name).join(', ')}</td>
                          <td className="p-6 text-center">
                            <button onClick={() => approveRequest(req.id)} className="bg-yellow-500 text-white px-5 py-2.5 rounded-2xl font-black text-[10px]">موافقة</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            
            {view === 'PENDING_DELIVERY' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reservedRequests.map(req => (
                  <DeliveryCard key={req.id} request={req} onConfirm={confirmReceipt} />
                ))}
              </div>
            )}

            {view === 'SALES_DOCS' && (
              <div className="bg-white rounded-[40px] border border-gray-100 shadow-sm overflow-hidden">
                {pendingSales.map(sale => (
                  <div key={sale.id} className="p-8 border-b border-gray-50 flex justify-between items-center">
                     <div>
                        <h4 className="font-black text-gray-800 text-lg">فاتورة #{sale.id.split('-')[1]}</h4>
                        <p className="text-[10px] text-gray-400 font-black mt-1">المسوق: {sale.marketerId} • {sale.totalAmount} د.ل</p>
                     </div>
                     <button onClick={() => setVerifyingSaleId(sale.id)} className="bg-emerald-600 text-white px-8 py-3 rounded-2xl font-black text-xs shadow-xl">توثيق الفاتورة</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {verifyingSaleId && <DocumentUploadModal onUpload={handleUploadComplete} onClose={() => setVerifyingSaleId(null)} />}
    </div>
  );
};

export default StorekeeperView;
