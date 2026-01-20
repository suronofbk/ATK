import React, { useState } from 'react';
import { StationRequest, RequestStatus, User, UserRole } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Search, Filter, ChevronDown, Check, X } from 'lucide-react';

interface RequestListProps {
  requests: StationRequest[];
  user: User;
  onUpdateStatus?: (reqId: string, status: RequestStatus, reason?: string) => void;
}

export const RequestList: React.FC<RequestListProps> = ({ requests, user, onUpdateStatus }) => {
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Filter logic
  const filteredRequests = requests.filter(req => {
    // Role filter
    if (user.role === UserRole.REQUESTER && req.requesterId !== user.id) return false;
    
    // Status filter
    if (filterStatus !== 'All' && req.status !== filterStatus) return false;

    return true;
  });

  const handleAction = (id: string, action: 'APPROVE' | 'REJECT' | 'ISSUE' | 'CLOSE') => {
    if (!onUpdateStatus) return;

    if (action === 'REJECT') {
      const reason = prompt("Please provide a reason for rejection:");
      if (reason) onUpdateStatus(id, RequestStatus.REJECTED, reason);
    } else if (action === 'APPROVE') {
      onUpdateStatus(id, RequestStatus.APPROVED);
    } else if (action === 'ISSUE') {
       if(confirm("Confirm issuing items? Stock will be deducted.")) {
           onUpdateStatus(id, RequestStatus.ISSUED);
       }
    } else if (action === 'CLOSE') {
        onUpdateStatus(id, RequestStatus.CLOSED);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100">
      {/* Header */}
      <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between md:items-center gap-4">
        <h2 className="text-xl font-bold text-gray-800">
            {user.role === UserRole.ADMIN_GA ? 'Manage Requests' : 'My Requests'}
        </h2>
        
        <div className="flex gap-3">
            <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select 
                    className="pl-10 pr-8 py-2 border rounded-lg text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={filterStatus}
                    onChange={e => setFilterStatus(e.target.value)}
                >
                    <option value="All">All Status</option>
                    {Object.values(RequestStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>
        </div>
      </div>

      {/* List */}
      <div className="divide-y divide-gray-100">
        {filteredRequests.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No requests found matching your filters.</div>
        ) : (
            filteredRequests.map(req => (
                <div key={req.id} className="group transition-colors hover:bg-gray-50">
                    <div 
                        className="p-6 cursor-pointer flex flex-col md:flex-row gap-4 md:items-center justify-between"
                        onClick={() => setExpandedId(expandedId === req.id ? null : req.id)}
                    >
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-1">
                                <span className="font-mono text-sm font-semibold text-gray-600">{req.id}</span>
                                <StatusBadge status={req.status} />
                                <span className="text-xs text-gray-400">• {new Date(req.createdAt).toLocaleDateString()}</span>
                            </div>
                            <h3 className="font-medium text-gray-900">
                                {req.items.length} item(s) • {user.role === UserRole.ADMIN_GA ? `Requested by ${req.requesterName} (${req.department})` : `Note: ${req.notes || '-'}`}
                            </h3>
                        </div>
                        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${expandedId === req.id ? 'rotate-180' : ''}`} />
                    </div>

                    {/* Details Expanded */}
                    {expandedId === req.id && (
                        <div className="px-6 pb-6 pt-0 bg-gray-50 border-t border-gray-100">
                            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Requested Items</h4>
                                    <ul className="space-y-2">
                                        {req.items.map((item, idx) => (
                                            <li key={idx} className="flex justify-between text-sm p-2 bg-white rounded border border-gray-200">
                                                <span>{item.itemName}</span>
                                                <span className="font-mono font-medium">{item.quantity} {item.unit}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    {req.notes && (
                                        <div className="mt-3 text-sm text-gray-600 bg-yellow-50 p-2 rounded border border-yellow-100">
                                            <span className="font-semibold">Note:</span> {req.notes}
                                        </div>
                                    )}
                                </div>
                                
                                <div className="flex flex-col h-full">
                                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Actions & Audit</h4>
                                    <div className="flex-1 bg-white rounded border border-gray-200 p-3 mb-4 overflow-y-auto max-h-32 text-xs space-y-2">
                                        {req.auditLog.map((log, i) => (
                                            <div key={i} className="text-gray-500 border-l-2 border-gray-200 pl-2">
                                                <p className="font-medium text-gray-700">{log.action}</p>
                                                <p>{log.by} • {new Date(log.timestamp).toLocaleString()}</p>
                                            </div>
                                        ))}
                                    </div>
                                    
                                    {/* GA Admin Actions */}
                                    {user.role === UserRole.ADMIN_GA && onUpdateStatus && (
                                        <div className="flex gap-2 justify-end mt-auto">
                                            {req.status === RequestStatus.SUBMITTED && (
                                                <>
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); handleAction(req.id, 'REJECT'); }}
                                                        className="px-4 py-2 text-sm bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 flex items-center"
                                                    >
                                                        <X className="w-4 h-4 mr-1" /> Reject
                                                    </button>
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); handleAction(req.id, 'APPROVE'); }}
                                                        className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center shadow-sm"
                                                    >
                                                        <Check className="w-4 h-4 mr-1" /> Approve
                                                    </button>
                                                </>
                                            )}
                                            {req.status === RequestStatus.APPROVED && (
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); handleAction(req.id, 'ISSUE'); }}
                                                    className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center shadow-sm"
                                                >
                                                    Issue Items
                                                </button>
                                            )}
                                             {req.status === RequestStatus.ISSUED && (
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); handleAction(req.id, 'CLOSE'); }}
                                                    className="px-4 py-2 text-sm bg-gray-600 text-white rounded-lg hover:bg-gray-700 flex items-center shadow-sm"
                                                >
                                                    Close Ticket
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            ))
        )}
      </div>
    </div>
  );
};