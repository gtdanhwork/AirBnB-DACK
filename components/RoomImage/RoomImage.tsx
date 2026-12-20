"use client";

import Image from "next/image";
import { useState } from "react";

const FALLBACK_IMAGE_URL =
  "https://dummyimage.com/600x400/999/fff&text=None";

export default function RoomImage({
  imageUrl,
  alt,
  sizes,
  priority = false,
}: {
  imageUrl?: string;
  alt: string;
  sizes: string;
  priority?: boolean;
}) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const validImageUrl = isValidRoomImageUrl(imageUrl) ? imageUrl.trim() : null;
  const imageSource =
    validImageUrl && failedImageUrl !== validImageUrl
      ? validImageUrl
      : FALLBACK_IMAGE_URL;

  return (
    <Image
      alt={alt}
      fill
      onError={() => {
        if (validImageUrl) {
          setFailedImageUrl(validImageUrl);
        }
      }}
      priority={priority}
      sizes={sizes}
      src={imageSource}
      unoptimized
    />
  );
}

function isValidRoomImageUrl(value: string | undefined): value is string {
  if (!value?.trim()) {
    return false;
  }

  const imageUrl = value.trim();
  if (imageUrl.startsWith("/") && !imageUrl.startsWith("//")) {
    return true;
  }

  try {
    const url = new URL(imageUrl);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
