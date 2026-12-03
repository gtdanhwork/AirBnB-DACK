import styles from "./BookingBox.module.scss";

export default function BookingBox() {
  return (
    <aside aria-label="Booking details" className={styles.box}>
      <p className={styles.price}>
        <strong>$95</strong> night
      </p>
      <form className={styles.form}>
        <label>
          Check-in
          <input name="check-in" required type="date" />
        </label>
        <label>
          Check-out
          <input name="check-out" required type="date" />
        </label>
        <label>
          Guests
          <select defaultValue="2" name="guests">
            <option value="1">1 guest</option>
            <option value="2">2 guests</option>
            <option value="3">3 guests</option>
            <option value="4">4 guests</option>
          </select>
        </label>
        <button type="submit">Reserve</button>
      </form>
    </aside>
  );
}
