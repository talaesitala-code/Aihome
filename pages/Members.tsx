import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { UserPlus, Phone, Lock, User, Shield } from 'lucide-react';

export const Members = () => {
  const { familyMembers, addFamilyMember, currentUser } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.CHILD);
  const [successMsg, setSuccessMsg] = useState('');

  // Only Owner or Admin can add members
  const canAddMembers = currentUser.role === UserRole.OWNER || currentUser.role === UserRole.ADMIN;

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !password) return;

    addFamilyMember(name, phone, password, role);
    
    setSuccessMsg(`عضو جدید (${name}) با موفقیت اضافه شد.`);
    setName('');
    setPhone('');
    setPassword('');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">مدیریت اعضای خانواده</h1>
        <div className="bg-indigo-100 text-indigo-800 px-4 py-2 rounded-full text-sm font-medium">
          تعداد اعضا: {familyMembers.length}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Member List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <User className="w-5 h-5 ml-2 text-gray-500" />
            لیست اعضا
          </h2>
          <div className="space-y-4">
            {familyMembers.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                <div className="flex items-center">
                  <img src={member.avatar} alt={member.name} className="w-10 h-10 rounded-full ml-3 border border-gray-200" />
                  <div>
                    <h3 className="font-bold text-gray-900">{member.name}</h3>
                    <div className="flex items-center text-xs text-gray-500 mt-1">
                      <span className="ml-2">{member.role}</span>
                      {member.phone && <span dir="ltr" className="text-gray-400">({member.phone})</span>}
                    </div>
                  </div>
                </div>
                {member.role === UserRole.OWNER && <Shield className="w-5 h-5 text-amber-500" title="مدیر خانواده" />}
              </div>
            ))}
          </div>
        </div>

        {/* Add Member Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <UserPlus className="w-5 h-5 ml-2 text-indigo-600" />
            افزودن عضو جدید
          </h2>
          
          {!canAddMembers ? (
            <div className="bg-yellow-50 text-yellow-800 p-4 rounded-lg text-sm">
              فقط مدیر خانواده یا سرپرست می‌تواند عضو جدید اضافه کند.
            </div>
          ) : (
            <form onSubmit={handleAddMember} className="space-y-4">
              {successMsg && (
                <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm text-center">
                  {successMsg}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">نام و نام خانوادگی</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="مثلاً: مریم رضایی"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">شماره موبایل (نام کاربری)</label>
                <div className="relative">
                  <Phone className="absolute right-3 top-2.5 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-left"
                    placeholder="0912..."
                    dir="ltr"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">رمز عبور ورود</label>
                <div className="relative">
                  <Lock className="absolute right-3 top-2.5 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-left"
                    placeholder="رمز عبور برای عضو"
                    dir="ltr"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">نقش در خانواده</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value={UserRole.ADMIN}>سرپرست (همسر)</option>
                  <option value={UserRole.MEMBER}>عضو عادی</option>
                  <option value={UserRole.CHILD}>فرزند</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-bold hover:bg-indigo-700 transition-colors mt-2"
              >
                ثبت عضو خانواده
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};