export interface BinhLuanViewModel {
  id?: number;
  maPhong?: number;
  maNguoiBinhLuan?: number;
  ngayBinhLuan?: string;
  noiDung?: string;
  saoBinhLuan?: number;
  tenNguoiBinhLuan?: string;
}

export interface CreateCommentInput {
  maPhong: number;
  maNguoiBinhLuan: number;
  ngayBinhLuan: string;
  noiDung: string;
  saoBinhLuan: number;
}
