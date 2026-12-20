"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { LocationRecord } from "@/types/dto";
import styles from "./RoomFilters.module.scss";

const MAX_PRICE = 2000;

export default function RoomFilters({
  locations,
  locationError,
}: {
  locations: LocationRecord[];
  locationError: string;
}) {
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  return (
    <RoomFilterForm
      key={queryString}
      locationError={locationError}
      locations={locations}
      queryString={queryString}
    />
  );
}

function RoomFilterForm({
  locations,
  locationError,
  queryString,
}: {
  locations: LocationRecord[];
  locationError: string;
  queryString: string;
}) {
  const router = useRouter();
  const searchParams = new URLSearchParams(queryString);
  const requestedLocation = searchParams.get("locationId") ?? "";
  const requestedMinPrice = parseFilterPrice(searchParams.get("minPrice"));
  const requestedMaxPrice = parseFilterPrice(searchParams.get("maxPrice"));
  const validPriceRange =
    requestedMinPrice === undefined ||
    requestedMaxPrice === undefined ||
    requestedMinPrice <= requestedMaxPrice;
  const [locationId, setLocationId] = useState(
    locations.some((location) => String(location.id) === requestedLocation)
      ? requestedLocation
      : "",
  );
  const [minPrice, setMinPrice] = useState(
    String(validPriceRange ? requestedMinPrice ?? 0 : 0),
  );
  const [maxPrice, setMaxPrice] = useState(
    String(validPriceRange ? requestedMaxPrice ?? MAX_PRICE : MAX_PRICE),
  );
  const [priceEnabled, setPriceEnabled] = useState(
    validPriceRange &&
      (requestedMinPrice !== undefined || requestedMaxPrice !== undefined),
  );
  const [guests, setGuests] = useState(searchParams.get("guests") ?? "");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams(queryString);
    params.set("pageIndex", "1");
    if (!params.has("pageSize")) {
      params.set("pageSize", "12");
    }

    const selectedLocation = locations.find(
      (location) => String(location.id) === locationId,
    );
    if (selectedLocation) {
      params.set("locationId", String(selectedLocation.id));
      params.set(
        "location",
        [selectedLocation.tenViTri, selectedLocation.tinhThanh]
          .filter(Boolean)
          .join(", "),
      );
    } else {
      params.delete("locationId");
      params.delete("location");
    }

    if (priceEnabled) {
      params.set("minPrice", minPrice);
      params.set("maxPrice", maxPrice);
    } else {
      params.delete("minPrice");
      params.delete("maxPrice");
    }

    if (guests) {
      params.set("guests", guests);
    } else {
      params.delete("guests");
    }

    router.push(`/rooms?${params.toString()}`, { scroll: false });
  }

  function clearFilters() {
    const params = new URLSearchParams(queryString);
    for (const key of ["locationId", "location", "minPrice", "maxPrice", "guests"]) {
      params.delete(key);
    }
    params.set("pageIndex", "1");
    setLocationId("");
    setMinPrice("0");
    setMaxPrice(String(MAX_PRICE));
    setPriceEnabled(false);
    setGuests("");
    router.push(`/rooms?${params.toString()}`, { scroll: false });
  }

  function updateMinPrice(value: string) {
    const next = Number(value);
    setMinPrice(String(Math.min(next, Number(maxPrice))));
    setPriceEnabled(true);
  }

  function updateMaxPrice(value: string) {
    const next = Number(value);
    setMaxPrice(String(Math.max(next, Number(minPrice))));
    setPriceEnabled(true);
  }

  return (
    <aside aria-labelledby="room-filters-heading" className={styles.sidebar}>
      <div className={styles.heading}>
        <h2 id="room-filters-heading">Bộ lọc</h2>
        <button onClick={clearFilters} type="button">Xóa tất cả</button>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.field}>
          <span>Địa điểm</span>
          <select
            onChange={(event) => setLocationId(event.currentTarget.value)}
            value={locationId}
          >
            <option value="">Tất cả địa điểm</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {[location.tenViTri, location.tinhThanh]
                  .filter(Boolean)
                  .join(", ")}
              </option>
            ))}
          </select>
        </label>
        {locationError && (
          <p className={styles.error} role="status">{locationError}</p>
        )}

        <fieldset className={styles.priceFilter}>
          <legend>Khoảng giá mỗi đêm</legend>
          <p className={styles.priceSummary}>
            {priceEnabled
              ? `$${Number(minPrice)} – $${Number(maxPrice)} USD`
              : "Mọi mức giá"}
          </p>
          <div className={styles.rangeInputs}>
            <label>
              <span className={styles.visuallyHidden}>Giá thấp nhất</span>
              <input
                aria-label="Giá thấp nhất"
                max={MAX_PRICE}
                min="0"
                onChange={(event) => updateMinPrice(event.currentTarget.value)}
                step="10"
                type="range"
                value={minPrice}
              />
            </label>
            <label>
              <span className={styles.visuallyHidden}>Giá cao nhất</span>
              <input
                aria-label="Giá cao nhất"
                max={MAX_PRICE}
                min="0"
                onChange={(event) => updateMaxPrice(event.currentTarget.value)}
                step="10"
                type="range"
                value={maxPrice}
              />
            </label>
          </div>
          <div aria-hidden="true" className={styles.rangeLabels}>
            <span>$0</span>
            <span>$2.000+</span>
          </div>
          <div className={styles.priceValues}>
            <label>
              Từ
              <input
                inputMode="numeric"
                max={MAX_PRICE}
                min="0"
                onChange={(event) => updateMinPrice(event.currentTarget.value)}
                step="10"
                type="number"
                value={minPrice}
              />
            </label>
            <label>
              Đến
              <input
                inputMode="numeric"
                max={MAX_PRICE}
                min="0"
                onChange={(event) => updateMaxPrice(event.currentTarget.value)}
                step="10"
                type="number"
                value={maxPrice}
              />
            </label>
          </div>
          <button
            className={styles.priceToggle}
            onClick={() => setPriceEnabled(!priceEnabled)}
            type="button"
          >
            {priceEnabled ? "Bỏ lọc giá" : "Áp dụng khoảng giá"}
          </button>
        </fieldset>

        <label className={styles.field}>
          <span>Số lượng khách</span>
          <select
            onChange={(event) => setGuests(event.currentTarget.value)}
            value={guests}
          >
            <option value="">Không giới hạn</option>
            {Array.from({ length: 16 }, (_, index) => index + 1).map((count) => (
              <option key={count} value={count}>
                Tối thiểu {count} khách
              </option>
            ))}
          </select>
        </label>

        <button className={styles.applyButton} type="submit">
          Áp dụng bộ lọc
        </button>
      </form>
    </aside>
  );
}

function parseFilterPrice(value: string | null): number | undefined {
  if (!value?.trim()) {
    return undefined;
  }
  const price = Number(value);
  return Number.isFinite(price) && price >= 0 && price <= MAX_PRICE
    ? price
    : undefined;
}
