import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppState, User, UserRole, Transaction, Task, ShoppingItem, Event, Project, ChatMessage } from '../types';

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
        setValue(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key]);

  return [value, setValue];
}

interface AppContextType extends AppState {
  isAuthenticated: boolean;
  login: (identifier: string, pass: string) => boolean;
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
  resetData: () => void;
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
    const saved = localStorage.getItem('currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  // Data States
  const [transactions, setTransactions] = useStickyState<Transaction[]>('transactions', []);
  const [tasks, setTasks] = useStickyState<Task[]>('tasks', []);
  const [projects, setProjects] = useStickyState<Project[]>('projects', []);
  const [shoppingList, setShoppingList] = useStickyState<ShoppingItem[]>('shoppingList', []);
  const [chatMessages, setChatMessages] = useStickyState<ChatMessage[]>('chatMessages', []);
  const [familyMembers, setFamilyMembers] = useStickyState<User[]>('familyMembers', []);
  const [events, setEvents] = useStickyState<Event[]>('events', []);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('currentUser');
    }
  }, [currentUser]);

  // Auth Functions
  const register = (name: string, familyName: string, email: string, pass: string) => {
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: name,
      email: email,
      role: UserRole.OWNER,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
    };

    // Reset Data for new family
    setTransactions([]);
    setTasks([]);
    setProjects([]);
    setShoppingList([]);
    setChatMessages([]);
    setEvents([]);
    
    // Set Family Members (Just the owner initially)
    setFamilyMembers([newUser]);
    
    // Save credentials to local storage "DB" (Simulated)
    // We clear old users_db on new family registration to keep the demo clean, 
    // but in a real app, this would be a DB insert.
    const usersDB = [{ ...newUser, password: pass, familyName }];
    localStorage.setItem('users_db', JSON.stringify(usersDB));

    setCurrentUser(newUser);
  };

  const addFamilyMember = (name: string, phone: string, pass: string, role: UserRole) => {
    const newMember: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: name,
      email: '', // Optional for child members
      phone: phone,
      role: role,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
    };

    // Add to state
    setFamilyMembers([...familyMembers, newMember]);

    // Add to login DB
    const usersDB = JSON.parse(localStorage.getItem('users_db') || '[]');
    usersDB.push({ ...newMember, password: pass });
    localStorage.setItem('users_db', JSON.stringify(usersDB));
  };

  const login = (identifier: string, pass: string): boolean => {
    const usersDB = JSON.parse(localStorage.getItem('users_db') || '[]');
    
    const foundUser = usersDB.find((u: any) => 
      (u.email === identifier || u.phone === identifier) && u.password === pass
    );
    
    if (foundUser) {
        const { password, ...userSafe } = foundUser;
        setCurrentUser(userSafe);
        return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const updateUserProfile = (updates: Partial<User>) => {
    if (!currentUser) return;

    const updatedUser = { ...currentUser, ...updates };
    setCurrentUser(updatedUser);

    // Update in family list
    const updatedFamily = familyMembers.map(m => m.id === currentUser.id ? updatedUser : m);
    setFamilyMembers(updatedFamily);

    // Update in "DB"
    const usersDB = JSON.parse(localStorage.getItem('users_db') || '[]');
    const updatedDB = usersDB.map((u: any) => u.id === currentUser.id ? { ...u, ...updates } : u);
    localStorage.setItem('users_db', JSON.stringify(updatedDB));
  };

  // --- Data Logic ---

  const addTransaction = (t: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = { ...t, id: Math.random().toString(36).substr(2, 9) };
    setTransactions([newTx, ...transactions]);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const addTask = (t: Omit<Task, 'id'>) => {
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

  const resetData = () => {
    if (window.confirm('آیا مطمئن هستید؟ تمام داده‌های ذخیره شده پاک شده و به حالت اولیه برمی‌گردند.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <AppContext.Provider value={{
      isAuthenticated: !!currentUser,
      currentUser: currentUser || { id: '', name: '', email: '', role: UserRole.MEMBER, avatar: '' }, // Fallback to avoid null checks everywhere
      familyMembers,
      transactions,
      tasks,
      projects,
      shoppingList,
      events,
      chatMessages,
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
      resetData
    }}>
      {children}
    </AppContext.Provider>
  );
};