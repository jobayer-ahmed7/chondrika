"use client";

import HeroSection from "@/components/home/HeroSection";
import Navbar from "@/components/shared/Navbar";
import NoticeBanner from "@/components/shared/NoticeBanner";
import WhyChondrika from "@/components/home/WhyChondrika";
import HomeCTA from "@/components/home/HomeCTA";
import Footer from "@/components/shared/Footer";
import FeaturedCombo from "@/components/home/FeaturedCombo";

const Home = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ── Navbar ──────────────────────────────── */}
      <Navbar />

      {/* ── Hero ────────────────────────────────── */}
      <HeroSection />

      {/* ── Notice Banner ──────────────────────── */}
      <NoticeBanner />

      {/* ── Featured Combo ───────────────────────── */}
      <FeaturedCombo />

      {/* ── Why Chondrika ───────────────────────── */}
      <WhyChondrika />

      {/* ── CTA ─────────────────────────────────── */}
      <HomeCTA />

      {/* ── Footer ──────────────────────────────── */}
      <Footer />
    </div>
  );
};

export default Home;
