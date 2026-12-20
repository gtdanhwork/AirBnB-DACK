import Link from 'next/link';
import { getPaginatedLocations, LocationItem } from '@/services/locationService';

export default async function NearbyDestinations() {
     let locations: LocationItem[] = [];
     let hasError = false;

     try {
          locations = await getPaginatedLocations(1, 8);
     } catch (err) {
          console.error(err);
          hasError = true;
     }

     return (
          <section className="bg-white py-12 text-neutral-900">
               <div className="mx-auto max-w-7xl px-6">
                    <h2 className="mb-8 text-2xl font-bold tracking-tight md:text-3xl">Khám phá những điểm đến gần đây</h2>

                    {hasError ? (
                         <p className="text-sm text-red-500">Không thể tải danh sách điểm đến (kiểm tra lại tokenCybersoft).</p>
                    ) : locations.length === 0 ? (
                         <p className="text-sm text-neutral-500">Chưa có dữ liệu điểm đến.</p>
                    ) : (
                         <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
                              {locations.map((loc) => (
                                   <Link key={loc.id} href={`/rooms?maViTri=${loc.id}`} className="group flex items-center gap-4 rounded-xl p-2 transition hover:bg-gray-100">
                                        {/* Ảnh đại diện vuông bo góc */}
                                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gray-200">
                                             {/* eslint-disable-next-line @next/next/no-img-element */}
                                             <img src={loc.hinhAnh} alt={`${loc.tenViTri}, ${loc.tinhThanh}`} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                                        </div>

                                        {/* Thông tin trả về từ API */}
                                        <div className="min-w-0">
                                             <h3 className="truncate text-sm font-semibold text-neutral-900">{loc.tenViTri}</h3>
                                             <p className="truncate text-sm text-neutral-500">
                                                  {loc.tinhThanh}, {loc.quocGia}
                                             </p>
                                        </div>
                                   </Link>
                              ))}
                         </div>
                    )}
               </div>
          </section>
     );
}
