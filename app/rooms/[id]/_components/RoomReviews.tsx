"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { createComment, type RoomComment } from "@/services/commentService";

interface RoomReviewsProps {
  roomId: number;
  initialComments: RoomComment[];
}

function formatReviewDate(raw: string): string {
  if (!raw) return "";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function readAuthForComment(): { userId: number; name: string; avatar: string; token?: string } {
  if (typeof window === "undefined") {
    return { userId: 0, name: "Khách", avatar: "" };
  }

  const fallbackToken =
    window.localStorage.getItem("accessToken") ||
    window.localStorage.getItem("token") ||
    undefined;

  for (const key of ["user", "USER_LOGIN", "currentUser"]) {
    const raw = window.localStorage.getItem(key);
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw);
      const userObj = parsed?.user ?? parsed?.content?.user ?? parsed;
      const userId = Number(userObj?.id ?? 0) || 0;
      const name = String(userObj?.name || userObj?.email || "Khách");
      const avatar = String(userObj?.avatar || "");
      const token = parsed?.token ?? parsed?.content?.token ?? fallbackToken;
      if (userId || token) return { userId, name, avatar, token };
    } catch {
      // Ignore malformed storage entries
    }
  }

  return { userId: 0, name: "Khách", avatar: "", token: fallbackToken };
}

function StarRow({ rating }: { rating: number }) {
  const clamped = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span className="inline-flex items-center gap-0.5 text-xs" aria-label={`${clamped} trên 5 sao`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= clamped ? "text-[#FF385C]" : "text-gray-300"}>
          ★
        </span>
      ))}
    </span>
  );
}

export default function RoomReviews({ roomId, initialComments }: RoomReviewsProps) {
  const [comments, setComments] = useState<RoomComment[]>(initialComments);
  const [showAll, setShowAll] = useState(false);
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [brokenAvatars, setBrokenAvatars] = useState<number[]>([]);

  const stats = useMemo(() => {
    const valid = comments.filter((c) => Number(c.saoBinhLuan) > 0);
    const avg =
      valid.length > 0
        ? valid.reduce((sum, c) => sum + Math.min(5, Math.max(1, Number(c.saoBinhLuan))), 0) /
          valid.length
        : null;

    const counts = [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: valid.filter((c) => Math.round(Number(c.saoBinhLuan)) === star).length,
    }));

    return { avg, counts, totalRated: valid.length };
  }, [comments]);

  const visibleComments = showAll ? comments : comments.slice(0, 6);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNeedsLogin(false);
    setSuccessMsg("");

    const trimmed = content.trim();
    if (!trimmed) {
      setError("Vui lòng nhập nội dung đánh giá.");
      return;
    }

    const auth = readAuthForComment();
    if (!auth.token) {
      setNeedsLogin(true);
      return;
    }

    setSubmitting(true);
    const nowIso = new Date().toISOString();

    try {
      const created = await createComment(
        {
          id: 0,
          maPhong: roomId,
          maNguoiBinhLuan: auth.userId,
          ngayBinhLuan: nowIso,
          noiDung: trimmed,
          saoBinhLuan: rating,
        },
        auth.token
      );

      setComments((prev) => [
        {
          id: created.id || Date.now(),
          ngayBinhLuan: nowIso,
          noiDung: trimmed,
          saoBinhLuan: rating,
          tenNguoiBinhLuan: auth.name,
          avatar: auth.avatar,
        },
        ...prev,
      ]);
      setContent("");
      setRating(5);
      setSuccessMsg("Cảm ơn bạn đã gửi đánh giá!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể gửi đánh giá.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="border-t border-gray-200 pt-10">
      {/* Tổng quan đánh giá */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 text-xl font-bold text-neutral-900">
          <span className="text-[#FF385C]" aria-hidden="true">
            ★
          </span>
          <span>
            {stats.avg !== null ? stats.avg.toFixed(1) : "Chưa có điểm"} · {comments.length} đánh giá
          </span>
        </h2>
      </div>

      {/* Thanh phân bổ sao */}
      {stats.totalRated > 0 && (
        <div className="mt-5 grid max-w-md gap-1.5">
          {stats.counts.map(({ star, count }) => {
            const pct = stats.totalRated > 0 ? Math.round((count / stats.totalRated) * 100) : 0;
            return (
              <div key={star} className="flex items-center gap-3 text-xs text-neutral-600">
                <span className="w-8 font-medium text-neutral-800">{star} ★</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
                  <div className="h-full rounded-full bg-neutral-900" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-8 text-right">{count}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Danh sách bình luận */}
      {comments.length === 0 ? (
        <p className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-6 text-sm text-neutral-500">
          Chưa có đánh giá nào cho chỗ ở này. Hãy là người đầu tiên chia sẻ trải nghiệm!
        </p>
      ) : (
        <>
          <div className="mt-7 grid grid-cols-1 gap-x-10 gap-y-7 md:grid-cols-2">
            {visibleComments.map((item) => {
              const name = item.tenNguoiBinhLuan?.trim() || "Khách";
              const initial = name.charAt(0).toUpperCase();
              const showAvatar = Boolean(item.avatar) && !brokenAvatars.includes(item.id);

              return (
                <article key={item.id} className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    {showAvatar ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={item.avatar}
                        alt={name}
                        onError={() =>
                          setBrokenAvatars((prev) =>
                            prev.includes(item.id) ? prev : [...prev, item.id]
                          )
                        }
                        className="h-11 w-11 rounded-full bg-gray-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-neutral-800 text-sm font-semibold text-white">
                        {initial}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-neutral-900">{name}</p>
                      <div className="flex items-center gap-2 text-xs text-neutral-500">
                        <StarRow rating={item.saoBinhLuan} />
                        {item.ngayBinhLuan && <span>· {formatReviewDate(item.ngayBinhLuan)}</span>}
                      </div>
                    </div>
                  </div>

                  <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-700">
                    {item.noiDung}
                  </p>
                </article>
              );
            })}
          </div>

          {comments.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="mt-6 cursor-pointer rounded-xl border border-neutral-900 px-5 py-2.5 text-sm font-semibold text-neutral-900 transition hover:bg-gray-100"
            >
              {showAll ? "Thu gọn đánh giá" : `Hiển thị tất cả ${comments.length} đánh giá`}
            </button>
          )}
        </>
      )}

      {/* Form viết đánh giá */}
      <form
        onSubmit={handleSubmit}
        className="mt-8 rounded-2xl border border-gray-200 bg-gray-50 p-5"
      >
        <h3 className="text-base font-semibold text-neutral-900">Viết đánh giá của bạn</h3>

        <div className="mt-3 flex items-center gap-1.5">
          <span className="mr-1 text-sm text-neutral-600">Chấm điểm:</span>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`${star} sao`}
              className={`cursor-pointer text-2xl leading-none transition ${
                star <= rating ? "text-[#FF385C]" : "text-gray-300 hover:text-[#FF385C]/60"
              }`}
            >
              ★
            </button>
          ))}
          <span className="ml-2 text-xs font-medium text-neutral-600">{rating}/5</span>
        </div>

        <textarea
          rows={3}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            setError("");
            setNeedsLogin(false);
            setSuccessMsg("");
          }}
          placeholder="Chia sẻ trải nghiệm của bạn về phòng, tiện nghi, vị trí..."
          className="mt-3 w-full rounded-xl border border-gray-300 bg-white p-3 text-sm text-neutral-900 outline-none focus:border-neutral-900"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="cursor-pointer rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Đang gửi..." : "Gửi đánh giá"}
          </button>

          {successMsg && <p className="text-sm font-medium text-emerald-700">{successMsg}</p>}
        </div>

        {error && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {needsLogin && (
          <p role="alert" className="mt-3 text-sm text-amber-800">
            Bạn cần{" "}
            <Link href="/login" className="font-semibold text-[#FF385C] underline">
              đăng nhập
            </Link>{" "}
            để gửi đánh giá cho phòng này.
          </p>
        )}
      </form>
    </section>
  );
}
