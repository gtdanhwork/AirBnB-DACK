export interface PhongViewModel {
  id?: number;
  tenPhong?: string;
  khach?: number;
  phongNgu?: number;
  giuong?: number;
  phongTam?: number;
  moTa?: string;
  giaTien?: number;
  mayGiat?: boolean;
  banLa?: boolean;
  tivi?: boolean;
  dieuHoa?: boolean;
  wifi?: boolean;
  bep?: boolean;
  doXe?: boolean;
  hoBoi?: boolean;
  banUi?: boolean;
  maViTri?: number;
  hinhAnh?: string;
}

export interface RoomDetail extends PhongViewModel {
  id: number;
  tenPhong: string;
  giaTien: number;
}

export interface RoomListing {
  id: number;
  tenPhong: string;
  giaTien: number;
  khach?: number;
  maViTri?: number;
  hinhAnh?: string;
  rating?: number;
}
