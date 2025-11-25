import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShoppingBag, Plus, Trash2, Check, X } from 'lucide-react';

export const Shopping = () => {
  const { shoppingList, addShoppingItem, toggleShoppingItem, deleteShoppingItem, clearPurchasedItems, currentUser } = useApp();
  const [newItem, setNewItem] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    addShoppingItem(newItem);
    setNewItem('');
  };

  const hasPurchased = shoppingList.some(i => i.isPurchased);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="text-center md:text-right space-y-2">
            <h1 className="text-3xl font-bold text-gray-900">لیست خرید</h1>
            <p className="text-gray-500">لیست مشترک برای تمام اعضای خانواده</p>
        </div>
        {hasPurchased && (
            <button 
                onClick={clearPurchasedItems}
                className="text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center"
            >
                <Trash2 className="w-4 h-4 ml-2" />
                پاک کردن خریداری‌شده‌ها
            </button>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
        {/* Input Area */}
        <div className="p-6 bg-gradient-to-l from-indigo-50 to-blue-50 border-b border-gray-100">
          <form onSubmit={handleSubmit} className="flex gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <ShoppingBag className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={newItem}
                onChange={(e) => setNewItem(e.target.value)}
                className="block w-full pr-10 pl-3 py-3 border border-gray-300 rounded-xl leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
                placeholder="مثلاً: شیر، نان، میوه..."
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center px-6 py-3 border border-transparent text-base leading-6 font-medium rounded-xl text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:border-indigo-700 focus:shadow-outline-indigo active:bg-indigo-700 transition ease-in-out duration-150"
            >
              <Plus className="w-5 h-5 ml-1" />
              <span className="hidden sm:inline">افزودن</span>
            </button>
          </form>
        </div>

        {/* List */}
        <div className="divide-y divide-gray-100">
          {shoppingList.length === 0 ? (
             <div className="p-10 text-center text-gray-400">
                 <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-20" />
                 <p>لیست خالی است. چیزی اضافه کنید!</p>
             </div>
          ) : (
             shoppingList.map((item) => (
                <div 
                    key={item.id} 
                    className={`flex items-center justify-between p-4 hover:bg-gray-50 transition-colors group ${item.isPurchased ? 'bg-gray-50' : ''}`}
                >
                    <div 
                        className="flex items-center gap-4 flex-1 cursor-pointer"
                        onClick={() => toggleShoppingItem(item.id)}
                    >
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors flex-shrink-0 ${item.isPurchased ? 'bg-green-500 border-green-500' : 'border-gray-300'}`}>
                            {item.isPurchased && <Check className="w-4 h-4 text-white" />}
                        </div>
                        <span className={`text-lg select-none ${item.isPurchased ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                            {item.name}
                        </span>
                        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full hidden sm:inline-block">
                            {item.category}
                        </span>
                    </div>
                    <button 
                        onClick={() => deleteShoppingItem(item.id)}
                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                        title="حذف"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>
             ))
          )}
        </div>
      </div>
    </div>
  );
};