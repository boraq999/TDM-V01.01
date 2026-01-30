
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  UserRole,
  InventoryItem,
  GoodsRequest,
  SaleInvoice,
  RequestStatus,
  SaleStatus,
  StoreDebt,
  InventoryLog,
  RequestType
} from './types';
import { productService } from './services/productService';
import { requestService } from './services/requestService';
import { saleService } from './services/saleService';
import apiClient from './api/client';

interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
  username: string;
}

interface AppState {
  currentUser: AuthUser | null;
  mainInventory: InventoryItem[];
  inventoryLogs: InventoryLog[];
  marketerReservedStock: Record<string, InventoryItem[]>;
  marketerActualStock: Record<string, InventoryItem[]>;
  storePendingStock: Record<string, InventoryItem[]>;
  requests: GoodsRequest[];
  sales: SaleInvoice[];
  debts: StoreDebt[];
  isLoading: boolean;
  error: string | null;
  isOffline: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshData: () => Promise<void>;
  updateProductPrice: (productId: string, newPrice: number) => void;
  addProduct: (product: Omit<InventoryItem, 'id'>) => void;
  editProduct: (product: InventoryItem) => void;
  deleteProduct: (productId: string) => void;
  createRequest: (marketerId: string, items: { itemId: string; name: string; quantity: number }[], type: RequestType) => Promise<void>;
  approveRequest: (requestId: string) => Promise<void>;
  confirmReceipt: (requestId: string) => Promise<void>;
  cancelRequest: (requestId: string) => Promise<void>;
  createSale: (marketerId: string, storeId: string, items: { itemId: string; name: string; quantity: number; price: number }[]) => Promise<void>;
  verifySale: (saleId: string, signedUrl: string) => Promise<void>;
  cancelSale: (saleId: string) => Promise<void>;
}

const AppContext = createContext<AppState | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem('auth_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  const [mainInventory, setMainInventory] = useState<InventoryItem[]>([]);
  const [inventoryLogs, setInventoryLogs] = useState<InventoryLog[]>([]);
  const [marketerReservedStock, setMarketerReservedStock] = useState<Record<string, InventoryItem[]>>({});
  const [marketerActualStock, setMarketerActualStock] = useState<Record<string, InventoryItem[]>>({});
  const [storePendingStock, setStorePendingStock] = useState<Record<string, InventoryItem[]>>({});
  const [requests, setRequests] = useState<GoodsRequest[]>([]);
  const [sales, setSales] = useState<SaleInvoice[]>([]);
  const [debts, setDebts] = useState<StoreDebt[]>([]);

  const login = async (username: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.post('/auth/login', { username, password });
      const { user, token } = response.data;

      const rawRole = (user.role.name || '').toLowerCase();
      let mappedRole: UserRole = UserRole.PUBLIC;

      if (rawRole.includes('admin')) mappedRole = UserRole.ADMIN;
      else if (rawRole.includes('salesman') || rawRole.includes('marketer')) mappedRole = UserRole.MARKETER;
      else if (rawRole.includes('warehouse') || rawRole.includes('storekeeper')) mappedRole = UserRole.STOREKEEPER;
      else if (rawRole.includes('store')) mappedRole = UserRole.STORE;

      const authUser: AuthUser = {
        id: user.id.toString(),
        name: user.full_name,
        username: user.username,
        role: mappedRole
      };

      localStorage.setItem('auth_token', token);
      localStorage.setItem('auth_user', JSON.stringify(authUser));
      setCurrentUser(authUser);
      setIsOffline(false);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'فشل تسجيل الدخول';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    setCurrentUser(null);
    setMainInventory([]);
    setRequests([]);
    setSales([]);
  };

  const refreshData = useCallback(async () => {
    if (!currentUser) return;
    setIsLoading(true);
    try {
      const results = await Promise.allSettled([
        productService.getAllProducts(),
        requestService.getAllRequests(),
        saleService.getAllSales()
      ]);

      if (results[0].status === 'fulfilled') setMainInventory(results[0].value);
      if (results[1].status === 'fulfilled') setRequests(results[1].value);
      if (results[2].status === 'fulfilled') setSales(results[2].value);

      setIsOffline(false);
      setError(null);
    } catch (err: any) {
      setIsOffline(true);
      console.error('Data Refresh Error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) refreshData();
  }, [refreshData, currentUser]);

  const updateProductPrice = (productId: string, newPrice: number) => {
    setMainInventory(prev => prev.map(item => item.id === productId ? { ...item, price: newPrice } : item));
  };

  const addProduct = (product: Omit<InventoryItem, 'id'>) => {
    const newProduct: InventoryItem = { ...product, id: `P-${Date.now()}` };
    setMainInventory(prev => [...prev, newProduct]);
  };

  const editProduct = (product: InventoryItem) => {
    setMainInventory(prev => prev.map(item => item.id === product.id ? product : item));
  };

  const deleteProduct = (productId: string) => {
    setMainInventory(prev => prev.filter(item => item.id !== productId));
  };

  const createRequest = async (marketerId: string, items: { itemId: string; name: string; quantity: number }[], type: RequestType) => {
    setIsLoading(true);
    try {
      const newReq = await requestService.createRequest({ marketerId, items, type });
      setRequests(prev => [newReq, ...prev]);
      await refreshData();
    } catch (err) { }
    setIsLoading(false);
  };

  const approveRequest = async (requestId: string) => {
    setIsLoading(true);
    const success = await requestService.updateStatus(requestId, RequestStatus.RESERVED);
    if (success) {
      await refreshData();
    }
    setIsLoading(false);
  };

  const confirmReceipt = async (requestId: string) => {
    setIsLoading(true);
    const success = await requestService.updateStatus(requestId, RequestStatus.ACTUAL_STOCK);
    if (success) {
      await refreshData();
    }
    setIsLoading(false);
  };

  const cancelRequest = async (requestId: string) => {
    setIsLoading(true);
    await requestService.updateStatus(requestId, RequestStatus.CANCELLED);
    await refreshData();
    setIsLoading(false);
  };

  const createSale = async (marketerId: string, storeId: string, items: { itemId: string; name: string; quantity: number; price: number }[]) => {
    setIsLoading(true);
    const total = items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
    try {
      const newSale = await saleService.createSale({ marketerId, storeId, items, totalAmount: total });
      setSales(prev => [newSale, ...prev]);
      await refreshData();
    } catch (err) { }
    setIsLoading(false);
  };

  const verifySale = async (saleId: string, signedUrl: string) => {
    setIsLoading(true);
    const success = await saleService.confirmSale(saleId, signedUrl);
    if (success) {
      await refreshData();
    }
    setIsLoading(false);
  };

  const cancelSale = async (saleId: string) => {
    setSales(prev => prev.map(sale => sale.id === saleId ? { ...sale, status: SaleStatus.CANCELLED } : sale));
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      mainInventory,
      inventoryLogs,
      marketerReservedStock,
      marketerActualStock,
      storePendingStock,
      requests,
      sales,
      debts,
      isLoading,
      error,
      isOffline,
      login,
      logout,
      refreshData,
      updateProductPrice,
      addProduct,
      editProduct,
      deleteProduct,
      createRequest,
      approveRequest,
      confirmReceipt,
      cancelRequest,
      createSale,
      verifySale,
      cancelSale
    }
    }>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
