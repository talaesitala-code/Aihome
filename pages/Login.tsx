import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { UserRole } from '../types';

export const Login = () => {
  const { login } = useApp();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = login(identifier, password);
    if (user) {
      if (user.role === UserRole.SUPER_ADMIN) {
        navigate('/admin');
      } else {
        navigate('/app');
      }
    } else {
      setError('اطلاعات ورود اشتباه است.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-indigo-600 p-8 text-center">
          <Link to="/" className="text-3xl font-bold text-white mb-2 block">همگام</Link>
          <p className="text-indigo-100">ورود به سیستم مدیریت خانواده</p>
        </div>
        
        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center">
                {error}
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ایمیل یا شماره موبایل</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                placeholder="name@example.com / 0912..."
                value={identifier}
                onChange={e => setIdentifier(e.target.value)}
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">رمز عبور</label>
              <input
                type="password"
                required
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                dir="ltr"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-transform active:scale-95 flex items-center justify-center gap-2"
            >
              <LogIn className="w-5 h-5" />
              ورود به حساب
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600 space-y-2">
            <div>
                حساب کاربری ندارید؟{' '}
                <Link to="/register" className="text-indigo-600 font-bold hover:underline">
                ثبت نام سرپرست خانواده
                </Link>
            </div>
            <div>
                <Link to="/" className="text-gray-400 hover:text-gray-600">
                بازگشت به صفحه اصلی
                </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};