export enum UserRole {
  REQUESTER = 'REQUESTER',
  ADMIN_GA = 'ADMIN_GA'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  department: string;
  avatar?: string;
}

export enum RequestStatus {
  DRAFT = 'Draft',
  SUBMITTED = 'Submitted',
  APPROVED = 'Approved', // Manager/GA Approved
  REJECTED = 'Rejected',
  ISSUED = 'Issued',
  CLOSED = 'Closed'
}

export interface StationeryItem {
  id: string;
  name: string;
  category: string;
  unit: string; // e.g., 'pcs', 'pack', 'box'
  stock: number;
  minStock: number;
  imageUrl?: string;
}

export interface RequestItem {
  itemId: string;
  itemName: string; // Denormalized for display ease
  quantity: number;
  unit: string;
}

export interface StationRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  department: string;
  items: RequestItem[];
  status: RequestStatus;
  createdAt: string;
  notes?: string;
  auditLog: {
    action: string;
    by: string;
    timestamp: string;
  }[];
}

export type ViewState = 'DASHBOARD' | 'CATALOG' | 'MY_REQUESTS' | 'MANAGE_REQUESTS' | 'INVENTORY';