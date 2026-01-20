import React, { useState } from 'react';
import { User, UserRole, ViewState } from '../types';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  ListOrdered, 
  PackageSearch, 
  LogOut, 
  Menu,
  X,
  User as UserIcon
} from 'lucide-react';

interface LayoutProps {
  user: User;
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ user, currentView, onNavigate, onLogout, children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const NavItem = ({ view, icon: Icon, label }: { view: ViewState; icon: any; label: string }) => {
    const isActive = currentView === view;
    return (
      <button
        onClick={() => {
          onNavigate(view);
          setIsMobileMenuOpen(false);
        }}
        className={`flex items-center w-full px-4 py-3 mb-1 text-sm font-medium transition-colors rounded-lg group ${
          isActive
            ? 'bg-blue-600 text-white shadow-md'
            : 'text-gray-600 hover:bg-gray-100 hover:text-blue-600'
        }`}
      >
        <Icon className={`w-5 h-5 mr-3 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-blue-600'}`} />
        {label}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 fixed h-full z-20">
        <div className="flex items-center justify-center h-16 border-b border-gray-200 px-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <PackageSearch className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-800">ATK Request</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <NavItem view="DASHBOARD" icon={LayoutDashboard} label="Dashboard" />
          <NavItem view="CATALOG" icon={ShoppingCart} label="Catalog ATK" />
          
          {user.role === UserRole.REQUESTER && (
            <NavItem view="MY_REQUESTS" icon={ListOrdered} label="My Requests" />
          )}
          
          {user.role === UserRole.ADMIN_GA && (
            <>
              <NavItem view="MANAGE_REQUESTS" icon={ListOrdered} label="Manage Requests" />
              <NavItem view="INVENTORY" icon={PackageSearch} label="Inventory & Stock" />
            </>
          )}
        </div>

        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center mb-4">
            {user.avatar ? (
              <img src={user.avatar} alt="User" className="w-10 h-10 rounded-full" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                 <UserIcon className="w-6 h-6 text-gray-500" />
              </div>
            )}
            <div className="ml-3">
              <p className="text-sm font-semibold text-gray-700">{user.name}</p>
              <p className="text-xs text-gray-500">{user.role === UserRole.ADMIN_GA ? 'GA Admin' : 'Employee'}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center w-full px-4 py-2 text-sm text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Header & Overlay */}
      <div className="md:hidden fixed w-full bg-white border-b border-gray-200 z-30 px-4 h-16 flex items-center justify-between">
         <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <PackageSearch className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-800">ATK Request</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-gray-600">
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-gray-800 bg-opacity-50 z-20" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="bg-white w-64 h-full pt-20 px-4" onClick={e => e.stopPropagation()}>
             <NavItem view="DASHBOARD" icon={LayoutDashboard} label="Dashboard" />
             <NavItem view="CATALOG" icon={ShoppingCart} label="Catalog ATK" />
             {user.role === UserRole.REQUESTER && (
                <NavItem view="MY_REQUESTS" icon={ListOrdered} label="My Requests" />
             )}
             {user.role === UserRole.ADMIN_GA && (
                <>
                  <NavItem view="MANAGE_REQUESTS" icon={ListOrdered} label="Manage Requests" />
                  <NavItem view="INVENTORY" icon={PackageSearch} label="Inventory" />
                </>
             )}
             <div className="mt-8 border-t pt-4">
                <button onClick={onLogout} className="flex items-center text-red-600">
                   <LogOut className="w-4 h-4 mr-2" /> Logout
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-6 pt-24 md:pt-6">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};