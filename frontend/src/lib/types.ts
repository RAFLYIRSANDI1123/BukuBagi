export interface User {
  id: string;
  email: string;
  full_name?: string;
  name?: string;
  university?: string;
  role?: string;
  status?: string;
}

export interface Book {
  id: string | number;
  title: string;
  author: string;
  category: string;
  condition: string;
  description?: string;
  desc?: string;
  status?: string;
  donor?: string;
  university?: string;
  icon?: string;
  color?: string;
  coverColor?: string;
  cover_color?: string;
  image_url?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface AuthResult {
  user: User;
  token: string;
}

export interface DashboardStats {
  totalBooks: number;
  totalUsers: number;
  totalDonations: number;
  pendingDonations: number;
}
