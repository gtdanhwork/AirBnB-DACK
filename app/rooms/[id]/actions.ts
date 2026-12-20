"use server";

import { redirect } from "next/navigation";
import {
  ApiError,
  createRoomBooking,
  getRoomById,
  getSession,
} from "@/services/api";
import type { BookingActionState } from "./booking.types";
import { getStayNights, getTodayDate } from "./booking-utils";

function getField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function reserveRoomAction(
  roomId: number,
  _previousState: BookingActionState,
  formData: FormData,
): Promise<BookingActionState> {
  if (!Number.isSafeInteger(roomId) || roomId < 1) {
    throw new Error("A valid room ID is required.");
  }

  const session = await getSession();
  if (!session?.userId) {
    redirect(`/login?returnTo=${encodeURIComponent(`/rooms/${roomId}`)}`);
  }

  const arrivalDate = getField(formData, "ngayDen");
  const departureDate = getField(formData, "ngayDi");
  const guestsValue = getField(formData, "soLuongKhach");
  const guests = Number(guestsValue);
  const nights = getStayNights(arrivalDate, departureDate);

  if (!arrivalDate || !departureDate || nights === null) {
    return {
      error: "Vui lòng chọn ngày nhận phòng và ngày trả phòng hợp lệ.",
    };
  }
  if (arrivalDate < getTodayDate()) {
    return { error: "Ngày nhận phòng không thể ở trong quá khứ." };
  }
  if (!Number.isSafeInteger(guests) || guests < 1 || guests > 16) {
    return { error: "Vui lòng chọn số lượng khách hợp lệ." };
  }

  try {
    const room = await getRoomById(roomId);
    if (guests > (room.khach ?? 1)) {
      return {
        error: `Chỗ nghỉ này chỉ phục vụ tối đa ${room.khach ?? 1} khách.`,
      };
    }

    await createRoomBooking({
      maPhong: room.id,
      ngayDen: `${arrivalDate}T00:00:00.000Z`,
      ngayDi: `${departureDate}T00:00:00.000Z`,
      soLuongKhach: guests,
      maNguoiDung: session.userId,
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect(`/login?returnTo=${encodeURIComponent(`/rooms/${roomId}`)}`);
    }
    if (error instanceof ApiError && error.status === 404) {
      return { error: "Không tìm thấy chỗ nghỉ này để đặt phòng." };
    }
    if (error instanceof ApiError && error.status === 409) {
      return {
        error: "Chỗ nghỉ không còn trống trong thời gian đã chọn.",
      };
    }
    if (error instanceof ApiError && error.status === 400) {
      return {
        error: "Thông tin đặt phòng không hợp lệ. Vui lòng kiểm tra lại ngày và số khách.",
      };
    }
    if (error instanceof ApiError) {
      return {
        error: "Không thể hoàn tất đặt phòng. Vui lòng kiểm tra thông tin và thử lại.",
      };
    }
    if (error instanceof TypeError) {
      return {
        error: "Không thể kết nối đến dịch vụ đặt phòng. Vui lòng thử lại.",
      };
    }

    throw error;
  }

  redirect("/profile");
}
