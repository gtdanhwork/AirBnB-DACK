'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getLocations, LocationItem } from '@/services/locationService';

// Hàm bỏ dấu tiếng Việt để tìm kiếm mượt hơn (vd: "ho chi minh" -> "Hồ Chí Minh")
const removeAccents = (str: string) =>
     str
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/đ/g, 'd')
          .replace(/Đ/g, 'D')
          .toLowerCase();

export default function SearchBar() {
     const router = useRouter();
     const containerRef = useRef<HTMLDivElement>(null);

     const [locations, setLocations] = useState<LocationItem[]>([]);
     const [loading, setLoading] = useState(true);
     const [error, setError] = useState('');

     // State các ô tìm kiếm
     const [keyword, setKeyword] = useState('');
     const [selectedLocation, setSelectedLocation] = useState<LocationItem | null>(null);
     const [checkIn, setCheckIn] = useState('');
     const [checkOut, setCheckOut] = useState('');
     const [guests, setGuests] = useState(0);

     // State mở/đóng dropdown
     const [activeDropdown, setActiveDropdown] = useState<'location' | 'guests' | null>(null);

     // Gọi API lấy danh sách vị trí
     // Gọi API lấy danh sách vị trí
     useEffect(() => {
          let cancelled = false;

          getLocations()
               .then((data) => {
                    if (!cancelled) {
                         setLocations(data);
                         setError('');
                    }
               })
               .catch((err) => {
                    console.error(err);
                    if (!cancelled) {
                         setError('Không thể tải danh sách vị trí (kiểm tra lại tokenCybersoft)');
                    }
               })
               .finally(() => {
                    if (!cancelled) {
                         setLoading(false);
                    }
               });

          return () => {
               cancelled = true;
          };
     }, []);
     // Đóng dropdown khi click ra ngoài
     useEffect(() => {
          const handleClickOutside = (e: MouseEvent) => {
               if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                    setActiveDropdown(null);
               }
          };
          document.addEventListener('mousedown', handleClickOutside);
          return () => document.removeEventListener('mousedown', handleClickOutside);
     }, []);

     // Lọc danh sách vị trí theo từ khóa
     const filteredLocations = useMemo(() => {
          const cleanKey = removeAccents(keyword.trim());
          if (!cleanKey) return locations;
          return locations.filter((loc) => removeAccents(`${loc.tenViTri} ${loc.tinhThanh} ${loc.quocGia}`).includes(cleanKey));
     }, [locations, keyword]);

     const handleSelectLocation = (loc: LocationItem) => {
          setSelectedLocation(loc);
          setKeyword(`${loc.tenViTri}, ${loc.tinhThanh}`);
          setActiveDropdown(null);
     };

     const handleSearch = () => {
          // Nếu người dùng gõ mà chưa bấm chọn, tự lấy kết quả đầu tiên khớp
          const targetLocation = selectedLocation || (keyword.trim() && filteredLocations.length > 0 ? filteredLocations[0] : null);

          if (!targetLocation) {
               setActiveDropdown('location');
               return;
          }

          const params = new URLSearchParams({ maViTri: String(targetLocation.id) });
          if (checkIn) params.set('checkIn', checkIn);
          if (checkOut) params.set('checkOut', checkOut);
          if (guests > 0) params.set('guests', String(guests));

          router.push(`/rooms?${params.toString()}`);
     };

     return (
          <div ref={containerRef} className="relative z-30 mx-auto w-full max-w-4xl px-4">
               <div className="flex flex-col items-stretch rounded-3xl border border-gray-200 bg-white p-1.5 text-neutral-800 shadow-lg md:flex-row md:items-center md:rounded-full">
                    {/* 1. ĐỊA ĐIỂM */}
                    <div onClick={() => setActiveDropdown('location')} className="relative flex flex-[1.5] cursor-pointer flex-col justify-center rounded-full px-6 py-2.5 transition hover:bg-gray-100">
                         <label htmlFor="search-location" className="cursor-pointer text-xs font-bold text-neutral-900">
                              Địa điểm
                         </label>
                         <div className="flex items-center gap-1">
                              <input
                                   id="search-location"
                                   type="text"
                                   value={keyword}
                                   onFocus={() => setActiveDropdown('location')}
                                   onChange={(e) => {
                                        setKeyword(e.target.value);
                                        setSelectedLocation(null);
                                        setActiveDropdown('location');
                                   }}
                                   onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleSearch();
                                   }}
                                   placeholder="Bạn sắp đi đâu?"
                                   className="w-full bg-transparent text-sm text-neutral-800 outline-none placeholder:text-neutral-400"
                              />
                              {keyword && (
                                   <button
                                        type="button"
                                        onClick={(e) => {
                                             e.stopPropagation();
                                             setKeyword('');
                                             setSelectedLocation(null);
                                        }}
                                        aria-label="Xóa địa điểm"
                                        className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gray-200 text-xs text-neutral-600 hover:bg-gray-300"
                                   >
                                        ×
                                   </button>
                              )}
                         </div>

                         {/* Dropdown danh sách vị trí từ API */}
                         {activeDropdown === 'location' && (
                              <div onClick={(e) => e.stopPropagation()} className="absolute left-0 top-[calc(100%+12px)] z-50 max-h-80 w-full overflow-y-auto rounded-3xl border border-gray-200 bg-white p-3 shadow-2xl md:w-[360px]">
                                   {loading ? (
                                        <p className="p-4 text-center text-sm text-neutral-500">Đang tải địa điểm...</p>
                                   ) : error ? (
                                        <p className="p-4 text-center text-sm text-red-500">{error}</p>
                                   ) : filteredLocations.length > 0 ? (
                                        <ul className="space-y-1">
                                             {filteredLocations.map((loc) => (
                                                  <li key={loc.id} onClick={() => handleSelectLocation(loc)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-gray-100">
                                                       <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-neutral-700">
                                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                                                                 <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 14.5 9 2.5 2.5 0 0 1 12 11.5z" />
                                                            </svg>
                                                       </span>
                                                       <div className="min-w-0">
                                                            <p className="truncate text-sm font-medium text-neutral-900">
                                                                 {loc.tenViTri}, {loc.tinhThanh}
                                                            </p>
                                                            <p className="truncate text-xs text-neutral-500">{loc.quocGia}</p>
                                                       </div>
                                                  </li>
                                             ))}
                                        </ul>
                                   ) : (
                                        <p className="p-4 text-center text-sm text-neutral-500">Không tìm thấy địa điểm</p>
                                   )}
                              </div>
                         )}
                    </div>

                    <div className="hidden h-8 w-px bg-gray-200 md:block" />

                    {/* 2. NHẬN PHÒNG */}
                    <div className="flex flex-1 flex-col justify-center rounded-full px-5 py-2.5 transition hover:bg-gray-100">
                         <label htmlFor="check-in" className="cursor-pointer text-xs font-bold text-neutral-900">
                              Nhận phòng
                         </label>
                         <input id="check-in" type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="w-full cursor-pointer bg-transparent text-sm text-neutral-500 outline-none" />
                    </div>

                    <div className="hidden h-8 w-px bg-gray-200 md:block" />

                    {/* 3. TRẢ PHÒNG */}
                    <div className="flex flex-1 flex-col justify-center rounded-full px-5 py-2.5 transition hover:bg-gray-100">
                         <label htmlFor="check-out" className="cursor-pointer text-xs font-bold text-neutral-900">
                              Trả phòng
                         </label>
                         <input id="check-out" type="date" min={checkIn || undefined} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="w-full cursor-pointer bg-transparent text-sm text-neutral-500 outline-none" />
                    </div>

                    <div className="hidden h-8 w-px bg-gray-200 md:block" />

                    {/* 4. KHÁCH + NÚT TÌM KIẾM */}
                    <div onClick={() => setActiveDropdown(activeDropdown === 'guests' ? null : 'guests')} className="relative flex flex-[1.1] cursor-pointer items-center justify-between gap-2 rounded-full py-1.5 pl-5 pr-1.5 transition hover:bg-gray-100">
                         <div className="flex flex-col">
                              <span className="text-xs font-bold text-neutral-900">Khách</span>
                              <span className="text-sm text-neutral-400">{guests > 0 ? `${guests} khách` : 'Thêm khách'}</span>
                         </div>

                         <button
                              type="button"
                              onClick={(e) => {
                                   e.stopPropagation();
                                   handleSearch();
                              }}
                              className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FF385C] text-white transition hover:bg-[#E31C5F]"
                         >
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                   <circle cx="11" cy="11" r="7" />
                                   <line x1="21" y1="21" x2="16.65" y2="16.65" />
                              </svg>
                         </button>

                         {/* Dropdown tăng/giảm số khách */}
                         {activeDropdown === 'guests' && (
                              <div onClick={(e) => e.stopPropagation()} className="absolute right-0 top-[calc(100%+12px)] z-50 w-64 rounded-2xl border border-gray-200 bg-white p-4 shadow-2xl">
                                   <div className="flex items-center justify-between">
                                        <div>
                                             <p className="text-sm font-semibold text-neutral-900">Số lượng khách</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                             <button type="button" disabled={guests <= 0} onClick={() => setGuests((g) => Math.max(0, g - 1))} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gray-300 text-neutral-700 hover:border-neutral-900 disabled:cursor-not-allowed disabled:opacity-30">
                                                  -
                                             </button>
                                             <span className="w-4 text-center text-sm font-medium">{guests}</span>
                                             <button type="button" onClick={() => setGuests((g) => g + 1)} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gray-300 text-neutral-700 hover:border-neutral-900">
                                                  +
                                             </button>
                                        </div>
                                   </div>
                              </div>
                         )}
                    </div>
               </div>
          </div>
     );
}
