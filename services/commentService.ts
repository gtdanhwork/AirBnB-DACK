export interface RoomComment {
  id: number;
  ngayBinhLuan: string;
  noiDung: string;
  saoBinhLuan: number;
  tenNguoiBinhLuan: string;
  avatar: string;
}

export interface CreateCommentPayload {
  id: number;
  maPhong: number;
  maNguoiBinhLuan: number;
  ngayBinhLuan: string;
  noiDung: string;
  saoBinhLuan: number;
}

interface ApiResponse<T> {
  statusCode: number;
  content: T;
  message?: string;
}

const BASE_URL = "https://airbnbnew.cybersoft.edu.vn";

export async function getCommentsByRoom(maPhong: string | number): Promise<RoomComment[]> {
  const res = await fetch(
    `${BASE_URL}/api/binh-luan/lay-binh-luan-theo-phong/${encodeURIComponent(String(maPhong))}`,
    {
      method: "GET",
      headers: {
        tokenCybersoft: process.env.NEXT_PUBLIC_TOKEN_CYBERSOFT || "",
      },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    throw new Error(`Lỗi tải bình luận (${res.status})`);
  }

  const data: ApiResponse<RoomComment[]> = await res.json();
  return Array.isArray(data.content) ? data.content : [];
}

export async function createComment(
  payload: CreateCommentPayload,
  accessToken: string
): Promise<CreateCommentPayload> {
  const res = await fetch(`${BASE_URL}/api/binh-luan`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      tokenCybersoft: process.env.NEXT_PUBLIC_TOKEN_CYBERSOFT || "",
      token: accessToken,
    },
    body: JSON.stringify(payload),
  });

  const data: ApiResponse<CreateCommentPayload> = await res.json().catch(() => ({
    statusCode: res.status,
    content: payload,
  }));

  if (!res.ok) {
    throw new Error(data.message || `Không thể gửi đánh giá (${res.status})`);
  }

  return data.content || payload;
}
