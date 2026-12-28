import { Suspense } from 'react';
import Image from 'next/image';
import SearchBar from '@/components/SearchBar/SearchBar';

export default function HeroBanner() {
     return (
          <section className="relative bg-black pb-14 pt-2 text-white">
               <div className="relative z-30 -mb-8">
                    <Suspense fallback={<div className="mx-auto h-16 w-full max-w-4xl rounded-full bg-white/10" />}>
                         <SearchBar />
                    </Suspense>
               </div>

               <div className="relative z-10 mx-auto max-w-7xl px-6">
                    {/* Thêm class "relative" để Image fill ăn theo khung này */}
                    <div className="relative h-[360px] w-full overflow-hidden rounded-xl md:h-[540px]">
                         <Image src="/hero-banner.jpg" alt="AirBnB Hero Banner" fill className="object-cover object-center" />
                    </div>

                    <h1 className="mt-10 text-center text-2xl font-medium tracking-wide md:text-3xl">Nhờ có Host, mọi điều đều có thể</h1>
               </div>
          </section>
     );
}
