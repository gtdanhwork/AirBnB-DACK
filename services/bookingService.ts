export interface BookingPayload {
  id: number;
  maPhong: number;
  ngayDen: string;
  ngayDi: string;
  soLuongKhach: number;
  maNguoiDung: number;
}

export interface BookingPriceBreakdown {
  nights: number;
  roomSubtotal: number;
  serviceFee: number;
  total: number;
}

interface ApiResponse<T> {
  statusCode: number;
  content: T;
  message?: string;
}

const BASE_URL = "https://airbnbnew.cybersoft.edu.vn";
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const SERVICE_FEE_RATE = 0.1;

export function calculateNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const start = new Date(`${checkIn}T00:00:00Z`).getTime();
  const end = new Date(`${checkOut}T00:00:00Z`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0;
  return Math.round((end - start) / MS_PER_DAY);
}

export function calculateBookingPrice(
  pricePerNight: number,
  checkIn: string,
  checkOut: string
): BookingPriceBreakdown {
  const nights = calculateNights(checkIn, checkOut);
  const safePrice = Math.max(0, Number(pricePerNight) || 0);
  const roomSubtotal = safePrice * nights;
  const serviceFee = Math.round(roomSubtotal * SERVICE_FEE_RATE);
  return {
    nights,
    roomSubtotal,
    serviceFee,
    total: roomSubtotal + serviceFee,
  };
}

export async function createBooking(
  payload: BookingPayload,
  accessToken?: string
): Promise<BookingPayload> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    tokenCybersoft: process.env.NEXT_PUBLIC_TOKEN_CYBERSOFT || "",
  };
  if (accessToken) {
    headers.token = accessToken;
  }

  const res = await fetch(`${BASE_URL}/api/dat-phong`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  const data: ApiResponse<BookingPayload> = await res.json().catch(() => ({
    statusCode: res.status,
    content: payload,
  }));

  if (!res.ok) {
    throw new Error(data.message || `Đặt phòng thất bại (${res.status})`);
  }

  return data.content || payload;
}
