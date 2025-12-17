
export enum UserRole {
  OWNER = 'مدیر خانواده',
  ADMIN = 'سرپرست',
  MEMBER = 'عضو',
  CHILD = 'فرزند',
  SUPER_ADMIN = 'مدیر کل سیستم'
}

export interface PlanLimits {
  maxMembers: number; // -1 for unlimited
  maxTransactions: number; // -1 for unlimited
  maxTasks: number; // -1 for unlimited
  maxProjects: number; // -1 for unlimited
  aiAccess: boolean;
}

export interface SubscriptionPlan {
  id: string;
  title: string;
  price: string; // Display string
  priceValue: number; // Numeric value for sorting/logic if needed
  durationDays: number; // 30, 365, etc.
  limits: PlanLimits;
  features: string[]; // Visual description
}

export interface PaymentGateway {
  slug: 'zarinpal' | 'zibal' | 'paystar';
  title: string;
  isActive: boolean;
  merchantId: string;
  icon?: string;
}

export interface User {
  id: string;
  name: string;
  avatar: string; // URL
  role: UserRole;
  email: string;
  phone?: string;
  familyName?: string;
  subscriptionEndDate?: string; // ISO Date string (Only for Owner)
  planId?: string; // The ID of the active subscription plan
}

export interface SiteConfig {
  heroTitle: string;
  heroSubtitle: string;
  features: { title: string; desc: string; icon: string }[];
  plans: SubscriptionPlan[];
  paymentGateways: PaymentGateway[];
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

export interface Announcement {
  id: string;
  title: string;
  message: string;
  date: string;
  type: 'info' | 'warning' | 'success' | 'alert';
}

export interface DiceGameSession {
  id: string;
  player1Id: string;
  player2Id: string;
  betAmount: number;
  status: 'waiting' | 'active' | 'finished';
  currentTurn: string; // player id
  player1Roll: number | null;
  player2Roll: number | null;
  winnerId: string | null;
  createdAt: string;
  finishedAt?: string;
}

export interface DiceGameStats {
  userId: string;
  gamesPlayed: number;
  gamesWon: number;
  totalWinnings: number;
  totalLosses: number;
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
  siteConfig: SiteConfig;
  announcements: Announcement[];
}
