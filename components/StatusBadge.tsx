import React from 'react';
import { RequestStatus } from '../types';

const STATUS_CONFIG: Record<RequestStatus, { bg: string; text: string }> = {
  [RequestStatus.DRAFT]: { bg: 'bg-gray-100', text: 'text-gray-800' },
  [RequestStatus.SUBMITTED]: { bg: 'bg-blue-100', text: 'text-blue-800' },
  [RequestStatus.APPROVED]: { bg: 'bg-indigo-100', text: 'text-indigo-800' },
  [RequestStatus.ISSUED]: { bg: 'bg-green-100', text: 'text-green-800' },
  [RequestStatus.CLOSED]: { bg: 'bg-emerald-100', text: 'text-emerald-800' },
  [RequestStatus.REJECTED]: { bg: 'bg-red-100', text: 'text-red-800' },
};

export const StatusBadge: React.FC<{ status: RequestStatus }> = ({ status }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG[RequestStatus.DRAFT];
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      {status}
    </span>
  );
};