"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { LocationItem } from "@/services/locationService";

interface SearchBarProps {
  variant?: "hero" | "navbar";
}

const removeAccents = (str: string) =>
  str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();

const formatShortDate = (dateStr: string) => {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${Number(parts[2])} thg ${Number(parts[1])}`;
};

export default function SearchBar({ variant = "hero" }: SearchBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const containerRef = useRef<HTMLDivElement>(null);

  const isNavbar = variant === "navbar";

  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // null = chưa chỉnh tay, tự lấy theo query params trên URL
  const [keywordInput, setKeywordInput] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<LocationItem | null>(null);
  const [checkInInput, setCheckInInput] = useState<string | null>(null);
  const [checkOutInput, setCheckOutInput] = useState<string | null>(null);
  const [guestsInput, setGuestsInput] = useState<number | null>(null);

  const [activeDropdown, setActiveDropdown] = useState<"location" | "dates" | "guests" | null>(
    null
  );

  // Giá trị đang có trên URL (nếu người dùng đang ở /rooms?maViTri=...)
  const urlMaViTri = searchParams.get("maViTri") || "";
  const urlCheckIn = searchParams.get("checkIn") || "";
  const urlCheckOut = searchParams.get("checkOut") || "";
  const urlGuests = Number(searchParams.get("guests") || 0) || 0;

  const matchedUrlLocation = useMemo(
    () => (urlMaViTri ? locations.find((loc) => String(loc.id) === urlMaViTri) || null : null),
    [locations, urlMaViTri]
  );

  const keyword =
    keywordInput !== null
      ? keywordInput
      : matchedUrlLocation
        ? `${matchedUrlLocation.tenViTri}, ${matchedUrlLocation.tinhThanh}`
        : "";
  const checkIn = checkInInput !== null ? checkInInput : urlCheckIn;
  const checkOut = checkOutInput !== null ? checkOutInput : urlCheckOut;
  const guests = guestsInput !== null ? guestsInput : urlGuests;

  useEffect(() => {
    let cancelled = false;

    fetch("/api/locations")
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`Không thể tải vị trí (${res.status})`);
        }
        return res.json() as Promise<LocationItem[]>;
      })
      .then((data) => {
        if (!cancelled) {
          setLocations(data);
          setError("");
        }
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) {
          setError("Không thể tải danh sách vị trí (kiểm tra lại tokenCybersoft)");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredLocations = useMemo(() => {
    const cleanKey = removeAccents(keyword.trim());
    if (!cleanKey) return locations;
    return locations.filter((loc) =>
      removeAccents(`${loc.tenViTri} ${loc.tinhThanh} ${loc.quocGia}`).includes(cleanKey)
    );
  }, [locations, keyword]);

  const handleSelectLocation = (loc: LocationItem) => {
    setSelectedLocation(loc);
    setKeywordInput(`${loc.tenViTri}, ${loc.tinhThanh}`);
    setActiveDropdown(null);
  };

  const handleSearch = () => {
    const targetLocation =
      selectedLocation ||
      (keyword.trim() && filteredLocations.length > 0 ? filteredLocations[0] : null) ||
      matchedUrlLocation;

    const params = new URLSearchParams();
    if (targetLocation) {
      params.set("maViTri", String(targetLocation.id));
    } else if (!isNavbar) {
      setActiveDropdown("location");
      return;
    }

    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests > 0) params.set("guests", String(guests));

    setActiveDropdown(null);
    const query = params.toString();
    router.push(query ? `/rooms?${query}` : "/rooms");
  };

  const locationDropdown = activeDropdown === "location" && (
    <div
      onClick={(e) => e.stopPropagation()}
      className="absolute left-0 top-[calc(100%+12px)] z-50 max-h-80 w-full overflow-y-auto rounded-3xl border border-gray-200 bg-white p-3 text-neutral-800 shadow-2xl md:w-[340px]"
    >
      {loading ? (
        <p className="p-4 text-center text-sm text-neutral-500">Đang tải địa điểm...</p>
      ) : error ? (
        <p className="p-4 text-center text-sm text-red-500">{error}</p>
      ) : filteredLocations.length > 0 ? (
        <ul className="space-y-1">
          {filteredLocations.map((loc) => (
            <li
              key={loc.id}
              onClick={() => handleSelectLocation(loc)}
              className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-gray-100"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-neutral-700">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 14.5 9 2.5 2.5 0 0 1 12 11.5z" />
                </svg>
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-neutral-900">
                  {loc.tenViTri}, {loc.tinhThanh}
                </p>
                <p className="truncate text-xs text-neutral-500">{loc.quocGia}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="p-4 text-center text-sm text-neutral-500">Không tìm thấy địa điểm</p>
      )}
    </div>
  );

  const guestsDropdown = activeDropdown === "guests" && (
    <div
      onClick={(e) => e.stopPropagation()}
      className="absolute right-0 top-[calc(100%+12px)] z-50 w-64 rounded-2xl border border-gray-200 bg-white p-4 text-neutral-800 shadow-2xl"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-neutral-900">Số lượng khách</p>
          <p className="text-xs text-neutral-500">Người lớn & trẻ em</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={guests <= 0}
            onClick={() => setGuestsInput(Math.max(0, guests - 1))}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gray-300 text-neutral-700 hover:border-neutral-900 disabled:cursor-not-allowed disabled:opacity-30"
          >
            -
          </button>
          <span className="w-4 text-center text-sm font-medium">{guests}</span>
          <button
            type="button"
            onClick={() => setGuestsInput(guests + 1)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gray-300 text-neutral-700 hover:border-neutral-900"
          >
            +
          </button>
        </div>
      </div>
    </div>
  );

  // Chế độ THU GỌN nằm trong Navbar (trang /rooms và các trang con)
  if (isNavbar) {
    const dateLabel =
      checkIn && checkOut
        ? `${formatShortDate(checkIn)} - ${formatShortDate(checkOut)}`
        : checkIn
          ? formatShortDate(checkIn)
          : "Thêm ngày";

    return (
      <div ref={containerRef} className="relative z-40 w-full">
        <div className="flex items-center rounded-full border border-gray-300 bg-white py-1.5 pl-4 pr-1.5 text-sm text-neutral-900 shadow-sm transition hover:shadow-md">
          {/* Địa điểm */}
          <div className="relative flex min-w-0 flex-[1.4] items-center pr-2">
            <input
              type="text"
              value={keyword}
              onFocus={() => setActiveDropdown("location")}
              onChange={(e) => {
                setKeywordInput(e.target.value);
                setSelectedLocation(null);
                setActiveDropdown("location");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder="Khu vực bản đồ đã chọn"
              className="w-full truncate bg-transparent text-sm font-medium text-neutral-900 outline-none placeholder:text-neutral-500"
            />
            {keyword && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setKeywordInput("");
                  setSelectedLocation(null);
                }}
                aria-label="Xóa địa điểm"
                className="ml-1 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gray-200 text-[10px] text-neutral-600 hover:bg-gray-300"
              >
                ×
              </button>
            )}
            {locationDropdown}
          </div>

          <div className="h-5 w-px shrink-0 bg-gray-300" />

          {/* Ngày */}
          <div className="relative shrink-0 px-3">
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === "dates" ? null : "dates")}
              className="cursor-pointer whitespace-nowrap text-sm font-medium text-neutral-800 hover:text-black"
            >
              {dateLabel}
            </button>

            {activeDropdown === "dates" && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute left-1/2 top-[calc(100%+12px)] z-50 w-72 -translate-x-1/2 space-y-3 rounded-2xl border border-gray-200 bg-white p-4 text-neutral-800 shadow-2xl"
              >
                <div>
                  <label className="mb-1 block text-xs font-bold">Nhận phòng</label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckInInput(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Trả phòng</label>
                  <input
                    type="date"
                    min={checkIn || undefined}
                    value={checkOut}
                    onChange={(e) => setCheckOutInput(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="h-5 w-px shrink-0 bg-gray-300" />

          {/* Khách + nút tìm */}
          <div className="relative flex shrink-0 items-center gap-2 pl-3">
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === "guests" ? null : "guests")}
              className={`cursor-pointer whitespace-nowrap text-sm ${
                guests > 0 ? "font-medium text-neutral-900" : "text-neutral-500"
              }`}
            >
              {guests > 0 ? `${guests} khách` : "Thêm khách"}
            </button>
            <button
              type="button"
              onClick={handleSearch}
              aria-label="Tìm kiếm"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FF385C] text-white transition hover:bg-[#E31C5F]"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
            {guestsDropdown}
          </div>
        </div>
      </div>
    );
  }

  // Chế độ ĐẦY ĐỦ trên HeroBanner ở trang chủ (/)
  return (
    <div ref={containerRef} className="relative z-30 mx-auto w-full max-w-4xl px-4">
      <div className="flex flex-col items-stretch rounded-3xl border border-gray-200 bg-white p-1.5 text-neutral-800 shadow-lg md:flex-row md:items-center md:rounded-full">
        {/* 1. ĐỊA ĐIỂM */}
        <div
          onClick={() => setActiveDropdown("location")}
          className="relative flex flex-[1.5] cursor-pointer flex-col justify-center rounded-full px-6 py-2.5 transition hover:bg-gray-100"
        >
          <label htmlFor="search-location" className="cursor-pointer text-xs font-bold text-neutral-900">
            Địa điểm
          </label>
          <div className="flex items-center gap-1">
            <input
              id="search-location"
              type="text"
              value={keyword}
              onFocus={() => setActiveDropdown("location")}
              onChange={(e) => {
                setKeywordInput(e.target.value);
                setSelectedLocation(null);
                setActiveDropdown("location");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder="Bạn sắp đi đâu?"
              className="w-full bg-transparent text-sm text-neutral-800 outline-none placeholder:text-neutral-400"
            />
            {keyword && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setKeywordInput("");
                  setSelectedLocation(null);
                }}
                aria-label="Xóa địa điểm"
                className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gray-200 text-xs text-neutral-600 hover:bg-gray-300"
              >
                ×
              </button>
            )}
          </div>
          {locationDropdown}
        </div>

        <div className="hidden h-8 w-px bg-gray-200 md:block" />

        {/* 2. NHẬN PHÒNG */}
        <div className="flex flex-1 flex-col justify-center rounded-full px-5 py-2.5 transition hover:bg-gray-100">
          <label htmlFor="check-in" className="cursor-pointer text-xs font-bold text-neutral-900">
            Nhận phòng
          </label>
          <input
            id="check-in"
            type={checkIn ? "date" : "text"}
            placeholder="Thêm ngày"
            value={checkIn}
            onFocus={(e) => {
              e.currentTarget.type = "date";
            }}
            onBlur={(e) => {
              if (!e.currentTarget.value) e.currentTarget.type = "text";
            }}
            onChange={(e) => setCheckInInput(e.target.value)}
            className="w-full cursor-pointer bg-transparent text-sm text-neutral-800 outline-none placeholder:text-neutral-400"
          />
        </div>

        <div className="hidden h-8 w-px bg-gray-200 md:block" />

        {/* 3. TRẢ PHÒNG */}
        <div className="flex flex-1 flex-col justify-center rounded-full px-5 py-2.5 transition hover:bg-gray-100">
          <label htmlFor="check-out" className="cursor-pointer text-xs font-bold text-neutral-900">
            Trả phòng
          </label>
          <input
            id="check-out"
            type={checkOut ? "date" : "text"}
            placeholder="Thêm ngày"
            min={checkIn || undefined}
            value={checkOut}
            onFocus={(e) => {
              e.currentTarget.type = "date";
            }}
            onBlur={(e) => {
              if (!e.currentTarget.value) e.currentTarget.type = "text";
            }}
            onChange={(e) => setCheckOutInput(e.target.value)}
            className="w-full cursor-pointer bg-transparent text-sm text-neutral-800 outline-none placeholder:text-neutral-400"
          />
        </div>

        <div className="hidden h-8 w-px bg-gray-200 md:block" />

        {/* 4. KHÁCH + NÚT TÌM KIẾM */}
        <div
          onClick={() => setActiveDropdown(activeDropdown === "guests" ? null : "guests")}
          className="relative flex flex-[1.1] cursor-pointer items-center justify-between gap-2 rounded-full py-1.5 pl-5 pr-1.5 transition hover:bg-gray-100"
        >
          <div className="flex flex-col">
            <span className="text-xs font-bold text-neutral-900">Khách</span>
            <span className="text-sm text-neutral-400">
              {guests > 0 ? `${guests} khách` : "Thêm khách"}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSearch();
            }}
            aria-label="Tìm kiếm"
            className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FF385C] text-white transition hover:bg-[#E31C5F]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
          {guestsDropdown}
        </div>
      </div>
    </div>
  );
}