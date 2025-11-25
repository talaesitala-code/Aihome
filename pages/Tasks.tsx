import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, Circle, Clock, Plus, User as UserIcon, Calendar, Folder, Trash2, Flag } from 'lucide-react';

export const Tasks = () => {
  const { tasks, addTask, toggleTaskStatus, deleteTask, familyMembers, projects, addProject, deleteProject } = useApp();
  const [activeTab, setActiveTab] = useState<'tasks' | 'projects'>('tasks');
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [showModal, setShowModal] = useState(false);
  
  // New Task/Project State
  const [newItemTitle, setNewItemTitle] = useState('');
  const [assignee, setAssignee] = useState(familyMembers[0]?.id || '');
  const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high'>('medium'); // State for priority
  const [projectDesc, setProjectDesc] = useState('');

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if(!newItemTitle) return;

    if (activeTab === 'tasks') {
        addTask({
            title: newItemTitle,
            assigneeId: assignee,
            dueDate: new Date().toISOString().split('T')[0],
            status: 'pending',
            priority: newPriority // Use selected priority
        });
    } else {
        addProject({
            title: newItemTitle,
            description: projectDesc,
            dueDate: new Date().toISOString().split('T')[0],
        });
        setProjectDesc('');
    }
    setNewItemTitle('');
    setNewPriority('medium'); // Reset priority
    setShowModal(false);
  };

  const filteredTasks = tasks.filter(t => {
    if (filter === 'all') return true;
    return t.status === filter;
  });

  const priorityConfig = {
    low: { label: 'کم', color: 'bg-gray-100 text-gray-600 border-gray-200' },
    medium: { label: 'متوسط', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
    high: { label: 'زیاد', color: 'bg-red-50 text-red-700 border-red-200' }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">
            {activeTab === 'tasks' ? 'وظایف روزانه' : 'پروژه‌های خانوادگی'}
        </h1>
        <button 
            onClick={() => setShowModal(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center shadow-sm"
        >
          <Plus className="w-4 h-4 ml-2" />
          {activeTab === 'tasks' ? 'وظیفه جدید' : 'پروژه جدید'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button 
            className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${activeTab === 'tasks' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('tasks')}
        >
            کارهای روزمره
        </button>
        <button 
            className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${activeTab === 'projects' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('projects')}
        >
            پروژه‌ها و اهداف
        </button>
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm animate-fade-in mb-4">
             <form onSubmit={handleAddItem} className="space-y-4">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input 
                        className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                        placeholder={activeTab === 'tasks' ? "عنوان کار..." : "عنوان پروژه..."}
                        value={newItemTitle}
                        onChange={e => setNewItemTitle(e.target.value)}
                    />
                    {activeTab === 'tasks' ? (
                        <div className="flex gap-2">
                            <select 
                                className="border border-gray-300 rounded-lg px-3 py-2 flex-1 outline-none focus:ring-2 focus:ring-indigo-500"
                                value={assignee}
                                onChange={e => setAssignee(e.target.value)}
                            >
                                {familyMembers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                            </select>
                            <select
                                className="border border-gray-300 rounded-lg px-3 py-2 w-32 outline-none focus:ring-2 focus:ring-indigo-500"
                                value={newPriority}
                                onChange={e => setNewPriority(e.target.value as any)}
                            >
                                <option value="low">اولویت: کم</option>
                                <option value="medium">اولویت: متوسط</option>
                                <option value="high">اولویت: زیاد</option>
                            </select>
                        </div>
                    ) : (
                        <input 
                            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="توضیحات کوتاه..."
                            value={projectDesc}
                            onChange={e => setProjectDesc(e.target.value)}
                        />
                    )}
                 </div>
                 <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setShowModal(false)} className="text-gray-500 px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors">انصراف</button>
                    <button type="submit" className="bg-gray-900 text-white px-6 py-2 rounded-lg hover:bg-gray-800 transition-colors">افزودن</button>
                 </div>
             </form>
        </div>
      )}

      {activeTab === 'tasks' ? (
          <>
            {/* Filters */}
            <div className="flex space-x-1 space-x-reverse bg-white p-1 rounded-lg border border-gray-200 w-fit">
                {[{key: 'all', label: 'همه'}, {key: 'pending', label: 'انجام نشده'}, {key: 'completed', label: 'تکمیل شده'}].map((f) => (
                <button
                    key={f.key}
                    onClick={() => setFilter(f.key as any)}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    filter === f.key ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                    {f.label}
                </button>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTasks.map(task => {
                const user = familyMembers.find(u => u.id === task.assigneeId);
                const priorityInfo = priorityConfig[task.priority] || priorityConfig['medium'];
                
                return (
                    <div key={task.id} className={`group bg-white p-4 rounded-xl border ${task.status === 'completed' ? 'border-gray-200 opacity-75' : 'border-r-4 border-r-indigo-500 border-y-gray-200 border-l-gray-200'} shadow-sm hover:shadow-md transition-all relative`}>
                    <div className="flex justify-between items-start">
                        <div className="flex-1 ml-2">
                            <div className="flex items-center justify-between mb-1">
                                <span className={`text-[10px] px-1.5 py-0.5 rounded border ${priorityInfo.color}`}>
                                    {priorityInfo.label}
                                </span>
                            </div>
                            <h3 className={`font-medium text-gray-900 ${task.status === 'completed' ? 'line-through text-gray-500' : ''}`}>{task.title}</h3>
                            <div className="flex items-center mt-2 text-xs text-gray-500 space-x-3 space-x-reverse">
                                <div className="flex items-center">
                                    <Clock className="w-3 h-3 ml-1" />
                                    {new Date(task.dueDate).toLocaleDateString('fa-IR')}
                                </div>
                                {user && (
                                    <div className="flex items-center text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                                        <UserIcon className="w-3 h-3 ml-1" />
                                        {user.name}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="flex flex-col gap-2">
                            <button 
                                onClick={() => toggleTaskStatus(task.id)}
                                className={`p-1 rounded-full hover:bg-gray-100 transition-colors ${task.status === 'completed' ? 'text-green-500' : 'text-gray-300'}`}
                            >
                                {task.status === 'completed' ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                            </button>
                             <button 
                                onClick={() => deleteTask(task.id)}
                                className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                    </div>
                );
                })}
                 {filteredTasks.length === 0 && (
                  <div className="col-span-full py-10 text-center text-gray-400">
                      هیچ کاری یافت نشد.
                  </div>
              )}
            </div>
          </>
      ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.map(project => (
                  <div key={project.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm group">
                      <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center">
                              <div className="p-2 bg-purple-100 rounded-lg ml-3">
                                  <Folder className="w-6 h-6 text-purple-600" />
                              </div>
                              <div>
                                  <h3 className="font-bold text-gray-900 text-lg">{project.title}</h3>
                                  <p className="text-sm text-gray-500">{project.description}</p>
                              </div>
                          </div>
                          <div className="flex gap-2">
                            <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full h-fit">
                                فعال
                            </span>
                            <button 
                                onClick={() => deleteProject(project.id)}
                                className="text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                      </div>
                      
                      <div className="mb-4">
                          <div className="flex justify-between text-xs text-gray-500 mb-1">
                              <span>پیشرفت</span>
                              <span>{project.progress}٪</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                              <div className="bg-purple-600 h-2 rounded-full transition-all duration-500" style={{ width: `${project.progress}%` }}></div>
                          </div>
                      </div>

                      <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-gray-100">
                          <div className="flex items-center">
                              <Calendar className="w-4 h-4 ml-1" />
                              مهلت: {new Date(project.dueDate).toLocaleDateString('fa-IR')}
                          </div>
                          <button className="text-indigo-600 hover:text-indigo-800 font-medium">مشاهده جزئیات</button>
                      </div>
                  </div>
              ))}
              {projects.length === 0 && <div className="col-span-full text-center py-10 text-gray-400">هنوز پروژه‌ای تعریف نشده است.</div>}
          </div>
      )}
    </div>
  );
};