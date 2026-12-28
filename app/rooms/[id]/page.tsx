import { Suspense } from "react";
import Link from "next/link";
import { getCommentsByRoom, type RoomComment } from "@/services/commentService";
import { getLocationById } from "@/services/locationService";
import { getRoomById, type RoomItem } from "@/services/roomService";
import BookingBox from "./_components/BookingBox";
import RoomGallery from "./_components/RoomGallery";
import RoomReviews from "./_components/RoomReviews";

interface RoomDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    checkIn?: string;
    checkOut?: string;
    guests?: string;
  }>;
}

type AmenityKey =
  | "wifi"
  | "bep"
  | "dieuHoa"
  | "mayGiat"
  | "tivi"
  | "doXe"
  | "hoBoi"
  | "banLa"
  | "banUi";

const AMENITY_LIST: { key: AmenityKey; label: string }[] = [
  { key: "wifi", label: "Wifi tốc độ cao" },
  { key: "bep", label: "Bếp riêng" },
  { key: "dieuHoa", label: "Điều hòa nhiệt độ" },
  { key: "mayGiat", label: "Máy giặt" },
  { key: "tivi", label: "Tivi" },
  { key: "doXe", label: "Chỗ đỗ xe miễn phí" },
  { key: "hoBoi", label: "Hồ bơi" },
  { key: "banLa", label: "Bàn là" },
  { key: "banUi", label: "Bàn ủi" },
];

function getAverageRating(comments: RoomComment[]): number | null {
  const valid = comments.filter((c) => Number(c.saoBinhLuan) > 0);
  if (valid.length === 0) return null;
  const total = valid.reduce(
    (sum, c) => sum + Math.min(5, Math.max(1, Number(c.saoBinhLuan))),
    0
  );
  return total / valid.length;
}

async function RoomDetailContent({ params, searchParams }: RoomDetailPageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const initialGuests = query.guests ? Number(query.guests) || 1 : 1;

  let room: RoomItem | null = null;
  let comments: RoomComment[] = [];
  let hasError = false;

  try {
    const [roomData, commentData] = await Promise.all([
      getRoomById(id),
      getCommentsByRoom(id).catch(() => []),
    ]);
    room = roomData;
    comments = commentData;
  } catch (err) {
    console.error(err);
    hasError = true;
  }

  if (hasError) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          Không thể tải chi tiết phòng. Kiểm tra lại biến{" "}
          <code className="font-semibold">NEXT_PUBLIC_TOKEN_CYBERSOFT</code> trong{" "}
          <code>.env</code>.
        </div>
        <Link
          href="/rooms"
          className="mt-4 inline-block text-sm font-semibold text-neutral-900 underline"
        >
          ← Quay lại danh sách phòng
        </Link>
      </main>
    );
  }

  if (!room) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-neutral-900">Không tìm thấy chỗ ở</h1>
        <p className="mt-2 text-sm text-neutral-500">
          Phòng mã #{id} không tồn tại hoặc đã bị xóa.
        </p>
        <Link
          href="/rooms"
          className="mt-6 inline-block rounded-xl bg-[#FF385C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#E31C5F]"
        >
          Xem tất cả phòng
        </Link>
      </main>
    );
  }

  const location = room.maViTri ? await getLocationById(room.maViTri).catch(() => null) : null;
  const locationLabel = location
    ? `${location.tenViTri}, ${location.tinhThanh}, ${location.quocGia}`
    : `Khu vực #${room.maViTri}`;

  const averageRating = getAverageRating(comments);

  return (
    <main className="bg-white text-neutral-900">
      <div className="mx-auto max-w-6xl px-6 py-8">
        {/* Điều hướng quay lại */}
        <Link
          href={room.maViTri ? `/rooms?maViTri=${room.maViTri}` : "/rooms"}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 transition hover:text-neutral-900"
        >
          ← Quay lại danh sách chỗ ở
        </Link>

        {/* Tiêu đề phòng */}
        <header className="mt-3">
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 md:text-3xl">
            {room.tenPhong}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-600">
            <span className="inline-flex items-center gap-1 font-semibold text-neutral-900">
              <span className="text-[#FF385C]" aria-hidden="true">
                ★
              </span>
              {averageRating !== null ? averageRating.toFixed(1) : "Mới"}
            </span>
            <span aria-hidden="true">·</span>
            <a href="#reviews" className="font-medium underline underline-offset-2 hover:text-black">
              {comments.length} đánh giá
            </a>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-neutral-800">{locationLabel}</span>
          </div>
        </header>

        {/* Gallery ảnh */}
        <div className="mt-6">
          <RoomGallery
            title={room.tenPhong}
            mainImage={room.hinhAnh}
            locationImage={location?.hinhAnh}
            locationLabel={location ? `${location.tenViTri}, ${location.tinhThanh}` : undefined}
          />
        </div>

        {/* Nội dung chính + Khung đặt phòng */}
        <div className="mt-10 grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0 space-y-8">
            {/* Tóm tắt sức chứa */}
            <section className="border-b border-gray-200 pb-6">
              <h2 className="text-xl font-semibold text-neutral-900">
                Toàn bộ chỗ ở tại {location ? location.tinhThanh : "khu vực đã chọn"}
              </h2>
              <p className="mt-1.5 text-sm text-neutral-600">
                {room.khach} khách · {room.phongNgu} phòng ngủ · {room.giuong} giường ·{" "}
                {room.phongTam} phòng tắm
              </p>
            </section>

            {/* Mô tả */}
            <section className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-neutral-900">Giới thiệu về chỗ ở này</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-neutral-700">
                {room.moTa?.trim() || "Chỗ ở sạch sẽ, tiện nghi đầy đủ, thuận tiện di chuyển."}
              </p>
            </section>

            {/* Danh sách tiện nghi */}
            <section>
              <h2 className="text-lg font-semibold text-neutral-900">
                Nơi này có những gì cho bạn
              </h2>
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {AMENITY_LIST.map((item) => {
                  const available = Boolean(room[item.key]);
                  return (
                    <li
                      key={item.key}
                      className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${
                        available
                          ? "border-gray-200 bg-white text-neutral-900"
                          : "border-gray-100 bg-gray-50 text-neutral-400 line-through"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          available
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-gray-200 text-gray-400"
                        }`}
                      >
                        {available ? "✓" : "✕"}
                      </span>
                      <span>{item.label}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          {/* Cột phải: BookingBox */}
          <BookingBox
            room={room}
            averageRating={averageRating}
            reviewCount={comments.length}
            initialCheckIn={query.checkIn}
            initialCheckOut={query.checkOut}
            initialGuests={initialGuests}
          />
        </div>

        {/* Khu vực đánh giá & bình luận */}
        <div className="mt-12">
          <RoomReviews roomId={room.id} initialComments={comments} />
        </div>
      </div>
    </main>
  );
}

function RoomDetailSkeleton() {
  return (
    <main className="mx-auto max-w-6xl animate-pulse px-6 py-8">
      <div className="h-7 w-2/3 rounded-lg bg-gray-200" />
      <div className="mt-3 h-4 w-1/3 rounded bg-gray-200" />
      <div className="mt-6 h-80 w-full rounded-2xl bg-gray-200 md:h-[440px]" />
      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4">
          <div className="h-6 w-1/2 rounded bg-gray-200" />
          <div className="h-24 w-full rounded bg-gray-100" />
        </div>
        <div className="h-80 rounded-2xl bg-gray-100" />
      </div>
    </main>
  );
}

export default function RoomDetailPage(props: RoomDetailPageProps) {
  return (
    <Suspense fallback={<RoomDetailSkeleton />}>
      <RoomDetailContent {...props} />
    </Suspense>
  );
}
