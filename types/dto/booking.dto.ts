export interface DatPhongViewModel {
  id?: number;
  maPhong?: number;
  ngayDen?: string;
  ngayDi?: string;
  soLuongKhach?: number;
  maNguoiDung?: number;
}

export interface CreateBookingInput {
  maPhong: number;
  ngayDen: string;
  ngayDi: string;
  soLuongKhach: number;
  maNguoiDung: number;
}

export interface BookingHistoryItem {
  bookingId?: number;
  roomId: number;
  arrivalDate: string;
  departureDate: string;
  guestCount?: number;
  roomName: string;
  roomImage?: string;
  roomDetailsError?: string;
}
