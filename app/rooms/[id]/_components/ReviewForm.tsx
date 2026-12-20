"use client";

import { useActionState } from "react";
import { createRoomReviewAction } from "../review-actions";
import type { ReviewActionState } from "../review.types";
import styles from "../roomDetail.module.scss";

const initialState: ReviewActionState = {};

export default function ReviewForm({ roomId }: { roomId: number }) {
  const [state, formAction, isPending] = useActionState(
    createRoomReviewAction.bind(null, roomId),
    initialState,
  );

  return (
    <form action={formAction} className={styles.reviewForm}>
      <label>
        Đánh giá của bạn
        <select defaultValue="5" name="saoBinhLuan">
          {[5, 4, 3, 2, 1].map((rating) => (
            <option key={rating} value={rating}>
              {rating} sao
            </option>
          ))}
        </select>
      </label>
      <label>
        Chia sẻ trải nghiệm
        <textarea
          maxLength={1000}
          name="noiDung"
          required
          rows={4}
        />
      </label>
      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className={styles.reviewSuccess} role="status">
          {state.success}
        </p>
      )}
      <button disabled={isPending} type="submit">
        {isPending ? "Đang gửi..." : "Gửi đánh giá"}
      </button>
    </form>
  );
}
