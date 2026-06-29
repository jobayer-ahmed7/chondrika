"use client";

import { Heart, Search, ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {usePathname} from "next/navigation";

const Navbar = () => {
  const NavLinks = [
    {
      label: "হোম",
      href: "/",
    },
    {
      label: "কালেকশন",
      href: "/products",
    },
    {
      label: "কম্বো দেখুন",
      href: "/combos",
    },
    {
      label: "যোগাযোগ",
      href: "/contact",
    },
  ];

  const pathname = usePathname();

  return (
    <nav className="bg-primary sticky top-0 z-50">
      <div className=" flex items-center justify-between  px-8 py-3.5 container mx-auto">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2">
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
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-7">
          {NavLinks.map((link, i) => (
            
            <Link
              href={link.href}
              key={i}
              className={`cursor-pointer bg-none border-none p-0 text-sm transition-colors hover:text-secondary ${
                pathname === link.href ? "text-secondary" : "text-primary-foreground/60"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          {/* Search icon */}
          <Search className="text-primary-foreground/60" size={18} />
          {/* Heart icon */}
          <Heart className="text-primary-foreground/60" size={18} />

          {/*cart */}
          <ShoppingCart className="text-primary-foreground/60" size={18} />
          {/* <button className="cursor-pointer rounded bg-secondary px-4.5 py-2 text-xs font-semibold text-primary transition-opacity hover:opacity-90">
            লগইন করুন
          </button> */}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
