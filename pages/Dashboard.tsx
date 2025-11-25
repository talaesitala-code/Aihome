import React from 'react';
import { useApp } from '../context/AppContext';
import { TrendingUp, CheckCircle, AlertCircle, Calendar } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export const Dashboard = () => {
  const { currentUser, tasks, transactions, events, projects } = useApp();

  const pendingTasks = tasks.filter(t => t.status !== 'completed').length;
  const myPendingTasks = tasks.filter(t => t.status !== 'completed' && t.assigneeId === currentUser.id).length;
  const activeProjects = projects.filter(p => p.status === 'active').length;
  
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const balance = totalIncome - totalExpense;

  const chartData = [
    { name: 'درآمد', value: totalIncome },
    { name: 'هزینه', value: totalExpense },
  ];
  const COLORS = ['#10b981', '#ef4444'];

  const formatter = new Intl.NumberFormat('fa-IR');
  const dateFormatter = new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric' });

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">سلام {currentUser.name} عزیز! 👋</h1>
        <p className="text-gray-500 mt-2">خلاصه وضعیت امروز خانواده شما.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">موجودی صندوق</h3>
            <div className="p-2 bg-green-50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
          </div>
          <p className={`text-2xl font-bold ${balance >= 0 ? 'text-gray-900' : 'text-red-600'}`} dir="ltr">
            {formatter.format(balance)} <span className="text-sm text-gray-500">تومان</span>
          </p>
          <p className="text-xs text-gray-400 mt-1">در این ماه</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">کارهای من</h3>
            <div className="p-2 bg-blue-50 rounded-lg">
              <CheckCircle className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{formatter.format(myPendingTasks)}</p>
          <p className="text-xs text-gray-400 mt-1">وظایف باقی‌مانده شما</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">کل وظایف</h3>
            <div className="p-2 bg-orange-50 rounded-lg">
              <AlertCircle className="w-5 h-5 text-orange-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{formatter.format(pendingTasks)}</p>
          <p className="text-xs text-gray-400 mt-1">مجموع کارهای باقی‌مانده</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">پروژه‌های فعال</h3>
            <div className="p-2 bg-purple-50 rounded-lg">
              <Calendar className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{formatter.format(activeProjects)}</p>
          <p className="text-xs text-gray-400 mt-1">اهداف در جریان</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Events */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4">رویدادهای پیش‌رو</h3>
          <div className="space-y-4">
            {events.map(event => (
              <div key={event.id} className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors border border-gray-100">
                <div className="flex-shrink-0 w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold flex-col leading-none">
                  <span className="text-xs">{new Date(event.date).toLocaleDateString('fa-IR', {month: 'short'})}</span>
                  <span className="text-lg mt-1">{new Date(event.date).toLocaleDateString('fa-IR', {day: 'numeric'})}</span>
                </div>
                <div className="mr-4">
                  <h4 className="font-medium text-gray-900">{event.title}</h4>
                  <p className="text-sm text-gray-500 capitalize">{
                      event.type === 'birthday' ? 'تولد' : 
                      event.type === 'appointment' ? 'قرار ملاقات' : 'فعالیت'
                  }</p>
                </div>
              </div>
            ))}
            {events.length === 0 && <p className="text-gray-400 text-sm">رویدادی وجود ندارد.</p>}
          </div>
        </div>

        {/* Quick Finance Overview */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col">
          <h3 className="text-lg font-bold text-gray-900 mb-4">نمودار دخل و خرج</h3>
          <div className="flex-1 min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatter.format(Number(value)) + ' تومان'} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-4">
             <div className="flex items-center text-sm text-gray-600">
                <div className="w-3 h-3 rounded-full bg-emerald-500 ml-2"></div>
                درآمد
             </div>
             <div className="flex items-center text-sm text-gray-600">
                <div className="w-3 h-3 rounded-full bg-red-500 ml-2"></div>
                هزینه
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};