import { Suspense } from "react";
import { getLocations } from "@/services/locationService";
import { getAllRooms, getRoomsByLocation, type RoomItem } from "@/services/roomService";
import RoomsView from "./[id]/_components/RoomsView";

interface RoomsPageProps {
  searchParams: Promise<{
    maViTri?: string;
    checkIn?: string;
    checkOut?: string;
    guests?: string;
    page?: string;
  }>;
}

async function RoomsContent({ searchParams }: RoomsPageProps) {
  const { maViTri, checkIn, checkOut, guests, page } = await searchParams;
  const guestCount = guests ? Number(guests) || 0 : 0;
  const parsedPage = Number.parseInt(page ?? "1", 10);
  const initialPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  let rooms: RoomItem[] = [];
  let locationTitle = maViTri ? "khu vực bản đồ đã chọn" : "Tất cả chỗ ở";
  let hasError = false;

  try {
    if (maViTri) {
      const [roomData, locationData] = await Promise.all([
        getRoomsByLocation(maViTri),
        getLocations().catch(() => []),
      ]);
      rooms = roomData;

      const matched = locationData.find((loc) => String(loc.id) === String(maViTri));
      if (matched) {
        locationTitle = `${matched.tenViTri}, ${matched.tinhThanh}`;
      }
    } else {
      rooms = await getAllRooms();
    }
  } catch (err) {
    console.error("Room data request failed", {
      deployment: process.env.VERCEL_ENV ?? "local",
      region: process.env.VERCEL_REGION ?? "unknown",
      node: process.version,
      openssl: process.versions.openssl,
      hasApiToken: Boolean(process.env.CYBERSOFT_TOKEN_SECRET?.trim()),
      error: err,
    });
    hasError = true;
  }

  return (
    <main>
      <RoomsView
        key={maViTri ?? "all"}
        rooms={rooms}
        locationTitle={locationTitle}
        checkIn={checkIn}
        checkOut={checkOut}
        guests={guestCount}
        initialPage={initialPage}
        hasError={hasError}
      />
    </main>
  );
}

export default function RoomsPage(props: RoomsPageProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-5xl animate-pulse px-6 py-8">
          <div className="h-4 w-36 rounded bg-gray-200" />
          <div className="mt-2 h-8 w-72 rounded bg-gray-200" />
          <div className="mt-8 space-y-6">
            <div className="h-44 rounded-xl bg-gray-100" />
            <div className="h-44 rounded-xl bg-gray-100" />
          </div>
        </main>
      }
    >
      <RoomsContent {...props} />
    </Suspense>
  );
}