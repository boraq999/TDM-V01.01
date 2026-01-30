
import React from 'react';
import { Icons } from '../../constants';

interface StatsBarProps {
  pendingRequests: number;
  reservedRequests: number;
  pendingSales: number;
}

const StatsBar: React.FC<StatsBarProps> = ({ pendingRequests, reservedRequests, pendingSales }) => (
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
    <div className="bg-white p-7 rounded-[35px] shadow-sm border border-gray-100 flex items-center gap-5">
      <div className="w-14 h-14 bg-yellow-50 text-yellow-600 rounded-2xl flex items-center justify-center shadow-inner"><Icons.FileText /></div>
      <div><p className="text-[10px] text-gray-400 font-black uppercase">طلبات المراجعة</p><p className="text-2xl font-black text-gray-800">{pendingRequests}</p></div>
    </div>
    <div className="bg-white p-7 rounded-[35px] shadow-sm border border-gray-100 flex items-center gap-5">
      <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-inner"><Icons.Package /></div>
      <div><p className="text-[10px] text-gray-400 font-black uppercase">بانتظار التسليم</p><p className="text-2xl font-black text-gray-800">{reservedRequests}</p></div>
    </div>
    <div className="bg-white p-7 rounded-[35px] shadow-sm border border-gray-100 flex items-center gap-5">
      <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-inner"><Icons.Scan /></div>
      <div><p className="text-[10px] text-gray-400 font-black uppercase">فواتير التوثيق</p><p className="text-2xl font-black text-gray-800">{pendingSales}</p></div>
    </div>
  </div>
);

export default StatsBar;
