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

export interface PaginatedLocationContent {
  pageIndex: number;
  pageSize: number;
  totalRow: number;
  keywords: string | null;
  data: LocationItem[];
}

export async function getPaginatedLocations(
  pageIndex = 1,
  pageSize = 8,
  keyword = ""
): Promise<LocationItem[]> {
  const params = new URLSearchParams({
    pageIndex: String(pageIndex),
    pageSize: String(pageSize),
  });
  if (keyword.trim()) {
    params.set("keyword", keyword.trim());
  }

  const res = await fetch(
    `https://airbnbnew.cybersoft.edu.vn/api/vi-tri/phan-trang-tim-kiem?${params.toString()}`,
    {
      method: "GET",
      headers: {
        tokenCybersoft: process.env.NEXT_PUBLIC_TOKEN_CYBERSOFT || "",
      },
      next: { revalidate: 300 },
    }
  );

  if (!res.ok) {
    throw new Error(`Lỗi gọi API vị trí phân trang: ${res.status}`);
  }

  const json: ApiResponse<PaginatedLocationContent> = await res.json();
  return json.content?.data || [];
}

export async function getLocationById(id: string | number): Promise<LocationItem | null> {
  const res = await fetch(`${API_URL}/${encodeURIComponent(String(id))}`, {
    method: "GET",
    headers: {
      tokenCybersoft: process.env.NEXT_PUBLIC_TOKEN_CYBERSOFT || "",
    },
    cache: "no-store",
  });

  if (res.status === 404) return null;
  if (!res.ok) return null;

  const json: ApiResponse<LocationItem> = await res.json();
  return json.content ?? null;
}