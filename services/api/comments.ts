import "server-only";

import type { BinhLuanViewModel, CreateCommentInput } from "@/types/dto";
import { apiClient } from "./api-client";
import { ApiError } from "./api-error";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function unwrapComments(response: unknown): unknown[] {
  let value = response;
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(value)) {
      return value;
    }
    if (!isRecord(value)) {
      break;
    }

    for (const key of ["data", "content", "items", "records", "comments"]) {
      const nested = value[key];
      if (Array.isArray(nested)) {
        return nested;
      }
    }

    let nestedRecord: Record<string, unknown> | undefined;
    for (const key of ["data", "content", "result"]) {
      const nested = value[key];
      if (isRecord(nested)) {
        nestedRecord = nested;
        break;
      }
    }
    if (!nestedRecord) {
      break;
    }
    value = nestedRecord;
  }

  if (value === undefined || value === null) {
    return [];
  }
  throw new Error("The comment service returned an invalid comment list.");
}

function parseComment(
  value: unknown,
  roomId: number,
): BinhLuanViewModel | null {
  if (!isRecord(value) || Number(value.maPhong) !== roomId) {
    return null;
  }

  const score = Number(value.saoBinhLuan);
  const reviewerId = Number(value.maNguoiBinhLuan);
  const reviewerName = [
    value.tenNguoiBinhLuan,
    value.name,
    value.userName,
    value.hoTen,
  ].find((candidate): candidate is string =>
    typeof candidate === "string" && Boolean(candidate.trim()),
  );
  const comment: BinhLuanViewModel = {
    maPhong: roomId,
    ...(Number.isSafeInteger(Number(value.id)) && Number(value.id) > 0
      ? { id: Number(value.id) }
      : {}),
    ...(Number.isSafeInteger(reviewerId) && reviewerId > 0
      ? { maNguoiBinhLuan: reviewerId }
      : {}),
    ...(typeof value.ngayBinhLuan === "string" &&
    !Number.isNaN(Date.parse(value.ngayBinhLuan))
      ? { ngayBinhLuan: value.ngayBinhLuan }
      : {}),
    ...(typeof value.noiDung === "string"
      ? { noiDung: value.noiDung.trim() }
      : {}),
    ...(Number.isSafeInteger(score) && score >= 1 && score <= 5
      ? { saoBinhLuan: score }
      : {}),
    ...(reviewerName ? { tenNguoiBinhLuan: reviewerName.trim() } : {}),
  };

  if (!comment.noiDung && comment.saoBinhLuan === undefined) {
    return null;
  }
  return comment;
}

export async function getRoomComments(
  roomId: number,
): Promise<BinhLuanViewModel[]> {
  if (!Number.isSafeInteger(roomId) || roomId < 1) {
    throw new Error("A valid room ID is required.");
  }

  let response: unknown;
  try {
    response = await apiClient.get<unknown>(
      `/api/binh-luan/lay-binh-luan-theo-phong/${roomId}`,
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return [];
    }
    throw error;
  }

  return unwrapComments(response)
    .map((comment) => parseComment(comment, roomId))
    .filter((comment): comment is BinhLuanViewModel => comment !== null)
    .sort(
      (first, second) =>
        Date.parse(second.ngayBinhLuan ?? "") -
        Date.parse(first.ngayBinhLuan ?? ""),
    );
}

export async function getRoomRating(roomId: number): Promise<number> {
  const ratings = (await getRoomComments(roomId))
    .map((comment) => comment.saoBinhLuan)
    .filter((rating): rating is number => rating !== undefined);
  if (!ratings.length) {
    return 0;
  }

  return (
    Math.round(
      (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length) * 10,
    ) / 10
  );
}

export async function createRoomComment(
  comment: CreateCommentInput,
): Promise<void> {
  await apiClient.post<unknown, CreateCommentInput>("/api/binh-luan", comment);
}
