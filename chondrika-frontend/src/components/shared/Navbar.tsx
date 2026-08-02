"use client";

import { Menu, Search, ShoppingCart, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AnimatedBrandLogo from "./AnimatedBrandLogo";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { signOut } from "next-auth/react";

type UserProps = {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null;
};

const Navbar = ({ session }: { session: UserProps | null }) => {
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

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <nav className="bg-primary sticky top-0 z-50 py-3.5 px-3">
      <div className=" flex items-center justify-between   container mx-auto">
        <div className="flex items-center gap-3">
          {/* mobile navigation bar */}
          <div className="md:hidden">
            <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
              <SheetTrigger>
                <Menu className="text-primary-foreground/60" />
              </SheetTrigger>
              <SheetContent side="left" className="px-3">
                <SheetHeader className=" text-left">
                  <SheetTitle className="text-xl font-semibold text-primary">
                    <AnimatedBrandLogo size={35} textClassName="text-lg" />
                  </SheetTitle>
                </SheetHeader>

                <nav className="flex flex-col gap-2">
                  {NavLinks.map((link) => {
                    const isActive = pathname === link.href;

                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileNavOpen(false)}
                        className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-primary text-secondary"
                            : "text-foreground hover:bg-accent hover:text-accent-foreground"
                        }`}
                      >
                        {link.label}
                      </Link>
                    );
                  })}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
          {/* Brand */}
          <AnimatedBrandLogo size={35} />
        </div>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-7">
          {NavLinks.map((link, i) => (
            <Link
              href={link.href}
              key={i}
              className={`cursor-pointer bg-none border-none p-0 text-sm transition-colors hover:text-secondary ${
                pathname === link.href
                  ? "text-secondary"
                  : "text-primary-foreground/60"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4 text-primary-foreground/60">
          {/* user */}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              {session?.user ? (
                <Avatar className="w-5 h-5">
                  <AvatarImage
                    src="https://github.com/shadcn.png"
                    alt="@shadcn"
                  />
                  <AvatarFallback>You</AvatarFallback>
                </Avatar>
              ) : (
                <User size={18} />
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuGroup>
                <DropdownMenuLabel>My Account</DropdownMenuLabel>

                {session?.user ? (
                  <DropdownMenuGroup>
                  <DropdownMenuItem>
                    <Link href="/customer">My Orders</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => signOut()}>
                    Logout
                  </DropdownMenuItem>
                   </DropdownMenuGroup>
                ) : (
                  <DropdownMenuItem>
                    <Link href="/login">লগইন করুন </Link>
                  </DropdownMenuItem>
                )}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Search icon */}
          <Search size={18} />

          {/*cart */}
          <ShoppingCart size={18} />
          {/* <button className="cursor-pointer rounded bg-secondary px-4.5 py-2 text-xs font-semibold text-primary transition-opacity hover:opacity-90">
            লগইন করুন
          </button> */}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
