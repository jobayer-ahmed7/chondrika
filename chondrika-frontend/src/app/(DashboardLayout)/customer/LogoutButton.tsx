"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LogoutButton() {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => signOut({ callbackUrl: "/" })}
      className="h-8 px-2.5 sm:px-3 text-xs font-medium border-border hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-colors cursor-pointer"
      title="লগআউট"
    >
      <LogOut className="w-3.5 h-3.5 sm:mr-1.5" />
      <span className="hidden sm:inline">লগআউট</span>
    </Button>
  );
}
