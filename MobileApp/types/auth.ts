export interface User {
  id: string;
  email: string;
  name: string;
  role: 'client' | 'coach' | 'admin';
  avatar?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user: User;
  token: string;
  refreshToken?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}
