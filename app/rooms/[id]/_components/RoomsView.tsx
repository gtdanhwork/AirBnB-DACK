"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { RoomItem } from "@/services/roomService";

interface RoomsViewProps {
  rooms: RoomItem[];
  locationTitle: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  hasError?: boolean;
}

type AmenityFilter = "wifi" | "bep" | "dieuHoa" | "mayGiat" | "hoBoi";

const FILTER_OPTIONS: { key: AmenityFilter; label: string }[] = [
  { key: "wifi", label: "Wifi" },
  { key: "bep", label: "Bếp" },
  { key: "dieuHoa", label: "Điều hòa" },
  { key: "mayGiat", label: "Máy giặt" },
  { key: "hoBoi", label: "Hồ bơi" },
];

function getAmenitySummary(room: RoomItem): string {
  const items: string[] = [];
  if (room.wifi) items.push("Wifi");
  if (room.bep) items.push("Bếp");
  if (room.dieuHoa) items.push("Điều hòa nhiệt độ");
  if (room.mayGiat) items.push("Máy giặt");
  if (room.doXe) items.push("Đỗ xe");
  if (room.hoBoi) items.push("Hồ bơi");
  return items.length > 0 ? items.join(" · ") : "Tiện nghi cơ bản";
}

export default function RoomsView({
  rooms,
  locationTitle,
  checkIn,
  checkOut,
  guests = 0,
  hasError = false,
}: RoomsViewProps) {
  const [activeFilters, setActiveFilters] = useState<AmenityFilter[]>([]);
  const [sortPriceAsc, setSortPriceAsc] = useState(false);
  const [likedIds, setLikedIds] = useState<number[]>([]);

  const toggleFilter = (key: AmenityFilter) => {
    setActiveFilters((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const toggleLike = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredRooms = useMemo(() => {
    let result = rooms.filter((room) => {
      if (guests > 0 && room.khach < guests) return false;
      return activeFilters.every((filterKey) => room[filterKey]);
    });

    if (sortPriceAsc) {
      result = [...result].sort((a, b) => a.giaTien - b.giaTien);
    }
    return result;
  }, [rooms, guests, activeFilters, sortPriceAsc]);

  return (
    <section className="min-h-screen bg-white text-neutral-900">
      <div className="mx-auto max-w-5xl px-6 py-8">
        {/* Thông tin tóm tắt */}
        <p className="text-sm text-neutral-600">
          {filteredRooms.length} chỗ ở
          {checkIn && checkOut ? ` · ${checkIn} → ${checkOut}` : ""} {guests > 0 ? ` · ${guests} khách` : ""}
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">
          Chỗ ở tại {locationTitle}
        </h1>

        {/* Thanh filter chips */}
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSortPriceAsc((prev) => !prev)}
            className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm transition ${
              sortPriceAsc
                ? "border-neutral-900 bg-neutral-900 text-white"
                : "border-gray-300 bg-white text-neutral-800 hover:border-neutral-900"
            }`}
          >
            Giá tăng dần
          </button>

          {FILTER_OPTIONS.map((opt) => {
            const isActive = activeFilters.includes(opt.key);
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => toggleFilter(opt.key)}
                className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm transition ${
                  isActive
                    ? "border-neutral-900 bg-neutral-900 text-white"
                    : "border-gray-300 bg-white text-neutral-800 hover:border-neutral-900"
                }`}
              >
                {opt.label}
              </button>
            );
          })}

          {(activeFilters.length > 0 || sortPriceAsc) && (
            <button
              type="button"
              onClick={() => {
                setActiveFilters([]);
                setSortPriceAsc(false);
              }}
              className="cursor-pointer px-3 py-1.5 text-sm font-medium text-rose-600 hover:underline"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>

        <hr className="my-5 border-gray-200" />

        {/* Danh sách phòng */}
        {hasError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-600">
            Không thể tải danh sách phòng. Hãy kiểm tra{" "}
            <code className="font-semibold">CYBERSOFT_TOKEN_SECRET</code> trong{" "}
            <code>Vercel Project Settings → Environment Variables</code>, sau đó redeploy.
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-10 text-center">
            <p className="text-base font-medium text-neutral-800">
              Không tìm thấy phòng phù hợp
            </p>
            <p className="mt-1 text-sm text-neutral-500">
              Thử bỏ bớt bộ lọc tiện nghi hoặc chọn khu vực khác.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredRooms.map((room) => {
              const isLiked = likedIds.includes(room.id);
              const detailParams = new URLSearchParams();
              if (checkIn) detailParams.set("checkIn", checkIn);
              if (checkOut) detailParams.set("checkOut", checkOut);
              if (guests > 0) detailParams.set("guests", String(guests));
              const detailQuery = detailParams.toString();
              const detailHref = detailQuery ? `/rooms/${room.id}?${detailQuery}` : `/rooms/${room.id}`;

              return (
                <Link
                  key={room.id}
                  href={detailHref}
                  className="group flex flex-col gap-5 py-6 transition sm:flex-row"
                >
                  {/* Ảnh phòng */}
                  <div className="relative h-56 w-full shrink-0 overflow-hidden rounded-xl bg-gray-200 sm:h-48 sm:w-72">
                    {room.hinhAnh ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={room.hinhAnh}
                        alt={room.tenPhong}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm text-neutral-400">
                        Chưa có ảnh
                      </div>
                    )}
                  </div>

                  {/* Chi tiết phòng */}
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <p className="truncate text-xs text-neutral-500">
                          Chỗ ở tại {locationTitle}
                        </p>

                        <button
                          type="button"
                          onClick={(e) => toggleLike(e, room.id)}
                          aria-label="Lưu phòng yêu thích"
                          className="shrink-0 cursor-pointer rounded-full p-1 hover:bg-gray-100"
                        >
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill={isLiked ? "#FF385C" : "none"}
                            stroke={isLiked ? "#FF385C" : "currentColor"}
                            strokeWidth="1.8"
                          >
                            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                          </svg>
                        </button>
                      </div>

                      <h2 className="mt-0.5 line-clamp-2 text-lg font-medium text-neutral-900 group-hover:text-neutral-700">
                        {room.tenPhong}
                      </h2>

                      <div className="my-2.5 h-px w-8 bg-gray-300" />

                      <p className="text-sm text-neutral-500">
                        {room.khach} khách · {room.phongNgu} phòng ngủ · {room.giuong} giường ·{" "}
                        {room.phongTam} phòng tắm
                      </p>
                      <p className="mt-1 truncate text-sm text-neutral-500">
                        {getAmenitySummary(room)}
                      </p>
                    </div>

                    <div className="mt-4 flex items-end justify-end">
                      <p className="text-base text-neutral-900">
                        <span className="font-bold">${room.giaTien}</span>{" "}
                        <span className="text-sm text-neutral-600">/ đêm</span>
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}