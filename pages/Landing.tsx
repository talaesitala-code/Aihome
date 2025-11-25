import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ArrowLeft, CheckCircle, ShieldCheck, Zap, Wallet, CheckSquare, Sparkles } from 'lucide-react';

export const Landing = () => {
  const { siteConfig, isAuthenticated, currentUser } = useApp();

  const iconMap: Record<string, any> = {
    'Wallet': Wallet,
    'CheckSquare': CheckSquare,
    'Sparkles': Sparkles,
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <span className="text-2xl font-bold text-indigo-600">همگام</span>
            </div>
            <div className="flex items-center space-x-4 space-x-reverse">
              {isAuthenticated ? (
                <Link to={currentUser.role === 'مدیر کل سیستم' ? "/admin" : "/app"} className="bg-indigo-600 text-white px-5 py-2 rounded-full hover:bg-indigo-700 transition-colors">
                  ورود به پنل کاربری
                </Link>
              ) : (
                <>
                  <Link to="/login" className="text-gray-600 hover:text-gray-900 font-medium ml-4">ورود</Link>
                  <Link to="/register" className="bg-indigo-600 text-white px-5 py-2 rounded-full hover:bg-indigo-700 transition-colors">
                    ثبت نام رایگان
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-white pb-16 sm:pb-24">
        <div className="relative pt-6 sm:pt-16 lg:pb-14 lg:overflow-hidden">
           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                <span className="block">{siteConfig.heroTitle}</span>
              </h1>
              <p className="mt-4 max-w-lg mx-auto text-xl text-gray-500 sm:max-w-3xl">
                {siteConfig.heroSubtitle}
              </p>
              <div className="mt-8 max-w-sm mx-auto sm:max-w-none sm:flex sm:justify-center">
                <div className="space-y-4 sm:space-y-0 sm:mx-auto sm:inline-grid sm:grid-cols-2 sm:gap-5">
                  <Link to="/register" className="flex items-center justify-center px-4 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 sm:px-8">
                    شروع کنید
                    <ArrowLeft className="mr-2 w-5 h-5" />
                  </Link>
                  <a href="#features" className="flex items-center justify-center px-4 py-3 border border-transparent text-base font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 sm:px-8">
                    امکانات را ببینید
                  </a>
                </div>
              </div>
           </div>
        </div>
      </div>

      {/* Features */}
      <div id="features" className="py-16 bg-gray-50 overflow-hidden lg:py-24">
        <div className="relative max-w-xl mx-auto px-4 sm:px-6 lg:px-8 lg:max-w-7xl">
          <div className="relative">
            <h2 className="text-center text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              هر آنچه برای خانواده نیاز دارید
            </h2>
          </div>

          <div className="relative mt-12 lg:mt-24 lg:grid lg:grid-cols-3 lg:gap-8">
            {siteConfig.features.map((feature, idx) => {
              const Icon = iconMap[feature.icon] || Zap;
              return (
                <div key={idx} className="mt-10 lg:mt-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-indigo-500 text-white mx-auto mb-4">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 text-center">{feature.title}</h3>
                  <p className="mt-2 text-base text-gray-500 text-center">
                    {feature.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pricing */}
      <div className="bg-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <h2 className="text-3xl font-extrabold text-gray-900 text-center mb-12">پلن‌های اشتراک</h2>
           <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:max-w-4xl lg:mx-auto">
             {(siteConfig.plans || []).map((plan, idx) => (
               <div key={idx} className="bg-gray-50 rounded-2xl shadow-sm border border-gray-200 p-8 hover:shadow-lg transition-shadow">
                 <h3 className="text-xl font-semibold text-gray-900 text-center">{plan.title}</h3>
                 <p className="mt-4 text-center text-4xl font-extrabold text-gray-900">{plan.price}</p>
                 <ul className="mt-8 space-y-4">
                   {plan.features.map((feat, i) => (
                     <li key={i} className="flex items-center">
                       <CheckCircle className="flex-shrink-0 h-5 w-5 text-green-500 ml-2" />
                       <span className="text-gray-600">{feat}</span>
                     </li>
                   ))}
                 </ul>
                 <Link to="/register" className="mt-8 block w-full bg-indigo-600 border border-transparent rounded-md py-3 text-sm font-semibold text-white text-center hover:bg-indigo-700">
                   انتخاب پلن
                 </Link>
               </div>
             ))}
             {(!siteConfig.plans || siteConfig.plans.length === 0) && (
               <div className="col-span-full text-center text-gray-500">
                 در حال حاضر پلن اشتراکی تعریف نشده است.
               </div>
             )}
           </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
           <div>
             <h3 className="text-2xl font-bold mb-4">همگام</h3>
             <p className="text-gray-400 text-sm">سیستم جامع مدیریت هوشمند خانواده</p>
           </div>
           <div>
             <h4 className="font-bold mb-4">لینک‌های مفید</h4>
             <ul className="space-y-2 text-gray-400 text-sm">
               <li><Link to="/login" className="hover:text-white">ورود</Link></li>
               <li><Link to="/register" className="hover:text-white">ثبت نام</Link></li>
             </ul>
           </div>
           <div>
             <h4 className="font-bold mb-4">تماس با ما</h4>
             <p className="text-gray-400 text-sm">support@hamgam.app</p>
           </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 mt-8 pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
          © ۱۴۰۳ تمامی حقوق محفوظ است.
        </div>
      </footer>
    </div>
  );
};