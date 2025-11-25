import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Plus, ArrowDownLeft, ArrowUpRight, Trash2 } from 'lucide-react';

export const Finance = () => {
  const { transactions, addTransaction, deleteTransaction, familyMembers, currentUser } = useApp();
  const [showForm, setShowForm] = useState(false);
  
  // Form State
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState('عمومی');
  const [type, setType] = useState<'income'|'expense'>('expense');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !desc) return;
    addTransaction({
      amount: parseFloat(amount),
      description: desc,
      category,
      type,
      date: new Date().toISOString().split('T')[0],
      userId: currentUser.id
    });
    setAmount('');
    setDesc('');
    setShowForm(false);
  };

  const formatter = new Intl.NumberFormat('fa-IR');

  // Group transactions by category for chart
  const categoryData = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      const existing = acc.find(c => c.name === t.category);
      if (existing) {
        existing.amount += t.amount;
      } else {
        acc.push({ name: t.category, amount: t.amount });
      }
      return acc;
    }, [] as { name: string; amount: number }[]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <h1 className="text-2xl font-bold text-gray-900">مدیریت مالی خانواده</h1>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="mt-4 sm:mt-0 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4 ml-2" />
          ثبت تراکنش جدید
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm animate-fade-in-down">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
             <input 
              type="text" 
              placeholder="توضیحات (مثلاً خرید شام)" 
              className="border border-gray-300 rounded-lg p-2 md:col-span-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={desc} onChange={e => setDesc(e.target.value)}
            />
            <input 
              type="number" 
              placeholder="مبلغ (تومان)" 
              className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={amount} onChange={e => setAmount(e.target.value)}
            />
             <select 
              className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={category} onChange={e => setCategory(e.target.value)}
            >
              <option>خرید منزل</option>
              <option>قبوض و شارژ</option>
              <option>اجاره/وام</option>
              <option>تفریح و رستوران</option>
              <option>تحصیل و آموزش</option>
              <option>حمل و نقل</option>
              <option>درمان</option>
              <option>حقوق</option>
              <option>عمومی</option>
            </select>
            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button type="button" onClick={() => setType('expense')} className={`flex-1 ${type === 'expense' ? 'bg-red-100 text-red-700 font-medium' : 'bg-gray-50'}`}>هزینه</button>
                <button type="button" onClick={() => setType('income')} className={`flex-1 ${type === 'income' ? 'bg-green-100 text-green-700 font-medium' : 'bg-gray-50'}`}>درآمد</button>
            </div>
            <button type="submit" className="md:col-span-2 lg:col-span-5 bg-gray-900 text-white p-2 rounded-lg font-medium hover:bg-gray-800 transition-colors">ثبت تراکنش</button>
          </form>
        </div>
      )}

      {/* Analytics */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-lg font-bold text-gray-800 mb-6">هزینه‌ها بر اساس دسته‌بندی</h3>
        <div className="h-64 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `${value/1000}k`} />
              <Tooltip cursor={{fill: '#f3f4f6'}} formatter={(value) => formatter.format(Number(value))} />
              <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-200">
           <h3 className="text-lg font-bold text-gray-800">تاریخچه تراکنش‌ها</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm text-gray-600">
            <thead className="bg-gray-50 text-gray-900 font-medium">
              <tr>
                <th className="px-6 py-4">تاریخ</th>
                <th className="px-6 py-4">توضیحات</th>
                <th className="px-6 py-4">دسته‌بندی</th>
                <th className="px-6 py-4">کاربر</th>
                <th className="px-6 py-4 text-left">مبلغ (تومان)</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {transactions.map(t => {
                const user = familyMembers.find(u => u.id === t.userId);
                return (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap">{new Date(t.date).toLocaleDateString('fa-IR')}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">{t.description}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {t.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 flex items-center">
                        {user && <img src={user.avatar} alt={user.name} className="w-6 h-6 rounded-full ml-2" />}
                        {user?.name || 'ناشناس'}
                    </td>
                    <td className={`px-6 py-4 text-left font-medium ${t.type === 'income' ? 'text-green-600' : 'text-gray-900'}`} dir="ltr">
                      <div className="flex items-center justify-end">
                         {t.type === 'income' ? <ArrowUpRight className="w-4 h-4 mr-1" /> : <ArrowDownLeft className="w-4 h-4 mr-1 text-gray-400" />}
                         {formatter.format(t.amount)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-left">
                        <button 
                            onClick={() => deleteTransaction(t.id)}
                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                            title="حذف تراکنش"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </td>
                  </tr>
                );
              })}
              {transactions.length === 0 && (
                  <tr>
                      <td colSpan={6} className="px-6 py-10 text-center text-gray-400">
                          هیچ تراکنشی ثبت نشده است.
                      </td>
                  </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};