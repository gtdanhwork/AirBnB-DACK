import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ApiError, getFeaturedRooms, getLocations } from "@/services/api";
import type { LocationRecord, RoomListing } from "@/types/dto";
import RoomCard from "@/components/RoomCard/RoomCard";
import HomeSearch from "./_components/HomeSearch";
import styles from "./home.module.scss";

const stayTypes = [
  { title: "Toàn bộ nhà", image: "/stay-entire-home.svg" },
  { title: "Chỗ ở độc đáo", image: "/stay-unique.svg" },
  { title: "Trang trại và thiên nhiên", image: "/stay-nature.svg" },
  { title: "Cho phép mang theo thú cưng", image: "/stay-pets.svg" },
];

export default function Home() {
  return (
    <main className={styles.page} id="home-page">
      <Suspense fallback={<HomeSkeleton />}>
        <HomeContent />
      </Suspense>
    </main>
  );
}

async function HomeContent() {
  let locations: LocationRecord[] = [];
  let locationError = "";
  let rooms: RoomListing[] = [];
  let roomsError = "";
  const [locationResult, roomResult] = await Promise.allSettled([
    getLocations(1, 8),
    getFeaturedRooms(),
  ]);
  if (locationResult.status === "fulfilled") {
    locations = locationResult.value.items;
  } else {
    locationError = getServiceErrorMessage(
      locationResult.reason,
      "điểm đến",
    );
  }
  if (roomResult.status === "fulfilled") {
    rooms = roomResult.value.items;
  } else {
    roomsError = getServiceErrorMessage(roomResult.reason, "phòng");
  }
  const locationsById = new Map(
    locations.map((location) => [location.id, location]),
  );

  return (
    <>
      <section aria-labelledby="home-heading" className={styles.hero}>
        <Image
          alt=""
          className={styles.heroImage}
          fill
          priority
          sizes="100vw"
          src="/home-stay.svg"
        />
        <div className={styles.heroShade} />
        <div className={styles.searchWrap}>
          <HomeSearch locations={locations} />
        </div>
        <div className={styles.heroCopy}>
          <p>Khám phá những chốn nghỉ tuyệt vời</p>
          <h1 id="home-heading">Nhờ có Host, mọi điều đều có thể</h1>
        </div>
      </section>

      <div className={styles.content}>
        <section aria-labelledby="destinations-heading" className={styles.section}>
          <h2 id="destinations-heading">Khám phá những điểm đến gần đây</h2>
          {locationError ? (
            <p className={styles.error} role="alert">{locationError}</p>
          ) : locations.length ? (
            <div className={styles.destinationGrid}>
              {locations.map((location, index) => (
                <DestinationCard index={index} key={location.id} location={location} />
              ))}
            </div>
          ) : (
            <p className={styles.emptyState}>Chưa có điểm đến nào để hiển thị.</p>
          )}
        </section>

        <section aria-labelledby="stays-heading" className={styles.section}>
          <h2 id="stays-heading">Ở bất cứ đâu</h2>
          <div className={styles.stayGrid}>
            {stayTypes.map((stay, index) => (
              <Link className={styles.stayCard} href="/rooms" key={stay.title}>
                <span className={styles.stayImage}>
                  <Image
                    alt=""
                    fill
                    sizes="(max-width: 640px) 85vw, (max-width: 900px) 42vw, 25vw"
                    src={stay.image}
                  />
                </span>
                <span className={styles.stayTitle}>{stay.title}</span>
                <span className={styles.stayNumber}>
                  {String(index + 1).padStart(2, "0")}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="featured-rooms-heading" className={styles.section}>
          <div className={styles.featuredHeading}>
            <h2 id="featured-rooms-heading">Chỗ nghỉ nổi bật</h2>
            <Link href="/rooms">Xem tất cả <span aria-hidden="true">→</span></Link>
          </div>
          {roomsError ? (
            <p className={styles.error} role="alert">{roomsError}</p>
          ) : rooms.length ? (
            <div className={styles.roomGrid}>
              {rooms.map((room) => {
                const location = room.maViTri
                  ? locationsById.get(room.maViTri)
                  : undefined;
                const locationLabel = location
                  ? [location.tenViTri, location.tinhThanh]
                      .filter(Boolean)
                      .join(", ")
                  : "Việt Nam";

                return (
                  <RoomCard
                    id={room.id}
                    imageUrl={room.hinhAnh}
                    key={room.id}
                    location={locationLabel}
                    pricePerNight={room.giaTien}
                    rating={room.rating}
                    title={room.tenPhong}
                  />
                );
              })}
            </div>
          ) : (
            <p className={styles.emptyState}>Chưa có chỗ nghỉ nổi bật.</p>
          )}
        </section>
      </div>
    </>
  );
}

function getServiceErrorMessage(error: unknown, service: string): string {
  if (error instanceof ApiError) {
    return `Không thể tải ${service === "phòng" ? "chỗ nghỉ nổi bật" : "danh sách điểm đến"}. Vui lòng thử lại sau.`;
  }
  if (error instanceof TypeError) {
    return `Không thể kết nối đến dịch vụ ${service}. Vui lòng thử lại.`;
  }
  throw error;
}

function DestinationCard({
  location,
  index,
}: {
  location: LocationRecord;
  index: number;
}) {
  const image = getSafeImageUrl(location.hinhAnh);
  const locationDescription = [location.tinhThanh, location.quocGia]
    .filter(Boolean)
    .join(", ");

  return (
    <Link
      className={styles.destinationCard}
      href={`/rooms?locationId=${location.id}`}
    >
      <span className={`${styles.destinationImage} ${styles[`destinationTint${index % 4}`]}`}>
        {image ? (
          <Image
            alt=""
            fill
            sizes="3rem"
            src={image}
            unoptimized
          />
        ) : (
          <span aria-hidden="true" className={styles.destinationMarker}>⌖</span>
        )}
      </span>
      <span className={styles.destinationText}>
        <strong>{location.tenViTri}</strong>
        <small>{locationDescription || "Việt Nam"}</small>
      </span>
    </Link>
  );
}

function getSafeImageUrl(value: string | undefined): string | null {
  if (!value) {
    return null;
  }
  if (value.startsWith("/") && !value.startsWith("//")) {
    return value;
  }
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? value
      : null;
  } catch {
    return null;
  }
}

function HomeSkeleton() {
  return (
    <>
      <section aria-hidden="true" className={styles.heroSkeleton} />
      <div aria-hidden="true" className={styles.content}>
        <div className={styles.sectionSkeleton} />
        <div className={styles.sectionSkeleton} />
        <div className={styles.sectionSkeleton} />
      </div>
    </>
  );
}
