
import React from 'react';
import { GoodsRequest, RequestType } from '../../types';
import { Icons } from '../../constants';

interface DeliveryCardProps {
  request: GoodsRequest;
  onConfirm: (id: string) => void;
}

const DeliveryCard: React.FC<DeliveryCardProps> = ({ request, onConfirm }) => (
  <div className="bg-white p-7 rounded-[40px] border border-blue-50 shadow-sm flex flex-col justify-between hover:border-blue-200 transition-all group">
    <div className="flex justify-between items-start mb-6">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${request.type === RequestType.FILL ? 'bg-purple-50 text-purple-600' : 'bg-pink-50 text-pink-600'}`}><Icons.Package /></div>
      <div className="text-left">
        <p className="text-[9px] text-gray-400 font-black uppercase mb-1">المسوق</p>
        <p className="font-black text-gray-800 text-sm">{request.marketerId}</p>
      </div>
    </div>
    <div className="mb-6">
      <p className="text-[10px] text-gray-400 font-black uppercase mb-2">الأصناف المطلوبة</p>
      <div className="flex flex-wrap gap-2">
        {request.items.map((i, idx) => (
          <span key={idx} className="bg-gray-50 text-gray-600 px-3 py-1.5 rounded-xl text-[10px] font-black">{i.name} ({i.quantity})</span>
        ))}
      </div>
    </div>
    <button onClick={() => onConfirm(request.id)} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-xs shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 hover:bg-indigo-700 active:scale-95 transition-all">
      <Icons.Scan /> {request.type === RequestType.FILL ? 'إتمام التسليم' : 'إتمام الاستلام'}
    </button>
  </div>
);

export default DeliveryCard;
