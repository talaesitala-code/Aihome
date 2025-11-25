
import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { User, SubscriptionPlan, PaymentGateway } from '../types';
import { Users, Layout, Save, LogOut, Shield, Bell, BarChart3, Edit, CreditCard, Trash2, Plus, Wallet } from 'lucide-react';

export const SuperAdmin = () => {
  const { getAllFamilies, updateSiteConfig, siteConfig, logout, announcements, addAnnouncement, deleteAnnouncement, getSystemStats, updateFamily, setFamilySubscription } = useApp();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'families' | 'cms' | 'announcements'>('dashboard');
  
  // CMS State
  const [configForm, setConfigForm] = useState(siteConfig);
  
  // Update configForm when siteConfig changes
  useEffect(() => {
    setConfigForm(siteConfig);
  }, [siteConfig]);
  
  // Announcement State
  const [annTitle, setAnnTitle] = useState('');
  const [annMsg, setAnnMsg] = useState('');
  const [annType, setAnnType] = useState<'info'|'warning'|'success'|'alert'>('info');

  // Edit Family Modal
  const [editingFamily, setEditingFamily] = useState<User | null>(null);
  const [editName, setEditName] = useState('');
  const [editFamilyName, setEditFamilyName] = useState('');
  const [resetPass, setResetPass] = useState('');

  // Subscription Modal
  const [subModalUser, setSubModalUser] = useState<User | null>(null);
  const [subDate, setSubDate] = useState('');
  const [selectedPlanId, setSelectedPlanId] = useState('');

  // Local state for families list to support refreshing
  const [families, setFamilies] = useState<User[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const stats = getSystemStats();

  // Load families on mount and refresh
  useEffect(() => {
    setFamilies(getAllFamilies());
  }, [getAllFamilies, refreshTrigger, activeTab]);

  // --- Handlers ---

  const handleSaveConfig = () => {
    updateSiteConfig(configForm);
    alert('تنظیمات سایت با موفقیت ذخیره شد.');
  };

  const handleAddAnnouncement = (e: React.FormEvent) => {
      e.preventDefault();
      if(annTitle && annMsg) {
          addAnnouncement(annTitle, annMsg, annType);
          setAnnTitle('');
          setAnnMsg('');
      }
  };

  const openEditFamily = (user: User) => {
      setEditingFamily(user);
      setEditName(user.name);
      setEditFamilyName(user.familyName || '');
      setResetPass('');
  };

  const handleSaveFamily = () => {
      if(!editingFamily) return;
      const updates: any = {
          name: editName,
          familyName: editFamilyName
      };
      if(resetPass) {
          updates.password = resetPass; 
      }
      updateFamily(editingFamily.id, updates);
      setEditingFamily(null);
      setRefreshTrigger(prev => prev + 1);
      alert('اطلاعات خانواده بروزرسانی شد.');
  };

  // Subscription Logic
  const openSubModal = (user: User) => {
      setSubModalUser(user);
      const userPlan = user.planId || 'free';
      // Ensure the plan exists in current config, otherwise default to free or first available
      const planExists = (configForm.plans || []).some(p => p.id === userPlan);
      setSelectedPlanId(planExists ? userPlan : 'free');
      
      // Format date for input type="date"
      if (user.subscriptionEndDate) {
          const d = new Date(user.subscriptionEndDate);
          setSubDate(d.toISOString().split('T')[0]);
      } else {
          setSubDate('');
      }
  };

  const handleSaveSubscription = () => {
      if (!subModalUser) return;
      
      let finalDate = null;
      if (subDate) {
          // Set to end of the selected day to avoid early expiration
          const d = new Date(subDate);
          d.setHours(23, 59, 59, 999);
          finalDate = d.toISOString();
      }
      
      setFamilySubscription(subModalUser.id, finalDate, selectedPlanId);
      setSubModalUser(null);
      setRefreshTrigger(prev => prev + 1);
      alert('اشتراک کاربر با موفقیت بروزرسانی شد.');
  };

  const handleQuickAddDays = (days: number) => {
      if (!subModalUser) return;
      const current = subModalUser.subscriptionEndDate ? new Date(subModalUser.subscriptionEndDate) : new Date();
      // If expired, start from today
      const base = current > new Date() ? current : new Date();
      base.setDate(base.getDate() + days);
      setSubDate(base.toISOString().split('T')[0]);
  };

  const handleRevokeSubscription = () => {
      if(window.confirm('آیا مطمئن هستید؟ اشتراک این خانواده حذف خواهد شد.')) {
        if(!subModalUser) return;
        setFamilySubscription(subModalUser.id, null, 'free'); // Revert to free/null
        setSubModalUser(null);
        setRefreshTrigger(prev => prev + 1);
      }
  };

  // Pricing Plan Logic
  const addPricingPlan = () => {
      const newPlan: SubscriptionPlan = { 
          id: Math.random().toString(36).substr(2, 6),
          title: 'پلن جدید', 
          price: '۰ تومان', 
          priceValue: 0,
          durationDays: 30,
          features: ['ویژگی ۱'],
          limits: {
            maxMembers: 3,
            maxTasks: 50,
            maxTransactions: 50,
            maxProjects: 1,
            aiAccess: false
          }
      };
      setConfigForm({ ...configForm, plans: [...(configForm.plans || []), newPlan] });
  };

  const removePricingPlan = (index: number) => {
      const newPlans = (configForm.plans || []).filter((_, i) => i !== index);
      setConfigForm({ ...configForm, plans: newPlans });
  };

  const updatePlanField = (index: number, field: keyof SubscriptionPlan, value: any) => {
      const newPlans = [...(configForm.plans || [])];
      if (newPlans[index]) {
          if (field === 'features') {
              // Expecting value to be a string joined by newline
              newPlans[index] = { ...newPlans[index], features: value.split('\n') };
          } else {
              newPlans[index] = { ...newPlans[index], [field]: value };
          }
          setConfigForm({ ...configForm, plans: newPlans });
      }
  };

  const updatePlanLimit = (index: number, limitKey: keyof SubscriptionPlan['limits'], value: any) => {
    const newPlans = [...(configForm.plans || [])];
    if (newPlans[index]) {
        const newLimits = { ...newPlans[index].limits, [limitKey]: value };
        newPlans[index] = { ...newPlans[index], limits: newLimits };
        setConfigForm({ ...configForm, plans: newPlans });
    }
  };

  // Gateway Logic
  const updateGateway = (slug: string, field: keyof PaymentGateway, value: any) => {
      const newGateways = (configForm.paymentGateways || []).map(g => {
          if (g.slug === slug) {
              return { ...g, [field]: value };
          }
          return g;
      });
      setConfigForm({ ...configForm, paymentGateways: newGateways });
  };

  const calculateDaysLeft = (dateStr?: string) => {
    if (!dateStr) return 0;
    const end = new Date(dateStr);
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 3600 * 24));
  };

  const getTypeStyles = (type: string) => {
    switch(type) {
        case 'warning': return 'bg-yellow-100 text-yellow-700';
        case 'alert': return 'bg-red-100 text-red-700';
        case 'info': return 'bg-blue-100 text-blue-700';
        case 'success': return 'bg-green-100 text-green-700';
        default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex font-sans" dir="rtl">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex-shrink-0 flex flex-col">
        <div className="p-6 text-2xl font-bold border-b border-gray-800 flex items-center gap-2">
            <Shield className="w-8 h-8 text-indigo-500" />
            <span>پنل مدیریت</span>
        </div>
        <nav className="p-4 space-y-2 flex-1">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-indigo-600' : 'hover:bg-gray-800'}`}
          >
            <BarChart3 className="w-5 h-5 ml-3" />
            داشبورد و آمار
          </button>
          <button 
            onClick={() => setActiveTab('families')}
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${activeTab === 'families' ? 'bg-indigo-600' : 'hover:bg-gray-800'}`}
          >
            <Users className="w-5 h-5 ml-3" />
            مدیریت خانواده‌ها
          </button>
          <button 
            onClick={() => setActiveTab('cms')}
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${activeTab === 'cms' ? 'bg-indigo-600' : 'hover:bg-gray-800'}`}
          >
            <Layout className="w-5 h-5 ml-3" />
            مدیریت محتوا و اشتراک
          </button>
          <button 
            onClick={() => setActiveTab('announcements')}
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${activeTab === 'announcements' ? 'bg-indigo-600' : 'hover:bg-gray-800'}`}
          >
            <Bell className="w-5 h-5 ml-3" />
            اطلاعیه‌ها
          </button>
        </nav>
        <div className="p-4 border-t border-gray-800">
            <button 
                onClick={logout}
                className="w-full flex items-center px-4 py-3 rounded-lg hover:bg-red-900 text-red-200"
            >
                <LogOut className="w-5 h-5 ml-3" />
                خروج از سیستم
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'dashboard' && (
            <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800">نمای کلی سیستم</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-gray-500 text-sm">تعداد خانواده‌ها</p>
                                <h3 className="text-3xl font-bold text-gray-900 mt-2">{stats.familiesCount}</h3>
                            </div>
                            <div className="p-3 bg-indigo-50 rounded-lg">
                                <Users className="w-6 h-6 text-indigo-600" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-gray-500 text-sm">کل کاربران</p>
                                <h3 className="text-3xl font-bold text-gray-900 mt-2">{stats.usersCount}</h3>
                            </div>
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <Users className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-gray-500 text-sm">تراکنش‌های ثبت شده</p>
                                <h3 className="text-3xl font-bold text-gray-900 mt-2">{stats.totalTransactions}</h3>
                            </div>
                            <div className="p-3 bg-green-50 rounded-lg">
                                <Layout className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-gray-500 text-sm">وظایف ایجاد شده</p>
                                <h3 className="text-3xl font-bold text-gray-900 mt-2">{stats.totalTasks}</h3>
                            </div>
                            <div className="p-3 bg-orange-50 rounded-lg">
                                <Layout className="w-6 h-6 text-orange-600" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {activeTab === 'families' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">لیست خانواده‌های ثبت‌نام شده</h2>
              <div className="bg-gray-100 px-4 py-2 rounded-lg text-sm text-gray-500">
                تعداد کل: {families.length}
              </div>
            </div>
            <table className="w-full text-right">
              <thead className="bg-gray-50 text-gray-500 text-sm">
                <tr>
                  <th className="px-6 py-4">نام خانواده</th>
                  <th className="px-6 py-4">سرپرست</th>
                  <th className="px-6 py-4">ایمیل</th>
                  <th className="px-6 py-4">پلن فعال</th>
                  <th className="px-6 py-4">وضعیت اشتراک</th>
                  <th className="px-6 py-4">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {families.map(f => {
                  const daysLeft = calculateDaysLeft(f.subscriptionEndDate);
                  const isExpired = daysLeft <= 0;
                  const activePlan = (configForm.plans || []).find(p => p.id === f.planId)?.title || 'نامشخص/رایگان';
                  
                  return (
                    <tr key={f.id} className="hover:bg-gray-50 group">
                      <td className="px-6 py-4 font-bold">{f.familyName || 'نامشخص'}</td>
                      <td className="px-6 py-4 flex items-center">
                        <img src={f.avatar} className="w-8 h-8 rounded-full ml-2" alt=""/>
                        {f.name}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{f.email}</td>
                      <td className="px-6 py-4 text-sm text-indigo-600 font-medium">{activePlan}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs ${!isExpired ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {!isExpired ? `${daysLeft} روز مانده` : 'منقضی/رایگان'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                            <button 
                                onClick={() => openSubModal(f)}
                                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors flex items-center gap-1 ${!isExpired ? 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100' : 'text-gray-500 bg-gray-100 hover:bg-gray-200'}`}
                                title="مدیریت اشتراک"
                            >
                                <CreditCard className="w-4 h-4" />
                                اشتراک
                            </button>
                            <button
                                onClick={() => openEditFamily(f)}
                                className="text-gray-500 hover:bg-gray-100 px-3 py-1 rounded-lg text-sm font-medium transition-colors"
                                title="ویرایش اطلاعات"
                            >
                                <Edit className="w-4 h-4" />
                            </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'cms' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 max-w-5xl mx-auto space-y-12">
            
            {/* General Config */}
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 border-b pb-2 flex items-center">
                  <Layout className="w-5 h-5 ml-2 text-indigo-600" />
                  تنظیمات عمومی سایت
              </h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">عنوان اصلی (Hero Title)</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={configForm.heroTitle}
                  onChange={e => setConfigForm({...configForm, heroTitle: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">توضیحات زیر عنوان</label>
                <textarea 
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none h-24"
                  value={configForm.heroSubtitle}
                  onChange={e => setConfigForm({...configForm, heroSubtitle: e.target.value})}
                />
              </div>
            </div>

            {/* Payment Gateways */}
            <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900 border-b pb-2 flex items-center">
                    <Wallet className="w-5 h-5 ml-2 text-indigo-600" />
                    تنظیمات درگاه پرداخت
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {(configForm.paymentGateways || []).map((gateway) => (
                        <div key={gateway.slug} className={`border rounded-xl p-5 ${gateway.isActive ? 'bg-indigo-50 border-indigo-200' : 'bg-gray-50 border-gray-200'} transition-colors`}>
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-gray-800">{gateway.title}</h3>
                                <div className="flex items-center">
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            className="sr-only peer"
                                            checked={gateway.isActive}
                                            onChange={(e) => updateGateway(gateway.slug, 'isActive', e.target.checked)}
                                        />
                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                                    </label>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">کد مرچنت (Merchant ID)</label>
                                <input 
                                    type="text"
                                    className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm bg-white"
                                    placeholder="کد درگاه..."
                                    value={gateway.merchantId}
                                    onChange={(e) => updateGateway(gateway.slug, 'merchantId', e.target.value)}
                                    dir="ltr"
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Subscription Plans Config */}
            <div className="space-y-6">
                <div className="flex justify-between items-center border-b pb-2">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center">
                        <CreditCard className="w-5 h-5 ml-2 text-green-600" />
                        مدیریت پلن‌های اشتراک و محدودیت‌ها
                    </h2>
                    <button onClick={addPricingPlan} className="text-sm bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 flex items-center">
                        <Plus className="w-4 h-4 ml-1" />
                        افزودن پلن جدید
                    </button>
                </div>
                
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    {(configForm.plans || []).map((plan, idx) => (
                        <div key={idx} className="border border-gray-200 rounded-xl p-5 bg-gray-50 relative group">
                            <button 
                                onClick={() => removePricingPlan(idx)}
                                className="absolute top-2 left-2 text-red-400 hover:text-red-600 hover:bg-red-50 p-1 rounded transition-colors"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                            
                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div className="col-span-2">
                                    <label className="text-xs text-gray-500 block mb-1">عنوان پلن</label>
                                    <input 
                                        value={plan.title}
                                        onChange={(e) => updatePlanField(idx, 'title', e.target.value)}
                                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 block mb-1">قیمت نمایشی</label>
                                    <input 
                                        value={plan.price}
                                        onChange={(e) => updatePlanField(idx, 'price', e.target.value)}
                                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 block mb-1">قیمت (تومان)</label>
                                    <input 
                                        type="number"
                                        value={plan.priceValue}
                                        onChange={(e) => updatePlanField(idx, 'priceValue', Number(e.target.value))}
                                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="bg-white p-3 rounded border border-gray-200 mb-4">
                                <h4 className="text-xs font-bold text-gray-700 mb-2 border-b pb-1">محدودیت‌ها (عدد ۱- برای نامحدود)</h4>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-[10px] text-gray-500 block">حداکثر اعضا</label>
                                        <input 
                                            type="number"
                                            value={plan.limits.maxMembers}
                                            onChange={(e) => updatePlanLimit(idx, 'maxMembers', Number(e.target.value))}
                                            className="w-full border border-gray-300 rounded px-1 py-0.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] text-gray-500 block">حداکثر تراکنش</label>
                                        <input 
                                            type="number"
                                            value={plan.limits.maxTransactions}
                                            onChange={(e) => updatePlanLimit(idx, 'maxTransactions', Number(e.target.value))}
                                            className="w-full border border-gray-300 rounded px-1 py-0.5 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] text-gray-500 block">حداکثر وظایف</label>
                                        <input 
                                            type="number"
                                            value={plan.limits.maxTasks}
                                            onChange={(e) => updatePlanLimit(idx, 'maxTasks', Number(e.target.value))}
                                            className="w-full border border-gray-300 rounded px-1 py-0.5 text-sm"
                                        />
                                    </div>
                                    <div className="flex items-center pt-3">
                                        <input 
                                            type="checkbox"
                                            checked={plan.limits.aiAccess}
                                            onChange={(e) => updatePlanLimit(idx, 'aiAccess', e.target.checked)}
                                            className="ml-2"
                                            id={`ai-${idx}`}
                                        />
                                        <label htmlFor={`ai-${idx}`} className="text-xs text-gray-700 cursor-pointer">دسترسی هوش مصنوعی</label>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs text-gray-500 block mb-1">ویژگی‌های نمایشی (هر خط یک ویژگی)</label>
                                <textarea 
                                    value={plan.features.join('\n')}
                                    onChange={(e) => updatePlanField(idx, 'features', e.target.value)}
                                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm h-20"
                                />
                            </div>
                        </div>
                    ))}
                    {(!configForm.plans || configForm.plans.length === 0) && (
                        <p className="text-gray-400 text-sm col-span-2 text-center py-4">هیچ پلن اشتراکی تعریف نشده است.</p>
                    )}
                </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-100">
                <button 
                  onClick={handleSaveConfig}
                  className="bg-indigo-600 text-white px-8 py-3 rounded-xl hover:bg-indigo-700 flex items-center font-bold shadow-lg shadow-indigo-200"
                >
                  <Save className="w-5 h-5 ml-2" />
                  ذخیره تمام تنظیمات
                </button>
            </div>
          </div>
        )}

        {activeTab === 'announcements' && (
            <div className="space-y-6 max-w-4xl mx-auto">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <h3 className="text-lg font-bold mb-4">ارسال اطلاعیه جدید</h3>
                    <form onSubmit={handleAddAnnouncement} className="space-y-4">
                        <div>
                            <input 
                                className="w-full border border-gray-300 rounded-lg px-4 py-2"
                                placeholder="عنوان اطلاعیه"
                                value={annTitle}
                                onChange={e => setAnnTitle(e.target.value)}
                            />
                        </div>
                        <div>
                            <textarea 
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 h-24"
                                placeholder="متن پیام..."
                                value={annMsg}
                                onChange={e => setAnnMsg(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-4">
                            <select 
                                value={annType}
                                onChange={e => setAnnType(e.target.value as any)}
                                className="border border-gray-300 rounded-lg px-4 py-2"
                            >
                                <option value="info">اطلاع‌رسانی (آبی)</option>
                                <option value="warning">هشدار (زرد)</option>
                                <option value="success">موفقیت (سبز)</option>
                                <option value="alert">خطر (قرمز)</option>
                            </select>
                            <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700">
                                ارسال
                            </button>
                        </div>
                    </form>
                </div>

                <div className="space-y-4">
                    <h3 className="text-lg font-bold">اطلاعیه‌های فعال</h3>
                    {announcements.map(ann => (
                        <div key={ann.id} className={`p-4 rounded-xl border flex justify-between items-center ${getTypeStyles(ann.type)}`}>
                            <div>
                                <h4 className="font-bold">{ann.title}</h4>
                                <p className="text-sm opacity-90">{ann.message}</p>
                                <span className="text-xs opacity-75 mt-1 block">
                                    {new Date(ann.date).toLocaleDateString('fa-IR')}
                                </span>
                            </div>
                            <button onClick={() => deleteAnnouncement(ann.id)} className="text-red-500 hover:bg-white/50 p-2 rounded-lg transition-colors">
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </div>
                    ))}
                    {announcements.length === 0 && <p className="text-gray-400">هیچ اطلاعیه‌ای وجود ندارد.</p>}
                </div>
            </div>
        )}
      </main>

      {/* Edit Family Modal */}
      {editingFamily && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
                  <h3 className="text-lg font-bold mb-4">ویرایش اطلاعات خانواده</h3>
                  <div className="space-y-4">
                      <div>
                          <label className="block text-sm font-medium mb-1">نام خانواده</label>
                          <input 
                              value={editFamilyName}
                              onChange={e => setEditFamilyName(e.target.value)}
                              className="w-full border rounded-lg px-3 py-2"
                          />
                      </div>
                      <div>
                          <label className="block text-sm font-medium mb-1">نام سرپرست</label>
                          <input 
                              value={editName}
                              onChange={e => setEditName(e.target.value)}
                              className="w-full border rounded-lg px-3 py-2"
                          />
                      </div>
                      <div>
                          <label className="block text-sm font-medium mb-1">تغییر رمز عبور (اختیاری)</label>
                          <input 
                              value={resetPass}
                              onChange={e => setResetPass(e.target.value)}
                              placeholder="رمز عبور جدید..."
                              className="w-full border rounded-lg px-3 py-2"
                          />
                      </div>
                      <div className="flex gap-2 pt-4">
                          <button onClick={() => setEditingFamily(null)} className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg">انصراف</button>
                          <button onClick={handleSaveFamily} className="flex-1 bg-indigo-600 text-white py-2 rounded-lg">ذخیره</button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Subscription Modal */}
      {subModalUser && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-indigo-600" />
                      مدیریت اشتراک
                  </h3>
                  <div className="bg-gray-50 p-3 rounded-lg mb-4 text-sm text-gray-600">
                      کاربر: <strong>{subModalUser.name}</strong> ({subModalUser.familyName})
                  </div>
                  
                  <div className="space-y-4">
                      <div>
                          <label className="block text-sm font-medium mb-1">طرح اشتراکی</label>
                          <select
                              value={selectedPlanId}
                              onChange={e => setSelectedPlanId(e.target.value)}
                              className="w-full border rounded-lg px-3 py-2 bg-white"
                          >
                               {(configForm.plans || []).map(p => (
                                   <option key={p.id} value={p.id}>{p.title} - {p.price}</option>
                               ))}
                          </select>
                      </div>

                      <div>
                          <label className="block text-sm font-medium mb-1">تاریخ انقضا</label>
                          <input 
                              type="date"
                              value={subDate}
                              onChange={e => setSubDate(e.target.value)}
                              className="w-full border rounded-lg px-3 py-2"
                          />
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                          <button onClick={() => handleQuickAddDays(30)} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded">+۳۰ روز</button>
                          <button onClick={() => handleQuickAddDays(90)} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded">+۳ ماه</button>
                          <button onClick={() => handleQuickAddDays(365)} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded">+۱ سال</button>
                      </div>

                      <div className="pt-4 flex flex-col gap-2">
                           <button onClick={handleSaveSubscription} className="w-full bg-indigo-600 text-white py-2 rounded-lg font-bold">
                               بروزرسانی اشتراک
                           </button>
                           <button onClick={handleRevokeSubscription} className="w-full border border-red-200 text-red-600 py-2 rounded-lg font-medium hover:bg-red-50">
                               حذف اشتراک (تبدیل به رایگان)
                           </button>
                           <button onClick={() => setSubModalUser(null)} className="w-full text-gray-500 py-2 text-sm">
                               بستن
                           </button>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
