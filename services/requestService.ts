
import apiClient from '../api/client';
import { GoodsRequest, RequestStatus, RequestType } from '../types';

interface ApiRequest {
  id: number;
  marketer_id: number;
  status: string;
  created_at: string;
  items?: {
    product_id: number;
    quantity: number;
    product?: { name: string };
  }[];
}

const mapStatus = (apiStatus: string): RequestStatus => {
  const s = apiStatus?.toLowerCase() || 'pending';
  switch (s) {
    case 'pending': return RequestStatus.PENDING_REVIEW;
    case 'approved':
    case 'reserved': return RequestStatus.RESERVED;
    case 'delivered':
    case 'received': return RequestStatus.ACTUAL_STOCK;
    case 'rejected': return RequestStatus.REJECTED;
    case 'cancelled': return RequestStatus.CANCELLED;
    default: return RequestStatus.PENDING_REVIEW;
  }
};

export const requestService = {
  getAllRequests: async (): Promise<GoodsRequest[]> => {
    try {
      const savedUser = localStorage.getItem('auth_user');
      let url = '/marketer-requests';

      if (savedUser) {
        const user = JSON.parse(savedUser);
        if (user.id) {
          url += `?marketer_id=${user.id}`;
        }
      }

      const response = await apiClient.get<any>(url);

      // التعامل مع البيانات سواء كانت مصفوفة مباشرة أو داخل مفتاح data
      const rawData = Array.isArray(response.data)
        ? response.data
        : (response.data?.data || []);

      return rawData.map((req: ApiRequest) => ({
        id: req.id.toString(),
        marketerId: req.marketer_id.toString(),
        type: RequestType.FILL,
        status: mapStatus(req.status),
        createdAt: req.created_at,
        items: (req.items || []).map(item => ({
          itemId: item.product_id.toString(),
          name: item.product?.name || `منتج ${item.product_id}`,
          quantity: item.quantity
        }))
      }));
    } catch (error: any) {
      console.warn('Request Service Fetch Error:', error.message);
      return [];
    }
  },

  createRequest: async (request: Omit<GoodsRequest, 'id' | 'status' | 'createdAt'>): Promise<GoodsRequest> => {
    try {
      const payload = {
        marketer_id: parseInt(request.marketerId),
        items: request.items.map(i => ({
          product_id: parseInt(i.itemId),
          quantity: i.quantity
        }))
      };
      const response = await apiClient.post<any>('/marketer-requests', payload);
      const data = response.data?.data || response.data;

      return {
        id: data.id.toString(),
        marketerId: data.marketer_id.toString(),
        type: request.type,
        status: mapStatus(data.status),
        createdAt: data.created_at || new Date().toISOString(),
        items: request.items
      };
    } catch (error) {
      throw error;
    }
  },

  updateStatus: async (requestId: string, status: RequestStatus): Promise<boolean> => {
    try {
      let apiAction = 'pending';
      if (status === RequestStatus.RESERVED) apiAction = 'approve';
      if (status === RequestStatus.REJECTED) apiAction = 'reject';
      if (status === RequestStatus.ACTUAL_STOCK) apiAction = 'confirm-delivery';

      await apiClient.put(`/marketer-requests/${requestId}/${apiAction}`);
      return true;
    } catch (error) {
      return false;
    }
  }
};
