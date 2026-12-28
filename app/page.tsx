import { Suspense } from 'react';
import HeroBanner from '@/components/HeroBanner/HeroBanner';
import LiveAnywhere from '@/components/LiveAnywhere/LiveAnywhere';
import NearbyDestinations from '@/components/NearbyDestinations/NearbyDestinations';

export default function Home() {
     return (
          <div>
               <HeroBanner />
               <Suspense
                 fallback={
                   <section className="bg-white py-12">
                     <div className="mx-auto max-w-7xl px-6">
                       <div className="h-7 w-72 animate-pulse rounded bg-gray-200" />
                       <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                         {Array.from({ length: 8 }).map((_, index) => (
                           <div key={index} className="h-16 animate-pulse rounded-xl bg-gray-100" />
                         ))}
                       </div>
                     </div>
                   </section>
                 }
               >
                 <NearbyDestinations />
               </Suspense>
               <LiveAnywhere />
          </div>
     );
}
