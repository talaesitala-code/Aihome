export enum UserRole {
  OWNER = 'مدیر خانواده',
  ADMIN = 'سرپرست',
  MEMBER = 'عضو',
  CHILD = 'فرزند'
}

export interface User {
  id: string;
  name: string;
  avatar: string; // URL
  role: UserRole;
  email: string;
  phone?: string;
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  category: string;
  description: string;
  type: 'income' | 'expense';
  userId: string;
}

export interface Task {
  id: string;
  title: string;
  assigneeId: string;
  dueDate: string; // ISO date
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  projectId?: string; // Optional link to a project
}

export interface Project {
  id: string;
  title: string;
  description: string;
  progress: number; // 0-100
  status: 'active' | 'completed' | 'archived';
  dueDate: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  category: string;
  isPurchased: boolean;
  addedByUserId: string;
}

export interface Event {
  id: string;
  title: string;
  date: string;
  type: 'birthday' | 'appointment' | 'activity';
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string; // ISO string
}

export interface AppState {
  currentUser: User;
  familyMembers: User[];
  transactions: Transaction[];
  tasks: Task[];
  projects: Project[];
  shoppingList: ShoppingItem[];
  events: Event[];
  chatMessages: ChatMessage[];
}