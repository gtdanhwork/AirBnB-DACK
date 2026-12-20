"use client";

import { useActionState, useState } from "react";
import { reserveRoomAction } from "../actions";
import type { BookingActionState } from "../booking.types";
import { getStayNights, getTodayDate } from "../booking-utils";
import styles from "./BookingBox.module.scss";

const initialState: BookingActionState = {};

export default function BookingBox({
  roomId,
  pricePerNight,
  maxGuests,
}: {
  roomId: number;
  pricePerNight: number;
  maxGuests: number;
}) {
  const [arrivalDate, setArrivalDate] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [state, formAction, isPending] = useActionState(
    reserveRoomAction.bind(null, roomId),
    initialState,
  );
  const nights = getStayNights(arrivalDate, departureDate);
  const formattedPrice = formatCurrency(pricePerNight);

  return (
    <aside aria-label="Thông tin đặt phòng" className={styles.box}>
      <p className={styles.price}>
        <strong>{formattedPrice}</strong> / đêm
      </p>
      <form action={formAction} className={styles.form}>
        <label>
          Nhận phòng
          <input
            aria-label="Ngày nhận phòng"
            min={getTodayDate()}
            name="ngayDen"
            onChange={(event) => setArrivalDate(event.target.value)}
            required
            type="date"
            value={arrivalDate}
          />
        </label>
        <label>
          Trả phòng
          <input
            aria-label="Ngày trả phòng"
            min={arrivalDate || getTodayDate()}
            name="ngayDi"
            onChange={(event) => setDepartureDate(event.target.value)}
            required
            type="date"
            value={departureDate}
          />
        </label>
        <label>
          Khách
          <select defaultValue="1" name="soLuongKhach">
            {Array.from(
              { length: Math.min(Math.max(maxGuests, 1), 16) },
              (_, index) => index + 1,
            ).map((count) => (
              <option key={count} value={count}>
                {count} khách
              </option>
            ))}
          </select>
        </label>

        <div aria-live="polite" className={styles.total}>
          <span>
            {nights === null
              ? "Tổng tiền"
              : `${formattedPrice} × ${nights} đêm`}
          </span>
          <strong>
            {nights === null ? "Chọn ngày" : formatCurrency(pricePerNight * nights)}
          </strong>
        </div>

        {state.error && (
          <p className={styles.error} role="alert">
            {state.error}
          </p>
        )}

        <button disabled={isPending} type="submit">
          {isPending ? "Đang gửi yêu cầu..." : "Đặt phòng"}
        </button>
      </form>
    </aside>
  );
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    currency: "USD",
    maximumFractionDigits: 0,
    style: "currency",
  }).format(amount);
}
