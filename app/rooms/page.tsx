import { Suspense } from "react";
import RoomCard from "@/components/RoomCard/RoomCard";
import { ApiError, getLocations, getRooms } from "@/services/api";
import type { LocationRecord, RoomListing } from "@/types/dto";
import RoomFilters from "./_components/RoomFilters";
import RoomPagination from "./_components/RoomPagination";
import { parseRoomPagination, type RoomSearchParams } from "./pagination";
import styles from "./rooms.module.scss";

export default function RoomsPage({
  searchParams,
}: {
  searchParams: RoomSearchParams;
}) {
  return (
    <Suspense fallback={<RoomsLoading />}>
      <RoomsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function RoomsContent({
  searchParams,
}: {
  searchParams: RoomSearchParams;
}) {
  const filters = await parseRoomPagination(searchParams);
  let rooms: RoomListing[] = [];
  let totalCount: number | null = null;
  let hasNextPage = false;
  let errorMessage = "";
  let locations: LocationRecord[] = [];
  let locationError = "";

  const [roomsResult, locationsResult] = await Promise.allSettled([
    getRooms(filters.pageIndex, filters.pageSize, {
      keyword: filters.keyword || (filters.locationId ? "" : filters.location),
      locationId: filters.locationId,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      guests: filters.guests ? Number(filters.guests) : undefined,
    }),
    getLocations(1, 100),
  ]);
  if (roomsResult.status === "fulfilled") {
    rooms = roomsResult.value.items;
    totalCount = roomsResult.value.totalCount;
    hasNextPage = roomsResult.value.hasNextPage;
  } else if (roomsResult.reason instanceof ApiError) {
    errorMessage = "Không thể tải danh sách chỗ nghỉ. Vui lòng thử lại sau.";
  } else if (roomsResult.reason instanceof TypeError) {
    errorMessage = "Không thể kết nối đến dịch vụ phòng. Vui lòng thử lại.";
  } else {
    throw roomsResult.reason;
  }
  if (locationsResult.status === "fulfilled") {
    locations = locationsResult.value.items;
  } else if (locationsResult.reason instanceof ApiError) {
    locationError = "Không thể tải danh sách địa điểm.";
  } else if (locationsResult.reason instanceof TypeError) {
    locationError = "Không thể kết nối đến dịch vụ địa điểm.";
  } else {
    throw locationsResult.reason;
  }

  const title = filters.location
    ? `Chỗ nghỉ tại ${filters.location}`
    : "Khám phá chỗ nghỉ";
  const page = {
    items: rooms,
    pageIndex: filters.pageIndex,
    pageSize: filters.pageSize,
    totalCount,
    hasNextPage,
  };

  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <p className={styles.eyebrow}>Tìm nơi nghỉ dưỡng tiếp theo</p>
        <h1>{title}</h1>
        <p>Khám phá những chỗ nghỉ phù hợp cho chuyến đi của bạn.</p>
      </header>

      <div className={styles.resultsLayout}>
        <RoomFilters locationError={locationError} locations={locations} />
        <div className={styles.results}>
          {errorMessage ? (
            <p className={styles.error} role="alert">{errorMessage}</p>
          ) : (
            <>
              <RoomPagination filters={filters} page={page} />
              {rooms.length ? (
                <section aria-label="Danh sách chỗ nghỉ" className={styles.grid}>
                  {rooms.map((room) => (
                    <RoomCard
                      id={room.id}
                      imageUrl={room.hinhAnh}
                      key={room.id}
                      pricePerNight={room.giaTien}
                      rating={room.rating}
                      title={room.tenPhong}
                    />
                  ))}
                </section>
              ) : (
                <p className={styles.emptyState}>
                  {filters.keyword ||
                  filters.location ||
                  filters.minPrice !== undefined ||
                  filters.maxPrice !== undefined ||
                  filters.guests
                    ? "Không tìm thấy chỗ nghỉ phù hợp với bộ lọc của bạn."
                    : "Hiện chưa có chỗ nghỉ nào để hiển thị."}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}

function RoomsLoading() {
  return (
    <main aria-busy="true" className={styles.page}>
      <div aria-hidden="true" className={styles.loadingHeading} />
      <div aria-hidden="true" className={styles.loadingGrid}>
        {Array.from({ length: 8 }, (_, index) => (
          <div className={styles.loadingCard} key={index} />
        ))}
      </div>
    </main>
  );
}
