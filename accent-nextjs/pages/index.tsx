"use client";

import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import ApartmentsSection from "@/components/ApartmentsSection";
import WhyUs from "@/components/WhyUs";
import ExperiencesSection from "@/components/ExperiencesSection";
import Testimonials from "@/components/Testimonials";
import NeighbourhoodGuide from "@/components/NeighbourhoodGuide";
import LagosWaitlist from "@/components/LagosWaitlist";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";
import WhatsAppWidget from "@/components/WhatsAppWidget";
import MaintenanceGate from "@/components/MaintenanceGate";
import { subscribeListings } from "@/lib/listings";
import { incrementSiteStats, logVisitor } from "@/lib/settings";
import { FUNCTIONS_BASE_URL } from "@/lib/firebase";
import type { Listing } from "@/types/listing";

export default function Home() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);

  useEffect(() => {
    const unsub = subscribeListings(
      (data) => {
        setListings(data);
        setLoadingListings(false);
      },
      () => setLoadingListings(false)
    );
    incrementSiteStats(FUNCTIONS_BASE_URL);
    logVisitor(FUNCTIONS_BASE_URL);
    return unsub;
  }, []);

  return (
    <MaintenanceGate>
      <Nav />
      <main>
        <Hero listingCount={listings.length} />
        <ApartmentsSection listings={listings} loading={loadingListings} />
        <WhyUs />
        <ExperiencesSection />
        <Testimonials />
        <NeighbourhoodGuide />
        <LagosWaitlist />
        <ContactForm listings={listings} />
      </main>
      <Footer />
      <WhatsAppWidget />
    </MaintenanceGate>
  );
}
