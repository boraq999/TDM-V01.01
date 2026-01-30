
import React from 'react';
import { useApp } from '../store';
import { SaleStatus } from '../types';
import { Icons, STATUS_LABELS } from '../constants';

const StoreView = () => {
  const { 
    currentUser, 
    storePendingStock, 
    sales, 
    debts 
  } = useApp();

  const myDebt = debts.find(d => d.storeId === currentUser.id);
  const myPendingStock = storePendingStock[currentUser.id] || [];
  const mySalesHistory = sales.filter(s => s.storeId === currentUser.id);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
       <h1 className="text-2xl font-bold flex items-center gap-2">
        <Icons.ShoppingCart /> متجر التفاؤل - لوحة التحكم
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Debt Status */}
        <div className="bg-gradient-to-br from-red-50 to-white p-6 rounded-xl border border-red-100 shadow-sm">
           <p className="text-red-700 font-bold mb-1">إجمالي المديونية الرسمية</p>
           <p className="text-4xl font-black text-red-900 mb-4">{myDebt?.amount || 0} <span className="text-lg font-normal">د.ل</span></p>
           <p className="text-xs text-red-500 bg-red-50 p-2 rounded">هذا الدين مسجل رسمياً بناءً على فواتير مختومة تم توثيقها في النظام.</p>
        </div>

        {/* Pending Stock */}
        <div className="bg-white p-6 rounded-xl border border-orange-100 shadow-sm">
           <p className="text-orange-700 font-bold mb-3 flex items-center gap-2">
             <Icons.Package /> مخزون المتجر المرحلي (غير ملزم)
           </p>
           <div className="space-y-2 max-h-40 overflow-auto pr-2">
             {myPendingStock.filter(i => i.quantity > 0).length === 0 ? (
               <p className="text-gray-400 text-sm">لا يوجد مخزون قيد التسوية حالياً.</p>
             ) : myPendingStock.filter(i => i.quantity > 0).map(item => (
                <div key={item.id} className="flex justify-between border-b border-orange-50 pb-1">
                   <span className="text-sm">{item.name}</span>
                   <span className="font-bold text-orange-600">{item.quantity} {item.unit}</span>
                </div>
             ))}
           </div>
           <p className="text-[10px] text-gray-400 mt-4 border-t pt-2 italic">
             * هذا المخزون لا يعتبر ديناً عليك حتى يقوم أمين المخزن بمسح صورة الفاتورة المختومة.
           </p>
        </div>
      </div>

      {/* Sales Logs */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="bg-gray-50 p-4 border-b font-bold">سجل الفواتير الواردة</div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="p-3">التاريخ</th>
                <th className="p-3">المسوق</th>
                <th className="p-3">القيمة</th>
                <th className="p-3">الحالة</th>
                <th className="p-3">المستند</th>
              </tr>
            </thead>
            <tbody>
              {mySalesHistory.map(sale => (
                <tr key={sale.id} className="border-b">
                  <td className="p-3 text-xs">{new Date(sale.createdAt).toLocaleDateString('ar-LY')}</td>
                  <td className="p-3 font-medium">{sale.marketerId}</td>
                  <td className="p-3 font-bold">{sale.totalAmount} د.ل</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_LABELS[sale.status].color}`}>
                      {STATUS_LABELS[sale.status].label}
                    </span>
                  </td>
                  <td className="p-3">
                    {sale.signedInvoiceUrl ? (
                      <a href={sale.signedInvoiceUrl} target="_blank" className="text-blue-600 hover:underline flex items-center gap-1">
                        <Icons.FileText /> عرض الفاتورة
                      </a>
                    ) : (
                      <span className="text-gray-400">بانتظار التوثيق</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StoreView;
