"use client";

import { useEffect, useState } from "react";

interface RoomGalleryProps {
  title: string;
  mainImage: string;
  locationImage?: string;
  locationLabel?: string;
}

export default function RoomGallery({
  title,
  mainImage,
  locationImage,
  locationLabel,
}: RoomGalleryProps) {
  const [failedSrcs, setFailedSrcs] = useState<string[]>([]);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const validMain = mainImage && !failedSrcs.includes(mainImage) ? mainImage : "";
  const validLocation =
    locationImage && locationImage !== mainImage && !failedSrcs.includes(locationImage)
      ? locationImage
      : "";

  const markFailed = (src: string) => {
    setFailedSrcs((prev) => (prev.includes(src) ? prev : [...prev, src]));
  };

  useEffect(() => {
    if (!lightboxSrc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxSrc(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxSrc]);

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl bg-gray-100">
        {validMain && validLocation ? (
          <div className="grid grid-cols-1 gap-2 md:h-[440px] md:grid-cols-3">
            <button
              type="button"
              onClick={() => setLightboxSrc(validMain)}
              className="group relative h-72 w-full cursor-pointer overflow-hidden bg-gray-200 md:col-span-2 md:h-full"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={validMain}
                alt={title}
                onError={() => markFailed(validMain)}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
              />
            </button>

            <button
              type="button"
              onClick={() => setLightboxSrc(validLocation)}
              className="group relative hidden h-full w-full cursor-pointer overflow-hidden bg-gray-200 md:block"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={validLocation}
                alt={locationLabel || title}
                onError={() => markFailed(validLocation)}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              />
              {locationLabel && (
                <span className="absolute bottom-3 left-3 rounded-lg bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
                  Khu vực: {locationLabel}
                </span>
              )}
            </button>
          </div>
        ) : validMain ? (
          <button
            type="button"
            onClick={() => setLightboxSrc(validMain)}
            className="group relative block h-72 w-full cursor-pointer overflow-hidden bg-gray-200 sm:h-96 md:h-[440px]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={validMain}
              alt={title}
              onError={() => markFailed(validMain)}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
            />
          </button>
        ) : (
          <div className="flex h-72 w-full items-center justify-center bg-gray-100 text-sm text-neutral-500 sm:h-96">
            Chưa có hình ảnh cho chỗ ở này
          </div>
        )}

        {validMain && (
          <button
            type="button"
            onClick={() => setLightboxSrc(validMain)}
            className="absolute bottom-4 right-4 cursor-pointer rounded-lg border border-neutral-900 bg-white/95 px-3.5 py-2 text-xs font-semibold text-neutral-900 shadow-sm transition hover:bg-white"
          >
            Xem ảnh lớn
          </button>
        )}
      </div>

      {lightboxSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Xem ảnh phòng"
          onClick={() => setLightboxSrc(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxSrc(null)}
            aria-label="Đóng xem ảnh"
            className="absolute right-5 top-5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-xl text-white transition hover:bg-white/25"
          >
            ×
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightboxSrc}
            alt={title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[92vw] rounded-xl object-contain"
          />
        </div>
      )}
    </>
  );
}
