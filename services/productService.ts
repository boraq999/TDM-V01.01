
import apiClient from '../api/client';
import { InventoryItem } from '../types';

export interface ApiProduct {
  id: number;
  name: string;
  barcode: string | null;
  description: string | null;
  current_price: string;
  is_active: boolean;
  main_stock?: {
    product_id: number;
    quantity: number;
    updated_at: string;
  };
}

export const productService = {
  getAllProducts: async (): Promise<InventoryItem[]> => {
    try {
      const response = await apiClient.get<ApiProduct[]>('/products');
      if (!response.data || !Array.isArray(response.data)) {
        return [];
      }
      return response.data.map(p => ({
        id: p.id.toString(),
        name: p.name,
        price: parseFloat(p.current_price) || 0,
        unit: 'قطعة', 
        quantity: p.main_stock?.quantity || 0,
        description: p.description || undefined
      }));
    } catch (error) {
      console.error('API Error:', error);
      // إرجاع مصفوفة فارغة بدلاً من بيانات وهمية
      return [];
    }
  },

  getProductById: async (id: string): Promise<InventoryItem | null> => {
    try {
      const response = await apiClient.get<ApiProduct>(`/products/${id}`);
      const p = response.data;
      return {
        id: p.id.toString(),
        name: p.name,
        price: parseFloat(p.current_price) || 0,
        unit: 'قطعة',
        quantity: p.main_stock?.quantity || 0,
        description: p.description || undefined
      };
    } catch (error) {
      console.error('API Error:', error);
      return null;
    }
  }
};
