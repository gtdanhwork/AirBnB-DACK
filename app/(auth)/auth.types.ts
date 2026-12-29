export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  role?: string;
  token?: string;
}

export interface AuthActionState {
  error?: string;
  success?: string;
  user?: CurrentUser;
}
