export interface LocationItem {
  id: number;
  tenViTri: string;
  tinhThanh: string;
  quocGia: string;
  hinhAnh: string;
}

interface ApiResponse<T> {
  statusCode: number;
  content: T;
  dateTime: string;
}

const API_URL = "https://airbnbnew.cybersoft.edu.vn/api/vi-tri";

export async function getLocations(): Promise<LocationItem[]> {
  const res = await fetch(API_URL, {
    method: "GET",
    headers: {
      tokenCybersoft: process.env.NEXT_PUBLIC_TOKEN_CYBERSOFT || "",
    },
  });

  if (!res.ok) {
    throw new Error(`Lỗi gọi API vị trí: ${res.status}`);
  }

  const data: ApiResponse<LocationItem[]> = await res.json();
  return data.content || [];
}