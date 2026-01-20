import React, { useState } from 'react';
import { StationeryItem, User } from '../types';
import { Search, Plus, Minus, ShoppingBag, Info, ShoppingCart } from 'lucide-react';

interface CatalogProps {
  items: StationeryItem[];
  user: User;
  onSubmitRequest: (items: { item: StationeryItem; qty: number }[], notes: string) => void;
}

export const Catalog: React.FC<CatalogProps> = ({ items, user, onSubmitRequest }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [notes, setNotes] = useState('');

  const categories = ['All', ...Array.from(new Set(items.map(i => i.category)))];

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleAddToCart = (item: StationeryItem) => {
    setCart(prev => ({
      ...prev,
      [item.id]: (prev[item.id] || 0) + 1
    }));
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => {
      const newQty = (prev[itemId] || 0) + delta;
      if (newQty <= 0) {
        const { [itemId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [itemId]: newQty };
    });
  };

  const totalItems = Object.values(cart).reduce((a: number, b: number) => a + b, 0);

  const handleSubmit = () => {
    const requestItems = Object.entries(cart).map(([id, qty]) => ({
      item: items.find(i => i.id === id)!,
      qty
    }));
    onSubmitRequest(requestItems, notes);
    setCart({});
    setNotes('');
    setIsCartOpen(false);
  };

  return (
    <div className="relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Stationery Catalog</h2>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input 
                    type="text" 
                    placeholder="Search items..." 
                    className="pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none w-full"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>
            <select 
                className="px-4 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
            >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredItems.map(item => (
          <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden flex flex-col">
            <div className="h-40 overflow-hidden bg-gray-100 relative">
               <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
               {item.stock <= item.minStock && (
                   <div className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                       Low Stock
                   </div>
               )}
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-2">
                 <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded">{item.category}</span>
                 <span className={`text-xs ${item.stock > 0 ? 'text-gray-500' : 'text-red-500'}`}>
                    {item.stock} {item.unit} available
                 </span>
              </div>
              <h3 className="font-semibold text-gray-800 mb-1 flex-1">{item.name}</h3>
              
              <div className="mt-4 flex items-center justify-between">
                {cart[item.id] ? (
                  <div className="flex items-center bg-gray-100 rounded-lg">
                    <button onClick={() => updateQuantity(item.id, -1)} className="p-2 hover:bg-gray-200 rounded-l-lg"><Minus className="w-4 h-4" /></button>
                    <span className="px-3 font-medium text-sm">{cart[item.id]}</span>
                    <button onClick={() => updateQuantity(item.id, 1)} className="p-2 hover:bg-gray-200 rounded-r-lg" disabled={(cart[item.id] || 0) >= item.stock}>
                        <Plus className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => handleAddToCart(item)}
                    disabled={item.stock === 0}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                        item.stock > 0 
                        ? 'bg-blue-600 text-white hover:bg-blue-700' 
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {item.stock > 0 ? 'Add to Request' : 'Out of Stock'}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Floating Cart Button */}
      {totalItems > 0 && (
        <button 
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-8 right-8 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-all z-40 flex items-center gap-2 animate-bounce"
        >
          <ShoppingCart className="w-6 h-6" />
          <span className="font-bold">{totalItems}</span>
        </button>
      )}

      {/* Cart Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col animate-slide-in-right">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" /> Current Request
              </h2>
              <button onClick={() => setIsCartOpen(false)} className="text-gray-500 hover:text-gray-700">
                  Close
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {Object.entries(cart).map(([id, qty]) => {
                const item = items.find(i => i.id === id)!;
                return (
                  <div key={id} className="flex gap-4 items-center bg-white border p-3 rounded-lg">
                    <img src={item.imageUrl} alt="" className="w-12 h-12 rounded object-cover" />
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-gray-500">{item.category}</p>
                    </div>
                    <div className="flex items-center gap-3">
                       <button onClick={() => updateQuantity(id, -1)} className="p-1 bg-gray-100 rounded"><Minus className="w-3 h-3" /></button>
                       <span className="text-sm font-semibold w-4 text-center">{qty}</span>
                       <button onClick={() => updateQuantity(id, 1)} className="p-1 bg-gray-100 rounded" disabled={qty >= item.stock}><Plus className="w-3 h-3" /></button>
                    </div>
                  </div>
                )
              })}

              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Request Notes / Reason</label>
                <textarea 
                    className="w-full border rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    rows={3}
                    placeholder="e.g. For project Alpha kickoff meeting..."
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                ></textarea>
                <div className="flex items-start gap-2 mt-2 text-xs text-blue-600 bg-blue-50 p-2 rounded">
                    <Info className="w-4 h-4 mt-0.5" />
                    <p>Requests are subject to approval based on department quota and stock availability.</p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t bg-gray-50">
                <button 
                    onClick={handleSubmit}
                    className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
                >
                    Submit Request
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};