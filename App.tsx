import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Catalog } from './pages/Catalog';
import { RequestList } from './pages/RequestList';
import { Inventory } from './pages/Inventory';
import { User, UserRole, ViewState, RequestStatus } from './types';
import { MOCK_USERS, getItems, getRequests, createRequest, updateRequestStatus, updateStock } from './services/mockData';
import { User as UserIcon, Lock } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('DASHBOARD');
  
  // Data State
  const [items, setItems] = useState(getItems());
  const [requests, setRequests] = useState(getRequests());
  const [loading, setLoading] = useState(false);

  // Sync with service on mount
  useEffect(() => {
    setItems(getItems());
    setRequests(getRequests());
  }, []);

  // Handlers
  const handleLogin = (selectedUser: User) => {
    setLoading(true);
    setTimeout(() => {
        setUser(selectedUser);
        setCurrentView('DASHBOARD');
        setLoading(false);
    }, 600);
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('DASHBOARD');
  };

  const handleSubmitRequest = (requestItems: any[], notes: string) => {
    if (!user) return;
    createRequest(user, requestItems, notes);
    setRequests(getRequests()); // Refresh
    setCurrentView(user.role === UserRole.REQUESTER ? 'MY_REQUESTS' : 'MANAGE_REQUESTS');
  };

  const handleStatusUpdate = (reqId: string, status: RequestStatus, reason?: string) => {
    if (!user) return;
    updateRequestStatus(reqId, status, user, reason);
    setRequests(getRequests()); // Refresh List
    setItems(getItems()); // Refresh Stock (if issued)
  };

  const handleStockUpdate = (itemId: string, newStock: number) => {
    updateStock(itemId, newStock);
    setItems(getItems());
  };

  // Login Screen
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
               <Lock className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Stationery System</h1>
            <p className="text-gray-500">Select a role to continue (Simulated Auth)</p>
          </div>
          
          <div className="space-y-4">
             {MOCK_USERS.map(u => (
                 <button
                    key={u.id}
                    onClick={() => handleLogin(u)}
                    disabled={loading}
                    className="w-full flex items-center p-4 border border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all group"
                 >
                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center mr-4">
                        {u.avatar ? <img src={u.avatar} className="w-full h-full rounded-full" /> : <UserIcon />}
                    </div>
                    <div className="text-left">
                        <p className="font-semibold text-gray-800 group-hover:text-blue-700">{u.name}</p>
                        <p className="text-xs text-gray-500 uppercase tracking-wide">{u.role === UserRole.ADMIN_GA ? 'General Affairs' : 'Employee'}</p>
                    </div>
                 </button>
             ))}
          </div>
          {loading && <p className="text-center text-blue-600 mt-4 text-sm animate-pulse">Signing in...</p>}
        </div>
      </div>
    );
  }

  // Router Logic
  const renderContent = () => {
    switch (currentView) {
      case 'DASHBOARD':
        return <Dashboard user={user} requests={requests} items={items} />;
      case 'CATALOG':
        return <Catalog items={items} user={user} onSubmitRequest={handleSubmitRequest} />;
      case 'MY_REQUESTS':
        return <RequestList requests={requests} user={user} />;
      case 'MANAGE_REQUESTS':
        return <RequestList requests={requests} user={user} onUpdateStatus={handleStatusUpdate} />;
      case 'INVENTORY':
        return <Inventory items={items} onUpdateStock={handleStockUpdate} />;
      default:
        return <Dashboard user={user} requests={requests} items={items} />;
    }
  };

  return (
    <Layout 
      user={user} 
      currentView={currentView} 
      onNavigate={setCurrentView} 
      onLogout={handleLogout}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;