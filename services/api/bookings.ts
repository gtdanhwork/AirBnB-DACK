import "server-only";

import type {
  BookingHistoryItem,
  CreateBookingInput,
  DatPhongViewModel,
} from "@/types/dto";
import { apiClient } from "./api-client";
import { ApiError } from "./api-error";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function unwrapArray(response: unknown): unknown[] {
  let value = response;

  for (let depth = 0; depth < 4; depth += 1) {
    if (Array.isArray(value)) {
      return value;
    }
    if (!isRecord(value)) {
      break;
    }
    if ("content" in value) {
      value = value.content;
    } else if ("data" in value) {
      value = value.data;
    } else {
      break;
    }
  }

  throw new Error("The booking service returned an invalid booking list.");
}

function unwrapRecord(response: unknown): Record<string, unknown> {
  let value = response;

  for (let depth = 0; depth < 4; depth += 1) {
    if (!isRecord(value)) {
      break;
    }
    if ("content" in value) {
      value = value.content;
    } else if ("data" in value) {
      value = value.data;
    } else {
      return value;
    }
  }

  throw new Error("The room service returned an invalid room record.");
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

type ParsedBooking = Omit<
  DatPhongViewModel,
  "maPhong" | "ngayDen" | "ngayDi"
> &
  Required<Pick<DatPhongViewModel, "maPhong" | "ngayDen" | "ngayDi">>;

function parseBooking(value: unknown): ParsedBooking {
  if (
    !isRecord(value) ||
    !isPositiveInteger(value.maPhong) ||
    typeof value.ngayDen !== "string" ||
    Number.isNaN(Date.parse(value.ngayDen)) ||
    typeof value.ngayDi !== "string" ||
    Number.isNaN(Date.parse(value.ngayDi))
  ) {
    throw new Error("The booking service returned an invalid booking record.");
  }

  return {
    id: isPositiveInteger(value.id) ? value.id : undefined,
    maPhong: value.maPhong,
    ngayDen: value.ngayDen,
    ngayDi: value.ngayDi,
    soLuongKhach: isPositiveInteger(value.soLuongKhach)
      ? value.soLuongKhach
      : undefined,
  };
}

function validateRoomImageUrl(value: string): string {
  const imageUrl = value.trim();
  if (imageUrl.startsWith("/") && !imageUrl.startsWith("//")) {
    return imageUrl;
  }

  let url: URL;
  try {
    url = new URL(imageUrl);
  } catch {
    throw new Error("The room service returned an invalid image URL.");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("The room service returned an invalid image URL.");
  }

  return imageUrl;
}

function parseRoom(
  response: unknown,
  roomId: number,
): Pick<BookingHistoryItem, "roomImage" | "roomName"> {
  const room = unwrapRecord(response);
  const roomName =
    typeof room.tenPhong === "string" && room.tenPhong.trim()
      ? room.tenPhong.trim()
      : `Room #${roomId}`;

  return {
    roomName,
    roomImage:
      typeof room.hinhAnh === "string" && room.hinhAnh.trim()
        ? validateRoomImageUrl(room.hinhAnh)
        : undefined,
  };
}

async function getRoom(roomId: number) {
  const response = await apiClient.get<unknown>(`/api/phong-thue/${roomId}`);
  return parseRoom(response, roomId);
}

function getRoomFailureMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof TypeError) {
    return "Could not connect to the room service.";
  }

  throw error;
}

async function getBookingsForUser(userId: number): Promise<ParsedBooking[]> {
  if (!isPositiveInteger(userId)) {
    throw new Error("A valid user ID is required.");
  }

  const response = await apiClient.get<unknown>(
    `/api/dat-phong/lay-theo-nguoi-dung/${userId}`,
  );
  return unwrapArray(response).map(parseBooking);
}

export async function hasCompletedRoomBooking(
  userId: number,
  roomId: number,
): Promise<boolean> {
  if (!isPositiveInteger(roomId)) {
    throw new Error("A valid room ID is required.");
  }

  let bookings: ParsedBooking[];
  try {
    bookings = await getBookingsForUser(userId);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return false;
    }
    throw error;
  }

  const today = new Date().toISOString().slice(0, 10);
  return bookings.some(
    (booking) =>
      booking.maPhong === roomId &&
      booking.ngayDi.slice(0, 10) < today,
  );
}

export async function getUserBookingHistory(
  userId: number,
): Promise<BookingHistoryItem[]> {
  const bookings = await getBookingsForUser(userId);
  const roomIds = [...new Set(bookings.map((booking) => booking.maPhong))];
  const roomResults = await Promise.allSettled(
    roomIds.map(async (roomId) => [roomId, await getRoom(roomId)] as const),
  );
  const rooms = new Map<
    number,
    Pick<BookingHistoryItem, "roomImage" | "roomName">
  >();
  const roomErrors = new Map<number, string>();

  for (let index = 0; index < roomResults.length; index += 1) {
    const result = roomResults[index];
    const roomId = roomIds[index];

    if (result.status === "fulfilled") {
      rooms.set(result.value[0], result.value[1]);
    } else {
      roomErrors.set(roomId, getRoomFailureMessage(result.reason));
    }
  }

  return bookings
    .map((booking) => {
      const roomId = booking.maPhong;
      const room = rooms.get(roomId);

      return {
        bookingId: booking.id,
        roomId,
        arrivalDate: booking.ngayDen,
        departureDate: booking.ngayDi,
        guestCount: booking.soLuongKhach,
        roomName: room?.roomName ?? `Room #${roomId}`,
        roomImage: room?.roomImage,
        roomDetailsError: roomErrors.get(roomId),
      };
    })
    .sort(
      (first, second) =>
        Date.parse(second.arrivalDate) - Date.parse(first.arrivalDate),
    );
}

export async function createRoomBooking(
  booking: CreateBookingInput,
): Promise<void> {
  await apiClient.post<unknown, CreateBookingInput>("/api/dat-phong", booking);
}
