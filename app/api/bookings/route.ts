import { getSession } from "@/services/api";

const API_URL = "https://airbnbnew.cybersoft.edu.vn/api/dat-phong";

export async function POST(request: Request) {
  const token = process.env.CYBERSOFT_TOKEN_SECRET?.trim();
  if (!token) {
    return Response.json(
      { message: "CYBERSOFT_TOKEN_SECRET must be configured." },
      { status: 500 },
    );
  }

  const body = await request.json() as {
    payload?: unknown;
    accessToken?: string;
  };
  if (!body.payload) {
    return Response.json({ message: "Thiếu dữ liệu đặt phòng." }, { status: 400 });
  }

  const session = await getSession();
  const userToken = body.accessToken?.trim() || session?.token;
  if (!userToken) {
    return Response.json({ message: "Chưa đăng nhập." }, { status: 401 });
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    tokenCybersoft: token,
    token: userToken,
  };

  const response = await fetch(API_URL, {
    method: "POST",
    headers,
    body: JSON.stringify(body.payload),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    return Response.json(
      { message: data?.message || `Đặt phòng thất bại (${response.status})` },
      { status: response.status },
    );
  }

  return Response.json(data?.content ?? body.payload);
}
