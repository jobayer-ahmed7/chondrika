"use client";

import { Menu, ShoppingCart, User } from "lucide-react";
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
import { useState, useSyncExternalStore } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { signOut } from "next-auth/react";
import { useCartStore } from "@/store/useCartStore";
import { toBengaliNumber } from "@/lib/utils";
import CartSheet from "../cart/CartSheet";

type UserProps = {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: string;
  } | null;
};

const Navbar = ({ session }: { session: UserProps | null }) => {

  // console.log({session})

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
      label: "কার্ট",
      href: "/cart",
    },

  ];

  const MobileNavLinks = [
    {
      label: "লগইন",
      href: "/login",
    },
    {
      label: "রেজিস্টার",
      href: "/register",
    }
  ]

  const pathname = usePathname();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const openCart = useCartStore((state) => state.openCart);
  const items = useCartStore((state) => state.items);

  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const totalItems = isHydrated
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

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
                        prefetch={true}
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
                  {MobileNavLinks.map((link) => {
                    const isActive = pathname === link.href;

                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        prefetch={true}
                        onClick={() => setMobileNavOpen(false)}
                        className={`rounded-md px-3 py-2 text-sm font-medium transition-colors md:hidden${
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
              prefetch={true}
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
                    src={session.user.image || "https://github.com/shadcn.png"}
                    alt={session?.user?.name as string}
                  />
                  <AvatarFallback>You</AvatarFallback>
                </Avatar>
              ) : (
                <User size={23} />
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuGroup>
                <DropdownMenuLabel>My Account</DropdownMenuLabel>

                {session?.user?.role === "admin" ? (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href="/admin" prefetch={true}>Dashboard</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => signOut()}>
                      Logout
                    </DropdownMenuItem>
                  </>
                ) : session?.user ? (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href="/customer" prefetch={true}>My Orders</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => signOut()}>
                      Logout
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href="/login" prefetch={true}>লগইন</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/register" prefetch={true}>রেজিস্টার</Link>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Search icon */}
          {/* <Search size={18} /> */}

          {/* Cart Icon Button */}
          <button
            type="button"
            onClick={openCart}
            className="relative p-1 text-primary-foreground/70 hover:text-secondary transition-colors cursor-pointer"
            aria-label="শপিং কার্ট খুলুন"
          >
            <ShoppingCart size={23} />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-secondary text-[#2A0D5C] font-sans text-[10px] font-bold shadow-xs animate-in zoom-in">
                {toBengaliNumber(totalItems)}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Global Cart Slide-Over Drawer */}
      <CartSheet />
    </nav>
  );
};

export default Navbar;
