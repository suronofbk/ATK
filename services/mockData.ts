import { StationeryItem, StationRequest, RequestStatus, User, UserRole } from '../types';

// --- Initial Mock Data ---

export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Budi Santoso',
    role: UserRole.REQUESTER,
    department: 'Marketing',
    avatar: 'https://picsum.photos/id/1005/100/100'
  },
  {
    id: 'u2',
    name: 'Siti Aminah',
    role: UserRole.ADMIN_GA,
    department: 'General Affairs',
    avatar: 'https://picsum.photos/id/1011/100/100'
  }
];

let items: StationeryItem[] = [
  { id: 'i1', name: 'Ballpoint Pen Standard Black', category: 'Writing', unit: 'pcs', stock: 150, minStock: 20, imageUrl: 'https://picsum.photos/id/20/200/200' },
  { id: 'i2', name: 'A4 Paper 80gsm', category: 'Paper', unit: 'rim', stock: 45, minStock: 10, imageUrl: 'https://picsum.photos/id/24/200/200' },
  { id: 'i3', name: 'Post-it Notes Yellow', category: 'Office Supplies', unit: 'pad', stock: 80, minStock: 15, imageUrl: 'https://picsum.photos/id/1/200/200' },
  { id: 'i4', name: 'Stapler No. 10', category: 'Tools', unit: 'pcs', stock: 12, minStock: 5, imageUrl: 'https://picsum.photos/id/160/200/200' },
  { id: 'i5', name: 'Folder Document Blue', category: 'Filing', unit: 'pcs', stock: 200, minStock: 50, imageUrl: 'https://picsum.photos/id/2/200/200' },
];

let requests: StationRequest[] = [
  {
    id: 'REQ-001',
    requesterId: 'u1',
    requesterName: 'Budi Santoso',
    department: 'Marketing',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
    status: RequestStatus.ISSUED,
    items: [{ itemId: 'i1', itemName: 'Ballpoint Pen Standard Black', quantity: 2, unit: 'pcs' }],
    notes: 'For meeting usage',
    auditLog: []
  },
  {
    id: 'REQ-002',
    requesterId: 'u1',
    requesterName: 'Budi Santoso',
    department: 'Marketing',
    createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    status: RequestStatus.SUBMITTED,
    items: [{ itemId: 'i2', itemName: 'A4 Paper 80gsm', quantity: 5, unit: 'rim' }],
    notes: 'Monthly supply',
    auditLog: []
  }
];

// --- Service Functions ---

export const getItems = () => [...items];

export const getRequests = () => [...requests];

export const createRequest = (user: User, itemsReq: { item: StationeryItem; qty: number }[], notes: string) => {
  const newReq: StationRequest = {
    id: `REQ-${String(requests.length + 1).padStart(3, '0')}`,
    requesterId: user.id,
    requesterName: user.name,
    department: user.department,
    createdAt: new Date().toISOString(),
    status: RequestStatus.SUBMITTED,
    items: itemsReq.map(i => ({
      itemId: i.item.id,
      itemName: i.item.name,
      quantity: i.qty,
      unit: i.item.unit
    })),
    notes,
    auditLog: [{ action: 'Created', by: user.name, timestamp: new Date().toISOString() }]
  };
  requests = [newReq, ...requests];
  return newReq;
};

export const updateRequestStatus = (reqId: string, status: RequestStatus, user: User, rejectionReason?: string) => {
  const reqIndex = requests.findIndex(r => r.id === reqId);
  if (reqIndex === -1) return null;

  const req = requests[reqIndex];
  
  // Logic to decrease stock if status becomes ISSUED
  if (status === RequestStatus.ISSUED && req.status !== RequestStatus.ISSUED) {
    req.items.forEach(reqItem => {
      const itemIndex = items.findIndex(i => i.id === reqItem.itemId);
      if (itemIndex > -1) {
        items[itemIndex].stock = Math.max(0, items[itemIndex].stock - reqItem.quantity);
      }
    });
  }

  const updatedReq = {
    ...req,
    status,
    auditLog: [
      ...req.auditLog,
      { 
        action: `Status changed to ${status}${rejectionReason ? ` (${rejectionReason})` : ''}`, 
        by: user.name, 
        timestamp: new Date().toISOString() 
      }
    ]
  };

  requests[reqIndex] = updatedReq;
  return updatedReq;
};

export const updateStock = (itemId: string, newStock: number) => {
  const idx = items.findIndex(i => i.id === itemId);
  if (idx > -1) {
    items[idx].stock = newStock;
  }
};