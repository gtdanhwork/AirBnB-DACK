"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  ApiError,
  createRoomComment,
  getRoomComments,
  getSession,
  hasCompletedRoomBooking,
} from "@/services/api";
import type { ReviewActionState } from "./review.types";

function getField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function createRoomReviewAction(
  roomId: number,
  _previousState: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  if (!Number.isSafeInteger(roomId) || roomId < 1) {
    throw new Error("A valid room ID is required.");
  }

  const session = await getSession();
  if (!session?.userId) {
    redirect(`/login?returnTo=${encodeURIComponent(`/rooms/${roomId}`)}`);
  }

  const content = getField(formData, "noiDung");
  const rating = Number(getField(formData, "saoBinhLuan"));
  if (content.length < 1 || content.length > 1000) {
    return { error: "Nội dung đánh giá cần có từ 1 đến 1.000 ký tự." };
  }
  if (!Number.isSafeInteger(rating) || rating < 1 || rating > 5) {
    return { error: "Vui lòng chọn mức đánh giá từ 1 đến 5 sao." };
  }

  try {
    const hasCompletedBooking = await hasCompletedRoomBooking(
      session.userId,
      roomId,
    );
    if (!hasCompletedBooking) {
      return {
        error: "Chỉ khách đã hoàn tất đặt phòng này mới có thể gửi đánh giá.",
      };
    }

    const comments = await getRoomComments(roomId);
    if (
      comments.some(
        (comment) => comment.maNguoiBinhLuan === session.userId,
      )
    ) {
      return { error: "Bạn đã gửi đánh giá cho chỗ nghỉ này." };
    }

    await createRoomComment({
      maPhong: roomId,
      maNguoiBinhLuan: session.userId,
      ngayBinhLuan: new Date().toISOString(),
      noiDung: content,
      saoBinhLuan: rating,
    });
    revalidatePath(`/rooms/${roomId}`);
    return { success: "Cảm ơn bạn đã chia sẻ đánh giá về chỗ nghỉ này." };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect(`/login?returnTo=${encodeURIComponent(`/rooms/${roomId}`)}`);
    }
    if (error instanceof ApiError && error.status === 400) {
      return {
        error: "Đánh giá chưa hợp lệ. Vui lòng kiểm tra lại nội dung và số sao.",
      };
    }
    if (error instanceof ApiError) {
      return {
        error: "Không thể gửi đánh giá lúc này. Vui lòng thử lại.",
      };
    }
    if (error instanceof TypeError) {
      return {
        error: "Không thể kết nối đến dịch vụ đánh giá. Vui lòng thử lại.",
      };
    }

    throw error;
  }
}
