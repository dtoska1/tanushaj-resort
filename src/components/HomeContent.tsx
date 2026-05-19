'use client';

import { useState } from 'react';
import Navbar from './layout/Navbar';
import Footer from './layout/Footer';
import Hero from './home/Hero';
import About from './home/About';
import Amenities from './home/Amenities';
import Rooms from './home/Rooms';
import Offers from './home/Offers';
import CTAStrip from './home/CTAStrip';
import ContactSection from './home/ContactSection';
import BookingOverlay from './booking/BookingOverlay';

export default function HomeContent({ minPricePerPerson }: { minPricePerPerson?: number }) {
  const [bookingOpen, setBookingOpen] = useState(false);

  return (
    <>
      <Navbar onBookNow={() => setBookingOpen(true)} />
      <main>
        <Hero onBookNow={() => setBookingOpen(true)} />
        <About />
        <Amenities />
        <Rooms onBookNow={() => setBookingOpen(true)} minPricePerPerson={minPricePerPerson} />
        <Offers />
        <CTAStrip onBookNow={() => setBookingOpen(true)} />
        <ContactSection />
      </main>
      <Footer />
      <BookingOverlay isOpen={bookingOpen} onClose={() => setBookingOpen(false)} />
    </>
  );
}
