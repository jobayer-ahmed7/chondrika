"use client";

import { Menu, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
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
    },
  ];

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
      <div className="flex items-center justify-between container mx-auto">
        <div className="flex items-center gap-4">
          {/* mobile navigation bar */}
          <div className="md:hidden">
            <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
              <SheetTrigger asChild>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  className="text-primary-foreground/60 p-1 cursor-pointer flex items-center justify-center"
                  aria-label="মেনু খুলুন"
                >
                  <Menu />
                </motion.button>
              </SheetTrigger>
              <SheetContent side="left" className="px-3">
                <SheetHeader className="text-left">
                  <SheetTitle className="text-xl font-semibold text-primary">
                    <AnimatedBrandLogo size={35} textClassName="text-lg" />
                  </SheetTitle>
                </SheetHeader>

                <nav className="flex flex-col gap-2 mt-4">
                  {NavLinks.map((link, idx) => {
                    const isActive = pathname === link.href;

                    return (
                      <motion.div
                        key={link.href}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05, duration: 0.25 }}
                      >
                        <Link
                          href={link.href}
                          prefetch={true}
                          onClick={() => setMobileNavOpen(false)}
                          className={`block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                            isActive
                              ? "bg-primary text-secondary"
                              : "text-foreground hover:bg-accent hover:text-accent-foreground"
                          }`}
                        >
                          {link.label}
                        </Link>
                      </motion.div>
                    );
                  })}
                  {MobileNavLinks.map((link, idx) => {
                    const isActive = pathname === link.href;

                    return (
                      <motion.div
                        key={link.href}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: (NavLinks.length + idx) * 0.05, duration: 0.25 }}
                      >
                        <Link
                          href={link.href}
                          prefetch={true}
                          onClick={() => setMobileNavOpen(false)}
                          className={`block rounded-md px-3 py-2 text-sm font-medium transition-colors md:hidden ${
                            isActive
                              ? "bg-primary text-secondary"
                              : "text-foreground hover:bg-accent hover:text-accent-foreground"
                          }`}
                        >
                          {link.label}
                        </Link>
                      </motion.div>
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
              className={`cursor-pointer bg-none border-none p-0 text-sm transition-colors hover:text-secondary relative ${
                pathname === link.href
                  ? "text-secondary font-semibold"
                  : "text-primary-foreground/60"
              }`}
            >
              {link.label}
              {pathname === link.href && (
                <motion.div
                  layoutId="navbarActiveIndicator"
                  className="absolute -bottom-1 left-0 right-0 h-0.5 bg-secondary rounded-full"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4 text-primary-foreground/60">
          {/* user */}
          {session?.user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <motion.div whileTap={{ scale: 0.9 }} className="cursor-pointer">
                  <Avatar className="w-6 h-6 border border-secondary/30">
                    <AvatarImage
                      src={session.user.image || "https://github.com/shadcn.png"}
                      alt={session?.user?.name as string}
                    />
                    <AvatarFallback>You</AvatarFallback>
                  </Avatar>
                </motion.div>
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
                  ) : (
                    <>
                      <DropdownMenuItem asChild>
                        <Link href="/customer" prefetch={true}>আমার অর্ডার</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => signOut()}>
                        লগ আউট
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link
              href="/login"
              className="text-xs sm:text-sm font-medium hover:text-secondary transition-colors"
            >
              লগইন
            </Link>
          )}

          {/* Cart Icon Button */}
          <motion.button
            whileTap={{ scale: 0.88 }}
            type="button"
            onClick={openCart}
            className="relative p-1 text-primary-foreground/70 hover:text-secondary transition-colors cursor-pointer"
            aria-label="শপিং কার্ট খুলুন"
          >
            <ShoppingCart size={23} />
            <AnimatePresence mode="popLayout">
              {totalItems > 0 && (
                <motion.span
                  key={totalItems}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ type: "spring", stiffness: 350, damping: 20 }}
                  className="absolute -top-1.5 -right-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-secondary text-[#2A0D5C] font-sans text-[10px] font-bold shadow-xs"
                >
                  {toBengaliNumber(totalItems)}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      {/* Global Cart Slide-Over Drawer */}
      <CartSheet />
    </nav>
  );
};

export default Navbar;
