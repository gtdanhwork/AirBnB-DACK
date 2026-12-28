export interface RoomItem {
  id: number;
  tenPhong: string;
  khach: number;
  phongNgu: number;
  giuong: number;
  phongTam: number;
  moTa: string;
  giaTien: number;
  mayGiat: boolean;
  banLa: boolean;
  tivi: boolean;
  dieuHoa: boolean;
  wifi: boolean;
  bep: boolean;
  doXe: boolean;
  hoBoi: boolean;
  banUi: boolean;
  maViTri: number;
  hinhAnh: string;
}

interface ApiResponse<T> {
  statusCode: number;
  content: T;
  dateTime: string;
}

const BASE_URL = "https://airbnbnew.cybersoft.edu.vn";

const getHeaders = () => {
  const token = process.env.CYBERSOFT_TOKEN_SECRET?.trim();
  if (!token) {
    throw new Error("CYBERSOFT_TOKEN_SECRET is not configured in the server environment.");
  }

  return { tokenCybersoft: token };
};

export async function getRoomsByLocation(maViTri: string | number): Promise<RoomItem[]> {
  const url = `${BASE_URL}/api/phong-thue/lay-phong-theo-vi-tri?maViTri=${encodeURIComponent(
    String(maViTri)
  )}`;

  const res = await fetch(url, {
    method: "GET",
    headers: getHeaders(),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Lỗi tải phòng theo vị trí (${res.status})`);
  }

  const data: ApiResponse<RoomItem[]> = await res.json();
  return data.content || [];
}

export async function getAllRooms(): Promise<RoomItem[]> {
  const res = await fetch(`${BASE_URL}/api/phong-thue`, {
    method: "GET",
    headers: getHeaders(),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Lỗi tải danh sách phòng (${res.status})`);
  }

  const data: ApiResponse<RoomItem[]> = await res.json();
  return data.content || [];
}

export async function getRoomById(id: string | number): Promise<RoomItem | null> {
  const res = await fetch(`${BASE_URL}/api/phong-thue/${encodeURIComponent(String(id))}`, {
    method: "GET",
    headers: getHeaders(),
    cache: "no-store",
  });

  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Lỗi tải chi tiết phòng (${res.status})`);
  }

  const data: ApiResponse<RoomItem> = await res.json();
  return data.content ?? null;
}