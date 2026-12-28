const API_URL = "https://airbnbnew.cybersoft.edu.vn/api/binh-luan";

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
    return Response.json({ message: "Thiếu dữ liệu đánh giá." }, { status: 400 });
  }
  if (!body.accessToken) {
    return Response.json({ message: "Chưa đăng nhập." }, { status: 401 });
  }

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      tokenCybersoft: token,
      token: body.accessToken,
    },
    body: JSON.stringify(body.payload),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    return Response.json(
      { message: data?.message || `Không thể gửi đánh giá (${response.status})` },
      { status: response.status },
    );
  }

  return Response.json(data?.content ?? body.payload);
}
