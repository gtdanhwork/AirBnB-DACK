const API_URL = "https://airbnbnew.cybersoft.edu.vn/api/vi-tri";

export async function GET() {
  const token = process.env.CYBERSOFT_TOKEN_SECRET?.trim();
  if (!token) {
    return Response.json(
      { message: "CYBERSOFT_TOKEN_SECRET must be configured." },
      { status: 500 },
    );
  }

  const response = await fetch(API_URL, {
    method: "GET",
    headers: { tokenCybersoft: token },
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    return Response.json(
      { message: `Không thể tải danh sách vị trí (${response.status})` },
      { status: response.status },
    );
  }

  return Response.json(data?.content ?? []);
}
