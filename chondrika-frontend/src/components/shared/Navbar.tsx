import Image from "next/image";
import React from "react";

const Navbar = () => {
  const links = ["হোম", "কালেকশন", "কম্বো দেখুন", "যোগাযোগ"];

  return (
    <nav className="bg-primary sticky top-0 z-50">
      <div className=" flex items-center justify-between  px-8 py-3.5 container mx-auto">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <Image
            src="/logo.png"
            alt="Chondrika Logo"
            width={40}
            height={40}
            className="rounded-full"
          />
          <span className="font-sans text-2xl  font-semibold tracking-wider text-secondary">
            চন্দ্রিকা
          </span>
        </div>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-7">
          {links.map((l, i) => (
            <button
              key={l}
              className={`cursor-pointer bg-none border-none p-0 text-sm transition-colors hover:text-secondary ${
                i === 0 ? "text-secondary" : "text-primary-foreground/60"
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          {/* Search icon */}
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-primary-foreground/60"
            aria-label="Search"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          {/* Heart icon */}
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-primary-foreground/60"
            aria-label="Wishlist"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
          <button className="cursor-pointer rounded bg-secondary px-4.5 py-2 text-xs font-semibold text-primary transition-opacity hover:opacity-90">
            অর্ডার করুন
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
