"use client";

import { useState, type FormEvent } from "react";
import type { LocationRecord } from "@/types/dto";
import styles from "./HomeSearch.module.scss";

export default function HomeSearch({
  locations,
}: {
  locations: LocationRecord[];
}) {
  const [destination, setDestination] = useState("");
  const [selectedLocationId, setSelectedLocationId] = useState("");
  const [error, setError] = useState("");

  function handleDestinationChange(value: string) {
    setDestination(value);
    const selectedLocation = locations.find(
      (location) =>
        getLocationLabel(location).toLocaleLowerCase("vi") ===
        value.trim().toLocaleLowerCase("vi"),
    );
    setSelectedLocationId(selectedLocation ? String(selectedLocation.id) : "");
    setError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (!selectedLocationId) {
      event.preventDefault();
      setError("Vui lòng chọn một điểm đến trong danh sách gợi ý.");
    }
  }

  return (
    <form action="/rooms" className={styles.searchBar} method="get" onSubmit={handleSubmit}>
      <label className={styles.destination}>
        <span>Địa điểm</span>
        <input
          autoComplete="off"
          list="home-destinations"
          name="location"
          onChange={(event) => handleDestinationChange(event.currentTarget.value)}
          placeholder="Bạn sắp đi đâu?"
          type="search"
          value={destination}
        />
        <datalist id="home-destinations">
          {locations.map((location) => (
            <option key={location.id} value={getLocationLabel(location)} />
          ))}
        </datalist>
      </label>
      <input name="locationId" type="hidden" value={selectedLocationId} />
      <label className={styles.dateField}>
        <span>Nhận phòng</span>
        <input aria-label="Ngày nhận phòng" name="checkIn" type="date" />
      </label>
      <label className={styles.dateField}>
        <span>Trả phòng</span>
        <input aria-label="Ngày trả phòng" name="checkOut" type="date" />
      </label>
      <label className={styles.guests}>
        <span>Khách</span>
        <select aria-label="Số lượng khách" defaultValue="" name="guests">
          <option value="">Thêm khách</option>
          {Array.from({ length: 16 }, (_, index) => index + 1).map((count) => (
            <option key={count} value={count}>
              {count} khách
            </option>
          ))}
        </select>
      </label>
      <button aria-label="Tìm kiếm" className={styles.searchButton} type="submit">
        <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4 4" />
        </svg>
      </button>
      {error && <span className={styles.error} role="alert">{error}</span>}
    </form>
  );
}

function getLocationLabel(location: LocationRecord): string {
  const detail = [location.tinhThanh, location.quocGia]
    .filter(Boolean)
    .join(", ");
  return detail ? `${location.tenViTri}, ${detail}` : location.tenViTri;
}
