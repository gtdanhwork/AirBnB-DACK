export interface ViTriViewModel {
  id?: number;
  tenViTri?: string;
  tinhThanh?: string;
  quocGia?: string;
  hinhAnh?: string;
}

export interface LocationRecord extends ViTriViewModel {
  id: number;
  tenViTri: string;
  tinhThanh: string;
  quocGia: string;
}
