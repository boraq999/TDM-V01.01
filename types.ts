
export enum UserRole {
  ADMIN = 'ADMIN',
  MARKETER = 'MARKETER',
  STOREKEEPER = 'STOREKEEPER',
  STORE = 'STORE',
  PUBLIC = 'PUBLIC'
}

export enum RequestType {
  FILL = 'FILL',
  RETURN = 'RETURN'
}

export enum RequestStatus {
  PENDING_REVIEW = 'PENDING_REVIEW',
  RESERVED = 'RESERVED',
  ACTUAL_STOCK = 'ACTUAL_STOCK',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED'
}

export enum SaleStatus {
  AWAITING_DOCS = 'AWAITING_DOCS',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED'
}

// Fixed: Added description property to support product details and fix type errors in StorekeeperView
export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  price: number; // السعر المحدد من قبل الأدمن
  description?: string;
}

export interface InventoryLog {
  id: string;
  itemId: string;
  itemName: string;
  field: string;
  oldValue: string | number;
  newValue: string | number;
  timestamp: string;
}

export interface GoodsRequest {
  id: string;
  marketerId: string;
  type: RequestType;
  items: { itemId: string; name: string; quantity: number }[];
  status: RequestStatus;
  createdAt: string;
  invoiceId?: string;
  signedDocUrl?: string;
}

export interface SaleInvoice {
  id: string;
  marketerId: string;
  storeId: string;
  items: { itemId: string; name: string; quantity: number; price: number }[];
  status: SaleStatus;
  signedInvoiceUrl?: string;
  createdAt: string;
  totalAmount: number;
}

export interface StoreDebt {
  storeId: string;
  amount: number;
  pendingAmount: number;
}
