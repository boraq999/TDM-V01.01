
import React from 'react';
import { InventoryItem } from '../../types';
import { Icons } from '../../constants';

interface StockCardProps {
  item: InventoryItem;
}

const StockCard: React.FC<StockCardProps> = ({ item }) => (
  <div className="bg-white p-7 rounded-[40px] shadow-sm border border-gray-100 flex flex-col justify-between hover:border-indigo-200 transition-all group">
    <div className="flex justify-between items-start mb-4">
      <div className="w-14 h-14 bg-gray-50 text-gray-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 rounded-2xl flex items-center justify-center transition-colors shadow-inner"><Icons.Package /></div>
      <div className="text-left">
         <p className="text-3xl font-black text-gray-800 tracking-tight">{item.quantity.toLocaleString()}</p>
         <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{item.unit}</p>
      </div>
    </div>
    
    <div className="mb-6">
      <h4 className="text-lg font-black text-gray-800 group-hover:text-indigo-600 transition-colors">{item.name}</h4>
      {item.description && (
        <p className="text-xs text-gray-400 font-bold mt-1 line-clamp-2 leading-relaxed">{item.description}</p>
      )}
    </div>

    <div className="pt-4 border-t border-dashed border-gray-100 flex justify-between items-end">
       <div className="flex-1">
          <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
             <div className={`h-full transition-all duration-1000 ${item.quantity > 50 ? 'bg-emerald-500' : 'bg-red-500'}`} style={{ width: `${Math.min(100, (item.quantity/200)*100)}%` }}></div>
          </div>
       </div>
       <div className="mr-6 text-left">
          <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest">السعر الحالي</p>
          <p className="text-2xl font-black text-indigo-600 tracking-tight">{item.price.toLocaleString()} <span className="text-xs">د.ل</span></p>
       </div>
    </div>
  </div>
);

export default StockCard;
