import React, { useMemo } from 'react';
import { User, StationRequest, StationeryItem, UserRole, RequestStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { StatusBadge } from '../components/StatusBadge';
import { TrendingUp, AlertTriangle, Clock, CheckCircle } from 'lucide-react';

interface DashboardProps {
  user: User;
  requests: StationRequest[];
  items: StationeryItem[];
}

export const Dashboard: React.FC<DashboardProps> = ({ user, requests, items }) => {
  
  // Stats Calculation
  const stats = useMemo(() => {
    const userRequests = user.role === UserRole.ADMIN_GA ? requests : requests.filter(r => r.requesterId === user.id);
    
    return {
      total: userRequests.length,
      pending: userRequests.filter(r => r.status === RequestStatus.SUBMITTED).length,
      issued: userRequests.filter(r => r.status === RequestStatus.ISSUED).length,
      rejected: userRequests.filter(r => r.status === RequestStatus.REJECTED).length,
      lowStockItems: items.filter(i => i.stock <= i.minStock).length
    };
  }, [requests, items, user]);

  // Chart Data Preparation
  const statusData = useMemo(() => {
    const counts = requests.reduce((acc, curr) => {
      acc[curr.status] = (acc[curr.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  }, [requests]);

  const topItemsData = useMemo(() => {
    const itemCounts: Record<string, number> = {};
    requests.forEach(r => {
      r.items.forEach(i => {
        itemCounts[i.itemName] = (itemCounts[i.itemName] || 0) + i.quantity;
      });
    });
    
    return Object.entries(itemCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [requests]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  const StatCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
      </div>
      <div className={`p-3 rounded-full ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user.name}</h1>
          <p className="text-gray-500">Here's what's happening with ATK requests today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Requests" value={stats.total} icon={TrendingUp} color="bg-blue-500" />
        <StatCard title="Pending Approval" value={stats.pending} icon={Clock} color="bg-amber-500" />
        <StatCard title="Issued/Completed" value={stats.issued} icon={CheckCircle} color="bg-green-500" />
        {user.role === UserRole.ADMIN_GA && (
          <StatCard title="Low Stock Alerts" value={stats.lowStockItems} icon={AlertTriangle} color="bg-red-500" />
        )}
      </div>

      {user.role === UserRole.ADMIN_GA && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Request Status Distribution</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Top Requested Items</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topItemsData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={150} tick={{fontSize: 12}} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Recent Requests Table (Mini) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-800">Recent Requests</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Date</th>
                {user.role === UserRole.ADMIN_GA && <th className="px-6 py-3">Requester</th>}
                <th className="px-6 py-3">Items</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.slice(0, 5).map(req => (
                ((user.role === UserRole.ADMIN_GA) || (req.requesterId === user.id)) && (
                  <tr key={req.id} className="bg-white border-b hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium">{req.id}</td>
                    <td className="px-6 py-4 text-gray-500">{new Date(req.createdAt).toLocaleDateString()}</td>
                    {user.role === UserRole.ADMIN_GA && <td className="px-6 py-4">{req.requesterName}</td>}
                    <td className="px-6 py-4">
                      {req.items.length === 1 
                        ? req.items[0].itemName 
                        : `${req.items[0].itemName} +${req.items.length - 1} others`}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={req.status} />
                    </td>
                  </tr>
                )
              ))}
              {requests.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">No requests found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};