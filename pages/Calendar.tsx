import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ChevronLeft, ChevronRight, Plus, X, Trash2 } from 'lucide-react';

const WEEKDAYS = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'];

export const Calendar = () => {
  const { events, addEvent, deleteEvent, tasks } = useApp();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showModal, setShowModal] = useState(false);
  
  const [eventTitle, setEventTitle] = useState('');
  const [eventType, setEventType] = useState<'activity' | 'appointment' | 'birthday'>('activity');

  const getDaysInMonth = (date: Date) => {
    // Simple approximation for Gregorian, in real app better use date-fns-jalali
    const year = date.getFullYear();
    const month = date.getMonth();
    const days = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay(); // 0 is Sunday
    
    // Adjust for Persian week start (Saturday)
    // Sunday (0) -> 1, Monday (1) -> 2, ... Saturday (6) -> 0
    const startOffset = (firstDay + 1) % 7; 
    
    return { days, startOffset };
  };

  const { days, startOffset } = getDaysInMonth(currentDate);

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleDayClick = (day: number) => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    setSelectedDate(newDate);
    setShowModal(true);
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !eventTitle) return;

    addEvent({
      title: eventTitle,
      date: selectedDate.toISOString(),
      type: eventType
    });
    setEventTitle('');
    setShowModal(false);
  };

  const renderDays = () => {
    const dayElements = [];
    
    // Empty cells
    for (let i = 0; i < startOffset; i++) {
      dayElements.push(<div key={`empty-${i}`} className="h-24 md:h-32 bg-gray-50 border border-gray-100"></div>);
    }

    // Days
    for (let i = 1; i <= days; i++) {
      const dateStr = new Date(currentDate.getFullYear(), currentDate.getMonth(), i).toISOString().split('T')[0];
      const dayEvents = events.filter(e => e.date.startsWith(dateStr));
      const dayTasks = tasks.filter(t => t.dueDate.startsWith(dateStr) && t.status !== 'completed');
      
      const isToday = new Date().toISOString().split('T')[0] === dateStr;

      dayElements.push(
        <div 
          key={i} 
          onClick={() => handleDayClick(i)}
          className={`h-24 md:h-32 border border-gray-100 p-2 relative hover:bg-gray-50 transition-colors cursor-pointer group overflow-hidden ${isToday ? 'bg-indigo-50 ring-1 ring-inset ring-indigo-200' : 'bg-white'}`}
        >
          <span className={`text-sm font-medium ${isToday ? 'text-indigo-700 font-bold' : 'text-gray-700'}`}>{i}</span>
          
          <div className="mt-1 space-y-1 overflow-y-auto max-h-[calc(100%-24px)] custom-scrollbar">
            {dayEvents.map(ev => (
              <div key={ev.id} className={`text-[10px] px-1.5 py-0.5 rounded truncate text-white ${
                ev.type === 'birthday' ? 'bg-pink-500' : 
                ev.type === 'appointment' ? 'bg-blue-500' : 'bg-green-500'
              }`}>
                {ev.title}
              </div>
            ))}
            {dayTasks.map(t => (
               <div key={t.id} className="text-[10px] px-1.5 py-0.5 rounded truncate bg-gray-200 text-gray-700 border border-gray-300">
                  وظیفه: {t.title}
               </div>
            ))}
          </div>
          
          <button className="absolute bottom-1 left-1 p-1 bg-indigo-100 text-indigo-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
            <Plus className="w-3 h-3" />
          </button>
        </div>
      );
    }
    return dayElements;
  };

  const getMonthName = (date: Date) => {
      // Simplified mapping, ideally use Intl.DateTimeFormat with 'fa-IR'
      return date.toLocaleDateString('fa-IR', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">تقویم خانواده</h1>
        <div className="flex items-center bg-white rounded-lg shadow-sm border border-gray-200 p-1">
            <button onClick={prevMonth} className="p-2 hover:bg-gray-100 rounded-lg">
                <ChevronRight className="w-5 h-5 text-gray-600" />
            </button>
            <span className="px-4 font-bold text-gray-800 w-40 text-center select-none">
                {getMonthName(currentDate)}
            </span>
            <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-lg">
                <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
            {WEEKDAYS.map(d => (
                <div key={d} className="py-3 text-center text-sm font-semibold text-gray-600">
                    {d}
                </div>
            ))}
        </div>
        {/* Grid */}
        <div className="grid grid-cols-7" dir="rtl">
            {renderDays()}
        </div>
      </div>

      {/* Add/View Modal */}
      {showModal && selectedDate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl animate-fade-in">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-gray-900">
                        رویدادهای {selectedDate.toLocaleDateString('fa-IR')}
                    </h3>
                    <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* List existing */}
                <div className="space-y-2 mb-6 max-h-40 overflow-y-auto">
                    {events.filter(e => e.date.startsWith(selectedDate.toISOString().split('T')[0])).map(ev => (
                        <div key={ev.id} className="flex justify-between items-center p-2 bg-gray-50 rounded-lg">
                            <span className="text-sm">{ev.title}</span>
                            <button onClick={() => deleteEvent(ev.id)} className="text-red-400 hover:text-red-600">
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                    {events.filter(e => e.date.startsWith(selectedDate.toISOString().split('T')[0])).length === 0 && (
                        <p className="text-sm text-gray-400 text-center">هیچ رویدادی ثبت نشده است.</p>
                    )}
                </div>

                <form onSubmit={handleAddEvent} className="space-y-4 pt-4 border-t border-gray-100">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">عنوان رویداد جدید</label>
                        <input 
                            value={eventTitle}
                            onChange={e => setEventTitle(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="مثلاً: جشن تولد"
                            autoFocus
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">نوع</label>
                        <select 
                            value={eventType}
                            onChange={e => setEventType(e.target.value as any)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="activity">فعالیت / تفریح</option>
                            <option value="appointment">قرار ملاقات / پزشکی</option>
                            <option value="birthday">تولد / جشن</option>
                        </select>
                    </div>
                    <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors">
                        افزودن رویداد
                    </button>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};