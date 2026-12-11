export interface ThongTinNguoiDung {
  id?: number;
  name?: string;
  email?: string;
  password?: string;
  phone?: string;
  birthday?: string;
  gender?: boolean;
  role?: string;
}

export interface CapNhatNguoiDung {
  id?: number;
  name?: string;
  email?: string;
  phone?: string;
  birthday?: string;
  gender?: boolean;
  role?: string;
}

export interface UserPersonalInfo {
  name: string;
  email: string;
  phone: string;
  avatar?: string;
}
