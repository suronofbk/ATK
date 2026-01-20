import React, { useState } from 'react';
import { StationeryItem } from '../types';
import { Edit2, Save, X } from 'lucide-react';

interface InventoryProps {
  items: StationeryItem[];
  onUpdateStock: (id: string, newStock: number) => void;
}

export const Inventory: React.FC<InventoryProps> = ({ items, onUpdateStock }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempStock, setTempStock] = useState<number>(0);

  const startEdit = (item: StationeryItem) => {
    setEditingId(item.id);
    setTempStock(item.stock);
  };

  const saveEdit = (id: string) => {
    onUpdateStock(id, tempStock);
    setEditingId(null);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100">
      <div className="p-6 border-b border-gray-100">
        <h2 className="text-xl font-bold text-gray-800">Inventory Management</h2>
        <p className="text-sm text-gray-500">Manage stock levels and item details.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-gray-500 uppercase bg-gray-50">
            <tr>
              <th className="px-6 py-3">Item Name</th>
              <th className="px-6 py-3">Category</th>
              <th className="px-6 py-3">Current Stock</th>
              <th className="px-6 py-3">Unit</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map(item => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900">{item.name}</td>
                <td className="px-6 py-4 text-gray-500">{item.category}</td>
                <td className="px-6 py-4">
                  {editingId === item.id ? (
                    <input 
                      type="number" 
                      className="w-20 px-2 py-1 border rounded"
                      value={tempStock}
                      onChange={e => setTempStock(parseInt(e.target.value) || 0)}
                    />
                  ) : (
                    <span className={`font-bold ${item.stock <= item.minStock ? 'text-red-600' : 'text-gray-700'}`}>
                      {item.stock}
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-gray-500">{item.unit}</td>
                <td className="px-6 py-4">
                   {item.stock <= item.minStock ? (
                       <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">Low Stock</span>
                   ) : (
                       <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">In Stock</span>
                   )}
                </td>
                <td className="px-6 py-4 text-right">
                  {editingId === item.id ? (
                    <div className="flex justify-end gap-2">
                       <button onClick={() => saveEdit(item.id)} className="p-1 text-green-600 hover:bg-green-50 rounded"><Save className="w-4 h-4"/></button>
                       <button onClick={() => setEditingId(null)} className="p-1 text-red-600 hover:bg-red-50 rounded"><X className="w-4 h-4"/></button>
                    </div>
                  ) : (
                    <button onClick={() => startEdit(item)} className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                      <Edit2 className="w-4 h-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};