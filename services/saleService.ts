
import apiClient from '../api/client';
import { SaleInvoice, SaleStatus } from '../types';

interface ApiSale {
  id: number;
  marketer_id: number;
  store_id: number;
  status: string;
  total_amount: string | number;
  created_at: string;
  stamped_invoice_image?: string;
  items?: {
    product_id: number;
    quantity: number;
    unit_price: string | number;
    product?: { name: string };
  }[];
}

const mapSaleStatus = (apiStatus: string): SaleStatus => {
  const s = apiStatus?.toLowerCase() || 'pending';
  switch (s) {
    case 'pending': return SaleStatus.AWAITING_DOCS;
    case 'confirmed':
    case 'approved': return SaleStatus.CONFIRMED;
    case 'cancelled': return SaleStatus.CANCELLED;
    default: return SaleStatus.AWAITING_DOCS;
  }
};

export const saleService = {
  getAllSales: async (): Promise<SaleInvoice[]> => {
    try {
      const savedUser = localStorage.getItem('auth_user');
      let url = '/sales-invoices';

      if (savedUser) {
        const user = JSON.parse(savedUser);
        if (user.id) {
          url += `?marketer_id=${user.id}`;
        }
      }

      const response = await apiClient.get<any>(url);
      const rawData = Array.isArray(response.data)
        ? response.data
        : (response.data?.data || []);

      return rawData.map((sale: ApiSale) => ({
        id: sale.id.toString(),
        marketerId: sale.marketer_id.toString(),
        storeId: sale.store_id.toString(),
        status: mapSaleStatus(sale.status),
        createdAt: sale.created_at,
        totalAmount: typeof sale.total_amount === 'string' ? parseFloat(sale.total_amount) : (sale.total_amount || 0),
        signedInvoiceUrl: sale.stamped_invoice_image,
        items: (sale.items || []).map(item => ({
          itemId: item.product_id.toString(),
          name: item.product?.name || `منتج ${item.product_id}`,
          quantity: item.quantity,
          price: typeof item.unit_price === 'string' ? parseFloat(item.unit_price) : (item.unit_price || 0)
        }))
      }));
    } catch (error: any) {
      console.warn('Sale Service Fetch Error:', error.message);
      return [];
    }
  },

  createSale: async (sale: Omit<SaleInvoice, 'id' | 'status' | 'createdAt'>): Promise<SaleInvoice> => {
    try {
      const payload = {
        marketer_id: parseInt(sale.marketerId),
        store_id: 1, // افتراضي لمتجر رقم 1
        items: sale.items.map(i => ({
          product_id: parseInt(i.itemId),
          quantity: i.quantity
        }))
      };
      const response = await apiClient.post<any>('/sales-invoices', payload);
      const data = response.data?.data || response.data;

      return {
        id: data.id.toString(),
        marketerId: data.marketer_id.toString(),
        storeId: data.store_id.toString(),
        status: mapSaleStatus(data.status),
        createdAt: data.created_at || new Date().toISOString(),
        totalAmount: sale.totalAmount,
        items: sale.items
      };
    } catch (error) {
      throw error;
    }
  },

  confirmSale: async (saleId: string, imageBase64: string): Promise<boolean> => {
    try {
      await apiClient.post(`/sales-invoices/${saleId}/confirm`, { stamped_invoice_image: imageBase64 });
      return true;
    } catch (error) {
      return false;
    }
  }
};
