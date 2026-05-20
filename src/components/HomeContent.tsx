'use client';

import { useState, useEffect } from 'react';
import Navbar from './layout/Navbar';
import Footer from './layout/Footer';
import Hero from './home/Hero';
import About from './home/About';
import Amenities from './home/Amenities';
import Rooms from './home/Rooms';
import Offers from './home/Offers';
import CTAStrip from './home/CTAStrip';
import ContactSection from './home/ContactSection';
import FAQ from './home/FAQ';
import BookingOverlay from './booking/BookingOverlay';

interface HomeContentProps {
  minPricePerPerson?: number;
  initialSection?: string;
}

export default function HomeContent({ minPricePerPerson, initialSection }: HomeContentProps) {
  const [bookingOpen, setBookingOpen] = useState(false);

  useEffect(() => {
    if (!initialSection) return;
    const el = document.getElementById(initialSection);
    if (el) {
      const timer = setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 120);
      return () => clearTimeout(timer);
    }
  }, [initialSection]);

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
        <FAQ />
        <ContactSection />
      </main>
      <Footer />
      <BookingOverlay isOpen={bookingOpen} onClose={() => setBookingOpen(false)} />
    </>
  );
}
