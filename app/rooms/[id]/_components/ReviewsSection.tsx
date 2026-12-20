import Link from "next/link";
import {
  ApiError,
  getRoomComments,
  getSession,
  hasCompletedRoomBooking,
} from "@/services/api";
import type { BinhLuanViewModel } from "@/types/dto";
import ReviewForm from "./ReviewForm";
import styles from "../roomDetail.module.scss";

const reviewDateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
  year: "numeric",
});

export default async function ReviewsSection({
  roomId,
}: {
  roomId: number;
}) {
  let comments: BinhLuanViewModel[] = [];
  let userId: number | undefined;
  let eligibleToReview = false;
  let loadError: string | undefined;

  try {
    comments = await getRoomComments(roomId);
    const session = await getSession();
    userId = session?.userId;
    if (userId) {
      eligibleToReview = await hasCompletedRoomBooking(userId, roomId);
    }
  } catch (error) {
    if (error instanceof ApiError) {
      loadError = "Không thể tải đánh giá hoặc xác minh lịch sử đặt phòng.";
    } else if (error instanceof TypeError) {
      loadError = "Không thể kết nối đến dịch vụ đánh giá. Vui lòng thử lại.";
    } else {
      throw error;
    }
  }

  const ratings = comments
    .map((comment) => comment.saoBinhLuan)
    .filter((rating): rating is number => rating !== undefined);
  const averageRating = ratings.length
    ? Math.round(
        (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length) *
          10,
      ) / 10
    : 0;
  const hasReviewed = comments.some(
    (comment) => comment.maNguoiBinhLuan === userId,
  );

  return (
    <section aria-labelledby="reviews-heading" className={styles.reviews}>
      <div className={styles.reviewsHeading}>
        <div>
          <h2 id="reviews-heading">Đánh giá của khách</h2>
          <p>
            <span aria-label={`Điểm trung bình ${averageRating} trên 5`}>
              {averageRating.toFixed(1)} ★
            </span>
            {" · "}
            {comments.length} đánh giá
          </p>
        </div>
      </div>

      {loadError ? (
        <p className={styles.error} role="alert">
          {loadError}
        </p>
      ) : comments.length ? (
        <ul className={styles.reviewList}>
          {comments.map((comment, index) => (
            <li
              key={
                comment.id ??
                `${comment.maNguoiBinhLuan ?? "guest"}-${comment.ngayBinhLuan ?? index}`
              }
            >
              <article className={styles.review}>
                <div className={styles.reviewMeta}>
                  <div>
                    <h3>
                      {comment.maNguoiBinhLuan === userId
                        ? "Bạn"
                        : comment.tenNguoiBinhLuan || "Khách hàng"}
                    </h3>
                    {comment.maNguoiBinhLuan === userId &&
                      eligibleToReview && (
                        <span className={styles.verifiedBadge}>
                          Đã xác minh đặt phòng
                        </span>
                      )}
                  </div>
                  {comment.saoBinhLuan !== undefined && (
                    <span
                      aria-label={`${comment.saoBinhLuan} trên 5 sao`}
                      className={styles.reviewRating}
                    >
                      {comment.saoBinhLuan} ★
                    </span>
                  )}
                </div>
                {comment.ngayBinhLuan && (
                  <time
                    className={styles.reviewDate}
                    dateTime={comment.ngayBinhLuan}
                  >
                    {reviewDateFormatter.format(
                      new Date(comment.ngayBinhLuan),
                    )}
                  </time>
                )}
                {comment.noiDung && (
                  <p className={styles.reviewContent}>{comment.noiDung}</p>
                )}
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.noReviews}>
          Chưa có đánh giá nào cho chỗ nghỉ này.
        </p>
      )}

      <div className={styles.reviewEligibility}>
        {loadError ? null : hasReviewed ? (
          <p>Bạn đã gửi đánh giá cho chỗ nghỉ này.</p>
        ) : eligibleToReview ? (
          <ReviewForm roomId={roomId} />
        ) : userId ? (
          <p>
            Chỉ khách đã hoàn tất đặt phòng này mới có thể gửi đánh giá.
          </p>
        ) : (
          <p>
            <Link
              href={`/login?returnTo=${encodeURIComponent(`/rooms/${roomId}`)}`}
            >
              Đăng nhập
            </Link>{" "}
            và hoàn tất kỳ lưu trú để gửi đánh giá.
          </p>
        )}
      </div>
    </section>
  );
}
