"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  calculateBookingPrice,
  createBooking,
  type BookingPayload,
} from "@/services/bookingService";
import type { RoomItem } from "@/services/roomService";

interface BookingBoxProps {
  room: RoomItem;
  averageRating: number | null;
  reviewCount: number;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
}

function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(dateStr: string, days: number): string {
  const base = dateStr ? new Date(`${dateStr}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return "";
  base.setDate(base.getDate() + days);
  return formatIsoDate(base);
}

function readCurrentUser(): { id: number; token: string } | null {
  if (typeof window === "undefined") return null;

  const raw = window.localStorage.getItem("currentUser");
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }

    const userObj = parsed.user ?? parsed.content?.user ?? parsed;
    const id = Number(userObj?.id ?? 0) || 0;
    const rawToken = parsed.token ?? parsed.content?.token ?? userObj?.token;
    const token = typeof rawToken === "string" ? rawToken.trim() : "";

    if (!token) return null;
    return { id, token };
  } catch {
    return null;
  }
}

export default function BookingBox({
  room,
  averageRating,
  reviewCount,
  initialCheckIn = "",
  initialCheckOut = "",
  initialGuests = 1,
}: BookingBoxProps) {
  const router = useRouter();
  const maxGuests = Math.max(1, room.khach || 1);
  const todayStr = useMemo(() => formatIsoDate(new Date()), []);

  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState(
    Math.min(maxGuests, Math.max(1, Number(initialGuests) || 1))
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<BookingPayload | null>(null);

  const price = useMemo(
    () => calculateBookingPrice(room.giaTien, checkIn, checkOut),
    [room.giaTien, checkIn, checkOut]
  );

  const minCheckOut = checkIn ? addDays(checkIn, 1) : addDays(todayStr, 1);

  const handleCheckInChange = (value: string) => {
    setCheckIn(value);
    setError("");
    setConfirmation(null);
    if (checkOut && value && checkOut <= value) {
      setCheckOut(addDays(value, 1));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setConfirmation(null);

    const currentUser = readCurrentUser();
    if (!currentUser) {
      router.push("/login");
      return;
    }

    if (!checkIn || !checkOut) {
      setError("Vui lòng chọn ngày nhận phòng và trả phòng.");
      return;
    }
    if (price.nights <= 0) {
      setError("Ngày trả phòng phải sau ngày nhận phòng ít nhất 1 đêm.");
      return;
    }
    if (guests < 1 || guests > maxGuests) {
      setError(`Số lượng khách phải từ 1 đến ${maxGuests}.`);
      return;
    }

    setSubmitting(true);

    try {
      const result = await createBooking(
        {
          id: 0,
          maPhong: room.id,
          ngayDen: new Date(`${checkIn}T00:00:00.000Z`).toISOString(),
          ngayDi: new Date(`${checkOut}T00:00:00.000Z`).toISOString(),
          soLuongKhach: guests,
          maNguoiDung: currentUser.id,
        },
        currentUser.token
      );
      setConfirmation(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đặt phòng thất bại, vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <aside
      aria-label="Thông tin đặt phòng"
      className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg lg:sticky lg:top-24"
    >
      {/* Giá + Đánh giá */}
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-neutral-900">
          <span className="text-2xl font-bold">${room.giaTien}</span>{" "}
          <span className="text-sm text-neutral-600">/ đêm</span>
        </p>

        <div className="flex items-center gap-1 text-sm">
          <span className="text-[#FF385C]" aria-hidden="true">
            ★
          </span>
          <span className="font-semibold text-neutral-900">
            {averageRating !== null ? averageRating.toFixed(1) : "Mới"}
          </span>
          {reviewCount > 0 && (
            <a
              href="#reviews"
              className="text-neutral-500 underline-offset-2 hover:underline"
            >
              ({reviewCount} đánh giá)
            </a>
          )}
        </div>
      </div>

      {/* Form đặt phòng */}
      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div className="overflow-hidden rounded-xl border border-gray-300">
          <div className="grid grid-cols-2 divide-x divide-gray-300 border-b border-gray-300">
            <label className="block p-3">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-800">
                Nhận phòng
              </span>
              <input
                type="date"
                name="checkIn"
                min={todayStr}
                value={checkIn}
                onChange={(e) => handleCheckInChange(e.target.value)}
                required
                className="mt-1 w-full cursor-pointer bg-transparent text-sm text-neutral-900 outline-none"
              />
            </label>

            <label className="block p-3">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-800">
                Trả phòng
              </span>
              <input
                type="date"
                name="checkOut"
                min={minCheckOut}
                value={checkOut}
                onChange={(e) => {
                  setCheckOut(e.target.value);
                  setError("");
                  setConfirmation(null);
                }}
                required
                className="mt-1 w-full cursor-pointer bg-transparent text-sm text-neutral-900 outline-none"
              />
            </label>
          </div>

          <div className="flex items-center justify-between p-3">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-800">
                Khách
              </span>
              <p className="mt-0.5 text-sm text-neutral-900">
                {guests} khách{" "}
                <span className="text-xs text-neutral-500">(tối đa {maxGuests})</span>
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Giảm số khách"
                disabled={guests <= 1}
                onClick={() => setGuests((g) => Math.max(1, g - 1))}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gray-300 text-neutral-700 transition hover:border-neutral-900 disabled:cursor-not-allowed disabled:opacity-30"
              >
                -
              </button>
              <span className="w-5 text-center text-sm font-semibold">{guests}</span>
              <button
                type="button"
                aria-label="Tăng số khách"
                disabled={guests >= maxGuests}
                onClick={() => setGuests((g) => Math.min(maxGuests, g + 1))}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gray-300 text-neutral-700 transition hover:border-neutral-900 disabled:cursor-not-allowed disabled:opacity-30"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full cursor-pointer rounded-xl bg-[#FF385C] py-3 text-base font-semibold text-white transition hover:bg-[#E31C5F] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Đang gửi đặt phòng..." : "Đặt phòng"}
        </button>
      </form>

      <p className="mt-3 text-center text-xs text-neutral-500">
        Bạn vẫn chưa bị trừ tiền ngay lúc này
      </p>

      {/* Bảng tính giá */}
      {price.nights > 0 && (
        <div className="mt-5 space-y-3 border-t border-gray-200 pt-5 text-sm text-neutral-700">
          <div className="flex items-center justify-between">
            <span className="underline decoration-gray-300 underline-offset-2">
              ${room.giaTien} × {price.nights} đêm
            </span>
            <span>${price.roomSubtotal}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="underline decoration-gray-300 underline-offset-2">
              Phí dịch vụ (10%)
            </span>
            <span>${price.serviceFee}</span>
          </div>
          <div className="flex items-center justify-between border-t border-gray-200 pt-3 text-base font-bold text-neutral-900">
            <span>Tổng trước thuế</span>
            <span>${price.total}</span>
          </div>
        </div>
      )}

      {/* Trạng thái lỗi / thành công */}
      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {confirmation && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
        >
          <p className="font-semibold">Đặt phòng thành công!</p>
          <p className="mt-1 text-xs text-emerald-800">
            {confirmation.id ? `Mã đặt phòng #${confirmation.id} · ` : ""}
            {checkIn} → {checkOut} · {guests} khách
            {price.total > 0 ? ` · Tổng $${price.total}` : ""}
          </p>
        </div>
      )}
    </aside>
  );
}
