import Footer from '@/components/Footer/Footer';
import HeroBanner from '@/components/HeroBanner/HeroBanner';
import LiveAnywhere from '@/components/LiveAnywhere/LiveAnywhere';
import Navbar from '@/components/Navbar/Navbar';
import NearbyDestinations from '@/components/NearbyDestinations/NearbyDestinations';

export default function Home() {
     return (
          <div>
               <Navbar />
               <HeroBanner />
               <NearbyDestinations />
               <LiveAnywhere />
               <Footer />
          </div>
     );
}
