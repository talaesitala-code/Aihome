
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppState, User, UserRole, Transaction, Task, ShoppingItem, Event, Project, ChatMessage, SiteConfig, Announcement, SubscriptionPlan, PaymentGateway, DiceGameSession, DiceGameStats } from '../types';

// Helper hook for localStorage persistence with cross-tab sync
function useStickyState<T>(key: string, defaultValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stickyValue = localStorage.getItem(key);
      return stickyValue !== null ? JSON.parse(stickyValue) : defaultValue;
    } catch (e) {
      return defaultValue;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  // Listen for changes from other tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue) {
        try {
            setValue(JSON.parse(e.newValue));
        } catch (error) {
            console.error("Storage update error:", error);
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key]);

  return [value, setValue];
}

const defaultPlans: SubscriptionPlan[] = [
  {
    id: 'free',
    title: 'طرح رایگان',
    price: 'رایگان',
    priceValue: 0,
    durationDays: 30,
    limits: {
      maxMembers: 3,
      maxTransactions: 50,
      maxTasks: 50,
      maxProjects: 1,
      aiAccess: false
    },
    features: ['حداکثر ۳ عضو', '۵۰ تراکنش ماهانه', 'مدیریت وظایف محدود']
  },
  {
    id: 'pro',
    title: 'طرح پیشرفته',
    price: '۹۹,۰۰۰ تومان',
    priceValue: 99000,
    durationDays: 30,
    limits: {
      maxMembers: -1,
      maxTransactions: -1,
      maxTasks: -1,
      maxProjects: -1,
      aiAccess: true
    },
    features: ['اعضای نامحدود', 'تراکنش نامحدود', 'دستیار هوشمند AI', 'مدیریت پروژه‌ها']
  }
];

const defaultPaymentGateways: PaymentGateway[] = [
  { slug: 'zarinpal', title: 'زرین‌پال', isActive: true, merchantId: '' },
  { slug: 'zibal', title: 'زیبال', isActive: false, merchantId: '' },
  { slug: 'paystar', title: 'پی‌اِستار', isActive: false, merchantId: '' },
];

const defaultSiteConfig: SiteConfig = {
  heroTitle: 'مدیریت هوشمند خانواده با همگام',
  heroSubtitle: 'یک پلتفرم جامع برای مدیریت هزینه‌ها، وظایف و ارتباطات خانواده شما. همه چیز در یک جا، ساده و امن.',
  features: [
    { title: 'مدیریت مالی دقیق', desc: 'ثبت درآمدها و هزینه‌ها با نمودارهای تحلیلی', icon: 'Wallet' },
    { title: 'تقسیم وظایف', desc: 'اختصاص کارها به اعضای خانواده و پیگیری پیشرفت', icon: 'CheckSquare' },
    { title: 'دستیار هوشمند', desc: 'مشاوره با هوش مصنوعی برای حل مسائل خانوادگی', icon: 'Sparkles' }
  ],
  plans: defaultPlans,
  paymentGateways: defaultPaymentGateways
};

interface AppContextType extends AppState {
  isAuthenticated: boolean;
  login: (identifier: string, pass: string) => User | null;
  register: (name: string, familyName: string, email: string, pass: string) => void;
  addFamilyMember: (name: string, phone: string, pass: string, role: UserRole) => void;
  logout: () => void;
  updateUserProfile: (updates: Partial<User>) => void;
  
  addTransaction: (t: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  addTask: (t: Omit<Task, 'id'>) => void;
  toggleTaskStatus: (id: string) => void;
  deleteTask: (id: string) => void;
  addShoppingItem: (name: string) => void;
  toggleShoppingItem: (id: string) => void;
  deleteShoppingItem: (id: string) => void;
  clearPurchasedItems: () => void;
  addProject: (p: Omit<Project, 'id' | 'progress' | 'status'>) => void;
  deleteProject: (id: string) => void;
  sendMessage: (text: string) => void;
  addEvent: (e: Omit<Event, 'id'>) => void;
  deleteEvent: (id: string) => void;
  
  // Dice Game Functions
  gameSessions: DiceGameSession[];
  gameStats: DiceGameStats[];
  createGameSession: (betAmount: number) => DiceGameSession;
  joinGameSession: (sessionId: string) => void;
  rollDice: (sessionId: string) => void;
  getUserWallet: (userId: string) => number;
  getActiveGameSessions: () => DiceGameSession[];
  getUserGameStats: (userId: string) => DiceGameStats | null;
  
  // Super Admin & System Functions
  updateSiteConfig: (config: SiteConfig) => void;
  getAllFamilies: () => User[]; // Returns owners
  updateFamily: (ownerId: string, updates: Partial<User> & { password?: string }) => void;
  extendSubscription: (ownerId: string, days: number) => void;
  setFamilySubscription: (ownerId: string, date: string | null, planId: string) => void;
  addAnnouncement: (title: string, message: string, type: Announcement['type']) => void;
  deleteAnnouncement: (id: string) => void;
  getSystemStats: () => any;
  
  // Permission Check
  checkPermission: (action: 'add_member' | 'add_task' | 'add_transaction' | 'add_project' | 'use_ai') => { allowed: boolean; message?: string };
  getCurrentPlan: () => SubscriptionPlan; // Exposed for UI to show correct badges

  resetData: () => void;
  exportData: () => void;
  importData: (file: File) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};

export const AppProvider = ({ children }: { children?: ReactNode }) => {
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
        const saved = localStorage.getItem('currentUser');
        return saved ? JSON.parse(saved) : null;
    } catch (e) { return null; }
  });

  // Data States
  const [transactions, setTransactions] = useStickyState<Transaction[]>('transactions', []);
  const [tasks, setTasks] = useStickyState<Task[]>('tasks', []);
  const [projects, setProjects] = useStickyState<Project[]>('projects', []);
  const [shoppingList, setShoppingList] = useStickyState<ShoppingItem[]>('shoppingList', []);
  const [chatMessages, setChatMessages] = useStickyState<ChatMessage[]>('chatMessages', []);
  const [familyMembers, setFamilyMembers] = useStickyState<User[]>('familyMembers', []);
  const [events, setEvents] = useStickyState<Event[]>('events', []);
  const [siteConfig, setSiteConfig] = useStickyState<SiteConfig>('siteConfig', defaultSiteConfig);
  const [announcements, setAnnouncements] = useStickyState<Announcement[]>('announcements', []);
  const [gameSessions, setGameSessions] = useStickyState<DiceGameSession[]>('gameSessions', []);
  const [gameStats, setGameStats] = useStickyState<DiceGameStats[]>('gameStats', []);

  // Migration check: Ensure siteConfig has plans and gateways if loaded from old state
  useEffect(() => {
      let updatedConfig = { ...siteConfig };
      let hasUpdates = false;

      if (!siteConfig.plans) {
          updatedConfig.plans = defaultPlans;
          hasUpdates = true;
      }
      if (!siteConfig.paymentGateways) {
          updatedConfig.paymentGateways = defaultPaymentGateways;
          hasUpdates = true;
      }

      if (hasUpdates) {
          setSiteConfig(updatedConfig);
      }
  }, []);

  // Sync currentUser with users_db changes (from Admin or other tabs)
  useEffect(() => {
      const syncUserWithDB = () => {
          if (!currentUser) return;
          if (currentUser.role === UserRole.SUPER_ADMIN) return;

          try {
              const db = JSON.parse(localStorage.getItem('users_db') || '[]');
              const freshUser = db.find((u: any) => u.id === currentUser.id);
              
              if (freshUser) {
                  // Check if critical subscription fields have changed
                  if (freshUser.planId !== currentUser.planId || 
                      freshUser.subscriptionEndDate !== currentUser.subscriptionEndDate ||
                      freshUser.role !== currentUser.role) {
                      
                      console.log("Syncing user data from DB...");
                      const { password, ...safeUser } = freshUser;
                      setCurrentUser(safeUser);
                  }
              }
          } catch (e) {
              console.error("Error syncing user data", e);
          }
      };

      // Listen for storage events (cross-tab)
      const handleStorage = (e: StorageEvent) => {
          if (e.key === 'users_db') {
              syncUserWithDB();
          }
      };
      
      // Also poll periodically (fallback for same-browser scenarios where storage event might not fire if not using keys correctly)
      const interval = setInterval(syncUserWithDB, 2000);

      window.addEventListener('storage', handleStorage);
      return () => {
          window.removeEventListener('storage', handleStorage);
          clearInterval(interval);
      };
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('currentUser');
    }
  }, [currentUser]);

  // --- Helper to get current plan limits ---
  const getCurrentPlan = (): SubscriptionPlan => {
    // 1. Identify the fallback "Free" plan from the CURRENT configuration.
    const plans = siteConfig.plans || defaultPlans;
    const fallbackPlan = plans.find(p => p.id === 'free') || plans[0] || defaultPlans[0];

    if (!currentUser) return fallbackPlan;
    if (currentUser.role === UserRole.SUPER_ADMIN) return defaultPlans[1]; // Admin acts as Pro

    // 2. IMPORTANT: Read directly from DB if possible to be absolutely sure, 
    // but relying on the synced currentUser (via useEffect above) is cleaner for React.
    // We use currentUser because we are now syncing it.
    
    // 3. Check Expiration
    if (currentUser.subscriptionEndDate) {
       const endDate = new Date(currentUser.subscriptionEndDate);
       const now = new Date();
       if (endDate < now) {
          // EXPIRED: Return the fallback plan (likely Free)
          return fallbackPlan; 
       }
    } else {
       // No date set? Treated as fallback/free usually
       return fallbackPlan;
    }

    // 4. If active, find the assigned plan from the config
    const activePlan = plans.find(p => p.id === currentUser.planId);
    
    // 5. Return active plan, or fallback if the assigned plan ID was deleted
    return activePlan || fallbackPlan;
  };

  const checkPermission = (action: 'add_member' | 'add_task' | 'add_transaction' | 'add_project' | 'use_ai') => {
    if (currentUser?.role === UserRole.SUPER_ADMIN) return { allowed: true };
    
    const plan = getCurrentPlan();
    // Use plan limits or fallback to restrictive limits to prevent errors
    const limits = plan.limits || { maxMembers: 3, maxTransactions: 50, maxTasks: 50, maxProjects: 1, aiAccess: false };

    switch (action) {
      case 'add_member':
        if (limits.maxMembers !== -1 && familyMembers.length >= limits.maxMembers) {
          return { allowed: false, message: `شما به سقف ${limits.maxMembers} عضو در طرح «${plan.title}» رسیده‌اید.` };
        }
        break;
      case 'add_task':
        if (limits.maxTasks !== -1 && tasks.length >= limits.maxTasks) {
          return { allowed: false, message: `شما به سقف ${limits.maxTasks} وظیفه در طرح «${plan.title}» رسیده‌اید.` };
        }
        break;
      case 'add_transaction':
        if (limits.maxTransactions !== -1 && transactions.length >= limits.maxTransactions) {
          return { allowed: false, message: `شما به سقف ${limits.maxTransactions} تراکنش در طرح «${plan.title}» رسیده‌اید.` };
        }
        break;
      case 'add_project':
        if (limits.maxProjects !== -1 && projects.length >= limits.maxProjects) {
          return { allowed: false, message: `شما به سقف ${limits.maxProjects} پروژه در طرح «${plan.title}» رسیده‌اید.` };
        }
        break;
      case 'use_ai':
        if (!limits.aiAccess) {
          return { allowed: false, message: `دسترسی به هوش مصنوعی در طرح «${plan.title}» فعال نیست.` };
        }
        break;
    }
    return { allowed: true };
  };

  // Auth Functions
  const register = (name: string, familyName: string, email: string, pass: string) => {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30); // 30 Days free trial

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: name,
      email: email,
      role: UserRole.OWNER,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
      familyName: familyName,
      subscriptionEndDate: endDate.toISOString(),
      planId: 'free' // Default plan
    };

    setTransactions([]);
    setTasks([]);
    setProjects([]);
    setShoppingList([]);
    setChatMessages([]);
    setEvents([]);
    
    setFamilyMembers([newUser]);
    
    const usersDB = JSON.parse(localStorage.getItem('users_db') || '[]');
    usersDB.push({ ...newUser, password: pass });
    localStorage.setItem('users_db', JSON.stringify(usersDB));

    setCurrentUser(newUser);
  };

  const addFamilyMember = (name: string, phone: string, pass: string, role: UserRole) => {
    if (!currentUser) return;
    
    const permission = checkPermission('add_member');
    if (!permission.allowed) {
      alert(permission.message);
      return;
    }

    const newMember: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: name,
      email: '', // Optional for child members
      phone: phone,
      role: role,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
      familyName: currentUser.familyName,
      planId: currentUser.planId // Inherit plan ID
    };

    setFamilyMembers([...familyMembers, newMember]);

    const usersDB = JSON.parse(localStorage.getItem('users_db') || '[]');
    usersDB.push({ ...newMember, password: pass });
    localStorage.setItem('users_db', JSON.stringify(usersDB));
  };

  const login = (identifier: string, pass: string): User | null => {
    // Super Admin Check
    if (identifier === 'admin' && pass === 'admin') {
      const adminUser: User = {
        id: 'super-admin',
        name: 'مدیر کل سیستم',
        email: 'admin@system.com',
        role: UserRole.SUPER_ADMIN,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
        familyName: 'System'
      };
      setCurrentUser(adminUser);
      return adminUser;
    }

    const usersDB = JSON.parse(localStorage.getItem('users_db') || '[]');
    
    const foundUser = usersDB.find((u: any) => 
      (u.email === identifier || u.phone === identifier) && u.password === pass
    );
    
    if (foundUser) {
        const { password, ...userSafe } = foundUser;
        setCurrentUser(userSafe);
        return userSafe;
    }
    return null;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const updateUserProfile = (updates: Partial<User>) => {
    if (!currentUser) return;

    const updatedUser = { ...currentUser, ...updates };
    setCurrentUser(updatedUser);

    const updatedFamily = familyMembers.map(m => m.id === currentUser.id ? updatedUser : m);
    setFamilyMembers(updatedFamily);

    const usersDB = JSON.parse(localStorage.getItem('users_db') || '[]');
    const updatedDB = usersDB.map((u: any) => u.id === currentUser.id ? { ...u, ...updates } : u);
    localStorage.setItem('users_db', JSON.stringify(updatedDB));
  };

  // --- Super Admin Functions ---
  const updateSiteConfig = (config: SiteConfig) => {
    setSiteConfig(config);
  };

  const getAllFamilies = () => {
    const usersDB = JSON.parse(localStorage.getItem('users_db') || '[]');
    return usersDB.filter((u: User) => u.role === UserRole.OWNER);
  };

  const updateFamily = (ownerId: string, updates: Partial<User> & { password?: string }) => {
      const usersDB = JSON.parse(localStorage.getItem('users_db') || '[]');
      const updatedDB = usersDB.map((u: any) => {
          if (u.id === ownerId) {
             return { ...u, ...updates };
          }
          return u;
      });
      localStorage.setItem('users_db', JSON.stringify(updatedDB));
      
      // If the currently logged in user is being updated, update local state
      if (currentUser?.id === ownerId) {
          const safeUpdates = { ...updates };
          delete safeUpdates.password;
          updateUserProfile(safeUpdates);
      }
  };

  const extendSubscription = (ownerId: string, days: number) => {
    const usersDB = JSON.parse(localStorage.getItem('users_db') || '[]');
    const updatedDB = usersDB.map((u: any) => {
      if (u.id === ownerId && u.role === UserRole.OWNER) {
        const currentEnd = u.subscriptionEndDate ? new Date(u.subscriptionEndDate) : new Date();
        const baseDate = currentEnd > new Date() ? currentEnd : new Date();
        baseDate.setDate(baseDate.getDate() + days);
        return { ...u, subscriptionEndDate: baseDate.toISOString() };
      }
      return u;
    });
    localStorage.setItem('users_db', JSON.stringify(updatedDB));
    
    // Trigger sync for current user if needed
    if (currentUser?.id === ownerId) {
        // The useEffect will catch this change via interval or storage event
    }
  };

  const setFamilySubscription = (ownerId: string, date: string | null, planId: string) => {
      const usersDB = JSON.parse(localStorage.getItem('users_db') || '[]');
      const updatedDB = usersDB.map((u: any) => {
          if (u.id === ownerId) {
              return { ...u, subscriptionEndDate: date, planId: planId };
          }
          return u;
      });
      localStorage.setItem('users_db', JSON.stringify(updatedDB));
      // Force update if it's me
      if (currentUser?.id === ownerId) {
          // The useEffect will catch this
      }
  };

  const addAnnouncement = (title: string, message: string, type: Announcement['type']) => {
      const newAnn: Announcement = {
          id: Math.random().toString(36).substr(2, 9),
          title,
          message,
          type,
          date: new Date().toISOString()
      };
      setAnnouncements([newAnn, ...announcements]);
  };

  const deleteAnnouncement = (id: string) => {
      setAnnouncements(announcements.filter(a => a.id !== id));
  };

  const getSystemStats = () => {
      const usersDB = JSON.parse(localStorage.getItem('users_db') || '[]');
      const familiesCount = usersDB.filter((u: any) => u.role === UserRole.OWNER).length;
      const usersCount = usersDB.length;
      
      return {
          familiesCount,
          usersCount,
          totalTransactions: transactions.length, // Placeholder
          totalTasks: tasks.length // Placeholder
      };
  };

  // --- Data Logic ---

  const addTransaction = (t: Omit<Transaction, 'id'>) => {
    const permission = checkPermission('add_transaction');
    if (!permission.allowed) {
        alert(permission.message);
        return;
    }
    const newTx: Transaction = { ...t, id: Math.random().toString(36).substr(2, 9) };
    setTransactions([newTx, ...transactions]);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const addTask = (t: Omit<Task, 'id'>) => {
    const permission = checkPermission('add_task');
    if (!permission.allowed) {
        alert(permission.message);
        return;
    }
    const newTask: Task = { ...t, id: Math.random().toString(36).substr(2, 9) };
    setTasks([newTask, ...tasks]);
  };

  const toggleTaskStatus = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, status: t.status === 'completed' ? 'pending' : 'completed' } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const addShoppingItem = (name: string) => {
    const newItem: ShoppingItem = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      category: 'عمومی',
      isPurchased: false,
      addedByUserId: currentUser?.id || 'unknown'
    };
    setShoppingList([...shoppingList, newItem]);
  };

  const toggleShoppingItem = (id: string) => {
    setShoppingList(shoppingList.map(i => i.id === id ? { ...i, isPurchased: !i.isPurchased } : i));
  };

  const deleteShoppingItem = (id: string) => {
    setShoppingList(shoppingList.filter(i => i.id !== id));
  };

  const clearPurchasedItems = () => {
    setShoppingList(shoppingList.filter(i => !i.isPurchased));
  };

  const addProject = (p: Omit<Project, 'id' | 'progress' | 'status'>) => {
    const permission = checkPermission('add_project');
    if (!permission.allowed) {
        alert(permission.message);
        return;
    }
    const newProject: Project = {
      ...p,
      id: Math.random().toString(36).substr(2, 9),
      progress: 0,
      status: 'active'
    };
    setProjects([...projects, newProject]);
  };

  const deleteProject = (id: string) => {
    setProjects(projects.filter(p => p.id !== id));
  };

  const sendMessage = (text: string) => {
    if (!currentUser) return;
    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: currentUser.id,
      text,
      timestamp: new Date().toISOString()
    };
    setChatMessages([...chatMessages, newMessage]);
  };

  const addEvent = (e: Omit<Event, 'id'>) => {
    const newEvent: Event = { ...e, id: Math.random().toString(36).substr(2, 9) };
    setEvents([...events, newEvent]);
  };

  const deleteEvent = (id: string) => {
    setEvents(events.filter(e => e.id !== id));
  };

  const resetData = () => {
    if (window.confirm('آیا مطمئن هستید؟ تمام داده‌های ذخیره شده پاک شده و به حالت اولیه برمی‌گردند.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const exportData = () => {
    const data = {
        transactions,
        tasks,
        projects,
        shoppingList,
        familyMembers,
        chatMessages,
        events
    };
    const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `family_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const importData = (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
          try {
              const data = JSON.parse(e.target?.result as string);
              if (data.transactions) setTransactions(data.transactions);
              if (data.tasks) setTasks(data.tasks);
              if (data.projects) setProjects(data.projects);
              if (data.shoppingList) setShoppingList(data.shoppingList);
              if (data.familyMembers) setFamilyMembers(data.familyMembers);
              if (data.chatMessages) setChatMessages(data.chatMessages);
              if (data.events) setEvents(data.events);
              alert("اطلاعات با موفقیت بازیابی شد.");
          } catch (error) {
              alert("خطا در خواندن فایل پشتیبان.");
          }
      };
      reader.readAsText(file);
  };

  // --- Dice Game Functions ---

  const getUserWallet = (userId: string): number => {
    // Calculate wallet balance from income/expense transactions
    const userTransactions = transactions.filter(t => t.userId === userId);
    const income = userTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expenses = userTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    return income - expenses;
  };

  const createGameSession = (betAmount: number): DiceGameSession => {
    if (!currentUser) throw new Error('User not authenticated');
    
    const wallet = getUserWallet(currentUser.id);
    if (wallet < betAmount) {
      throw new Error('موجودی کیف پول شما کافی نیست');
    }

    const newSession: DiceGameSession = {
      id: Math.random().toString(36).substr(2, 9),
      player1Id: currentUser.id,
      player2Id: '',
      betAmount,
      status: 'waiting',
      currentTurn: currentUser.id,
      player1Roll: null,
      player2Roll: null,
      winnerId: null,
      createdAt: new Date().toISOString()
    };

    setGameSessions([...gameSessions, newSession]);
    return newSession;
  };

  const joinGameSession = (sessionId: string) => {
    if (!currentUser) throw new Error('User not authenticated');
    
    const session = gameSessions.find(s => s.id === sessionId);
    if (!session) throw new Error('بازی یافت نشد');
    if (session.status !== 'waiting') throw new Error('این بازی در حال اجرا یا به پایان رسیده است');
    if (session.player1Id === currentUser.id) throw new Error('نمی‌توانید با خودتان بازی کنید');

    const wallet = getUserWallet(currentUser.id);
    if (wallet < session.betAmount) {
      throw new Error('موجودی کیف پول شما کافی نیست');
    }

    const updatedSessions = gameSessions.map(s =>
      s.id === sessionId
        ? { ...s, player2Id: currentUser.id, status: 'active' as const }
        : s
    );
    setGameSessions(updatedSessions);
  };

  const rollDice = (sessionId: string) => {
    if (!currentUser) throw new Error('User not authenticated');
    
    const session = gameSessions.find(s => s.id === sessionId);
    if (!session) throw new Error('بازی یافت نشد');
    if (session.status !== 'active') throw new Error('بازی فعال نیست');
    if (session.currentTurn !== currentUser.id) throw new Error('نوبت شما نیست');

    const diceRoll = Math.floor(Math.random() * 6) + 1;
    const isPlayer1 = session.player1Id === currentUser.id;

    let updatedSession = { ...session };
    
    if (isPlayer1) {
      updatedSession.player1Roll = diceRoll;
      updatedSession.currentTurn = session.player2Id;
    } else {
      updatedSession.player2Roll = diceRoll;
    }

    // Check if both players have rolled
    if (updatedSession.player1Roll !== null && updatedSession.player2Roll !== null) {
      updatedSession.status = 'finished';
      updatedSession.finishedAt = new Date().toISOString();

      // Determine winner
      if (updatedSession.player1Roll > updatedSession.player2Roll) {
        updatedSession.winnerId = session.player1Id;
      } else if (updatedSession.player2Roll > updatedSession.player1Roll) {
        updatedSession.winnerId = session.player2Id;
      } else {
        updatedSession.winnerId = 'draw';
      }

      // Process bet transactions
      if (updatedSession.winnerId !== 'draw') {
        const loserId = updatedSession.winnerId === session.player1Id ? session.player2Id : session.player1Id;
        
        // Loser expense
        addTransaction({
          amount: session.betAmount,
          description: `باخت در بازی تاس`,
          category: 'تفریح و رستوران',
          type: 'expense',
          date: new Date().toISOString().split('T')[0],
          userId: loserId
        });

        // Winner income
        addTransaction({
          amount: session.betAmount,
          description: `برد در بازی تاس`,
          category: 'عمومی',
          type: 'income',
          date: new Date().toISOString().split('T')[0],
          userId: updatedSession.winnerId
        });
      }

      // Update stats
      updateGameStats(session.player1Id, updatedSession.winnerId === session.player1Id, session.betAmount);
      updateGameStats(session.player2Id, updatedSession.winnerId === session.player2Id, session.betAmount);
    }

    const updatedSessions = gameSessions.map(s =>
      s.id === sessionId ? updatedSession : s
    );
    setGameSessions(updatedSessions);
  };

  const updateGameStats = (userId: string, won: boolean, amount: number) => {
    const existingStats = gameStats.find(s => s.userId === userId);
    
    if (existingStats) {
      const updatedStats = gameStats.map(s =>
        s.userId === userId
          ? {
              ...s,
              gamesPlayed: s.gamesPlayed + 1,
              gamesWon: won ? s.gamesWon + 1 : s.gamesWon,
              totalWinnings: won ? s.totalWinnings + amount : s.totalWinnings,
              totalLosses: !won ? s.totalLosses + amount : s.totalLosses
            }
          : s
      );
      setGameStats(updatedStats);
    } else {
      const newStats: DiceGameStats = {
        userId,
        gamesPlayed: 1,
        gamesWon: won ? 1 : 0,
        totalWinnings: won ? amount : 0,
        totalLosses: !won ? amount : 0
      };
      setGameStats([...gameStats, newStats]);
    }
  };

  const getActiveGameSessions = (): DiceGameSession[] => {
    return gameSessions.filter(s => s.status === 'waiting' || s.status === 'active');
  };

  const getUserGameStats = (userId: string): DiceGameStats | null => {
    return gameStats.find(s => s.userId === userId) || null;
  };

  return (
    <AppContext.Provider value={{
      isAuthenticated: !!currentUser,
      currentUser: currentUser || { id: '', name: '', email: '', role: UserRole.MEMBER, avatar: '' },
      familyMembers,
      transactions,
      tasks,
      projects,
      shoppingList,
      events,
      chatMessages,
      siteConfig,
      announcements,
      gameSessions,
      gameStats,
      login,
      register,
      addFamilyMember,
      logout,
      updateUserProfile,
      addTransaction,
      deleteTransaction,
      addTask,
      toggleTaskStatus,
      deleteTask,
      addShoppingItem,
      toggleShoppingItem,
      deleteShoppingItem,
      clearPurchasedItems,
      addProject,
      deleteProject,
      sendMessage,
      addEvent,
      deleteEvent,
      createGameSession,
      joinGameSession,
      rollDice,
      getUserWallet,
      getActiveGameSessions,
      getUserGameStats,
      resetData,
      exportData,
      importData,
      updateSiteConfig,
      getAllFamilies,
      updateFamily,
      extendSubscription,
      setFamilySubscription,
      addAnnouncement,
      deleteAnnouncement,
      getSystemStats,
      checkPermission,
      getCurrentPlan
    }}>
      {children}
    </AppContext.Provider>
  );
};
