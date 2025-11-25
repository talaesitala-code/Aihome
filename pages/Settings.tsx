import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Save, RefreshCw, User, Mail, Phone, Shield } from 'lucide-react';

export const Settings = () => {
  const { currentUser, updateUserProfile } = useApp();
  
  const [name, setName] = useState(currentUser.name);
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [avatarSeed, setAvatarSeed] = useState(currentUser.name);
  const [isSaved, setIsSaved] = useState(false);

  // Generate a random avatar URL based on seed
  const getAvatarUrl = (seed: string) => `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`;

  const handleRandomizeAvatar = () => {
    const randomSeed = Math.random().toString(36).substring(7);
    setAvatarSeed(randomSeed);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name,
      phone,
      avatar: getAvatarUrl(avatarSeed)
    });
    
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">تنظیمات پروفایل کاربری</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 sm:p-8">
          <div className="flex flex-col items-center mb-8">
            <div className="relative group">
              <img 
                src={getAvatarUrl(avatarSeed)} 
                alt="Profile" 
                className="w-32 h-32 rounded-full border-4 border-indigo-50 shadow-md bg-white"
              />
              <button 
                type="button"
                onClick={handleRandomizeAvatar}
                className="absolute bottom-0 right-0 p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 shadow-lg transition-transform hover:scale-105"
                title="تغییر چهره تصادفی"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-4 text-sm text-gray-500">برای تغییر چهره روی دکمه چرخش کلیک کنید</p>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <User className="w-4 h-4 ml-2 text-gray-400" />
                  نام نمایشی
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Phone className="w-4 h-4 ml-2 text-gray-400" />
                  شماره موبایل
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0912..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
                  dir="ltr"
                  style={{ textAlign: 'right' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Mail className="w-4 h-4 ml-2 text-gray-400" />
                  ایمیل (نام کاربری)
                </label>
                <input
                  type="email"
                  value={currentUser.email}
                  disabled
                  className="w-full px-4 py-2 border border-gray-200 bg-gray-50 rounded-lg text-gray-500 cursor-not-allowed"
                  dir="ltr"
                  style={{ textAlign: 'right' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Shield className="w-4 h-4 ml-2 text-gray-400" />
                  نقش در خانواده
                </label>
                <input
                  type="text"
                  value={currentUser.role}
                  disabled
                  className="w-full px-4 py-2 border border-gray-200 bg-gray-50 rounded-lg text-gray-500 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 flex justify-end">
              <button
                type="submit"
                className="flex items-center px-6 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-100 transition-all"
              >
                <Save className="w-5 h-5 ml-2" />
                {isSaved ? 'ذخیره شد!' : 'ذخیره تغییرات'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};