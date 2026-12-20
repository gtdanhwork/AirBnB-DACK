import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError, getRoomById } from "@/services/api";
import type { RoomDetail } from "@/types/dto";
import RoomImage from "@/components/RoomImage/RoomImage";
import BookingBox from "./_components/BookingBox";
import ReviewsSection from "./_components/ReviewsSection";
import styles from "./roomDetail.module.scss";

const amenityLabels = [
  ["wifi", "Wifi"],
  ["bep", "Nhà bếp"],
  ["mayGiat", "Máy giặt"],
  ["banLa", "Bàn là"],
  ["tivi", "Tivi"],
  ["dieuHoa", "Điều hòa"],
  ["doXe", "Chỗ đỗ xe"],
  ["hoBoi", "Hồ bơi"],
  ["banUi", "Bàn ủi"],
] as const;

export default function RoomDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<RoomDetailLoading />}>
      <RoomDetailContent params={params} />
    </Suspense>
  );
}

async function RoomDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const roomId = Number(id);
  if (!Number.isSafeInteger(roomId) || roomId < 1) {
    notFound();
  }

  let room: RoomDetail;
  try {
    room = await getRoomById(roomId);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    if (!(error instanceof ApiError) && !(error instanceof TypeError)) {
      throw error;
    }

    return (
      <main className={styles.page}>
        <p className={styles.eyebrow}>Chi tiết chỗ nghỉ</p>
        <h1>Không thể tải thông tin chỗ nghỉ</h1>
        <p className={styles.error} role="alert">
          {error instanceof ApiError
            ? "Dịch vụ phòng chưa thể cung cấp thông tin này."
            : "Không thể kết nối đến dịch vụ phòng. Vui lòng thử lại."}
        </p>
        <Link className={styles.backLink} href="/rooms">
          Quay lại danh sách chỗ nghỉ
        </Link>
      </main>
    );
  }

  return <RoomDetailView room={room} />;
}

function RoomDetailView({ room }: { room: RoomDetail }) {
  const facts = [
    room.khach ? `${room.khach} khách` : undefined,
    room.phongNgu !== undefined ? `${room.phongNgu} phòng ngủ` : undefined,
    room.giuong !== undefined ? `${room.giuong} giường` : undefined,
    room.phongTam !== undefined ? `${room.phongTam} phòng tắm` : undefined,
  ].filter((fact): fact is string => Boolean(fact));
  const amenities = amenityLabels.filter(([key]) => room[key]);

  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <p className={styles.eyebrow}>Chi tiết chỗ nghỉ</p>
        <h1>{room.tenPhong}</h1>
        {facts.length > 0 && <p className={styles.facts}>{facts.join(" · ")}</p>}
      </header>

      <section aria-label={`Ảnh chỗ nghỉ ${room.tenPhong}`} className={styles.gallery}>
        <RoomImage
          alt={`Hình ảnh chỗ nghỉ: ${room.tenPhong}`}
          imageUrl={room.hinhAnh}
          priority
          sizes="(max-width: 700px) 100vw, 84rem"
        />
      </section>

      <div className={styles.layout}>
        <div className={styles.mainContent}>
          <section aria-labelledby="about-room-heading" className={styles.description}>
            <h2 id="about-room-heading">Thông tin về chỗ nghỉ này</h2>
            <p>
              {room.moTa?.trim() ||
                "Chủ nhà chưa cung cấp mô tả cho chỗ nghỉ này."}
            </p>
          </section>

          <section aria-labelledby="amenities-heading" className={styles.amenities}>
            <h2 id="amenities-heading">Tiện nghi</h2>
            {amenities.length > 0 ? (
              <ul>
                {amenities.map(([key, label]) => (
                  <li key={key}>
                    <span aria-hidden="true" className={styles.amenityCheck}>✓</span>
                    {label}
                  </li>
                ))}
              </ul>
            ) : (
              <p>Chủ nhà chưa cung cấp thông tin tiện nghi.</p>
            )}
          </section>
          <ReviewsSection roomId={room.id} />
        </div>

        <BookingBox
          maxGuests={room.khach ?? 1}
          pricePerNight={room.giaTien}
          roomId={room.id}
        />
      </div>
    </main>
  );
}

function RoomDetailLoading() {
  return (
    <main aria-busy="true" className={styles.page}>
      <div aria-hidden="true" className={styles.loadingHeading} />
      <div aria-hidden="true" className={styles.loadingGallery} />
      <div aria-hidden="true" className={styles.loadingContent} />
    </main>
  );
}
