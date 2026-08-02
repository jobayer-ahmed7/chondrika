"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { GoogleIcon } from "@/assets/icons";
import { signIn } from "next-auth/react";

type LoginFormValues = {
  phone: string;
  password: string;
};

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    mode: "onChange",
    defaultValues: {
      phone: "",
      password: "",
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    setLoginError("");
    setIsLoading(true);

    // Mock login request
    setTimeout(() => {
      console.log(data);
      setIsLoading(false);
      toast.success("লগইন সফল হয়েছে!");
      // On failure you'd do: setLoginError("ফোন নম্বর অথবা পাসওয়ার্ড সঠিক নয়");
      // toast.error("লগইন ব্যর্থ হয়েছে");
    }, 800);
  };

  const handleGoogleLogin = () => {
   signIn("google", { callbackUrl: "/admin" });
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-background px-4 py-12 md:py-16">
      <div className="w-full max-w-md">
        <Card className="border border-border bg-card shadow-lg transition-all">
          <CardHeader className="space-y-1.5 text-center mb-10">
            <CardTitle className="font-serif text-3xl font-bold tracking-tight text-primary">
               স্বাগতম
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Login Error */}
              {loginError && (
                <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-3 py-2">
                  <p className="text-xs font-medium text-destructive text-center">
                    {loginError}
                  </p>
                </div>
              )}

              {/* Phone Field */}
              <div className="space-y-1">
                <Label htmlFor="phone" className="text-sm font-medium text-primary">
                  মোবাইল নম্বর
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="EX: 015XXXXXXXX"
                  className="h-10 text-primary border-border focus-visible:border-primary focus-visible:ring-primary/20"
                  {...register("phone", {
                    required: "মোবাইল নম্বর অবশ্যই দিতে হবে",
                    pattern: {
                      value: /^(01[3-9]\d{8})$/,
                      message: "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (EX: 015XXXXXXXX)",
                    },
                  })}
                />
                {errors.phone && (
                  <p className="text-xs font-medium text-destructive mt-0.5">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-sm font-medium text-primary">
                    পাসওয়ার্ড
                  </Label>
                </div>
                <div className="relative">
  <Input
    id="password"
    type={showPassword ? "text" : "password"}
    placeholder="আপনার পাসওয়ার্ড লিখুন"
    className="h-10 text-primary border-border focus-visible:border-primary focus-visible:ring-primary/20 pr-10"
    {...register("password", {
      required: "পাসওয়ার্ড অবশ্যই দিতে হবে",
      minLength: {
        value: 6,
        message: "পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে",
      },
    })}
  />
  <button
    type="button"
    onClick={() => setShowPassword(!showPassword)}
    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
  >
    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
  </button>
</div>
                {errors.password && (
                  <p className="text-xs font-medium text-destructive mt-0.5">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 bg-primary hover:bg-primary/95 text-primary-foreground font-medium rounded-lg text-sm mt-2 shadow transition-colors disabled:opacity-70"
              >
                {isLoading ? "লগইন হচ্ছে..." : "লগইন করুন"}
              </Button>

              {/* Divider */}
              <div className="relative my-4 flex items-center justify-center">
                <span className="absolute w-full border-t border-border" />
                <span className="relative bg-card px-3 text-xs text-muted-foreground uppercase tracking-wider">
                  অথবা
                </span>
              </div>

              {/* Google Login Option */}
              <Button
                type="button"
                variant="outline"
                onClick={handleGoogleLogin}
                className="w-full h-11 border border-border bg-transparent hover:bg-muted text-primary hover:text-primary font-medium rounded-lg text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <GoogleIcon />
                গুগল অ্যাকাউন্ট দিয়ে লগইন
              </Button>

              {/* Register Page Link */}
              <p className="text-center text-xs text-muted-foreground mt-4">
                অ্যাকাউন্ট নেই?{" "}
                <Link
                  href="/register"
                  className="font-medium text-secondary hover:text-secondary-foreground transition-colors hover:underline"
                >
                  অ্যাকাউন্ট তৈরি করুন
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}