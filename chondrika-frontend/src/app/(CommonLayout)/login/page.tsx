"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import showAlert from "@/lib/sweetalert";
import { motion } from "motion/react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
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
import { EASING_BEZIER } from "@/components/motion/variants";

type LoginFormValues = {
  email: string;
  password: string;
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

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
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setLoginError("");
    setIsLoading(true);

    try {
      const res = await signIn("credentials", {
        email: data.email.toLowerCase().trim(),
        password: data.password,
        redirect: false,
      });

      if (res?.error) {
        setLoginError(res.error);
        showAlert.error("লগইন ব্যর্থ হয়েছে", res.error);
        setIsLoading(false);
        return;
      }

      showAlert.toast.success("লগইন সফল হয়েছে!");
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setLoginError("লগইন প্রক্রিয়ায় সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
      showAlert.error("লগইন ব্যর্থ হয়েছে", "সার্ভারের সাথে সংযোগ স্থাপন করা সম্ভব হয়নি। আবার চেষ্টা করুন।");
      setIsLoading(false);
    }
  };


  const handleGoogleLogin = () => {
    signIn("google", { callbackUrl });
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-background px-4 py-12 md:py-16">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASING_BEZIER }}
        className="w-full max-w-md"
      >
        <Card className="border border-border bg-card shadow-lg transition-all">
          <CardHeader className="space-y-1.5 text-center mb-6">
            <CardTitle className="font-serif text-3xl font-bold tracking-tight text-primary">
              স্বাগতম
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              আপনার ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Login Error Alert */}
              {loginError && (
                <div className="rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3">
                  <p className="text-xs font-medium text-destructive text-center leading-relaxed">
                    {loginError}
                  </p>
                </div>
              )}

              {/* Email Field */}
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs sm:text-sm font-semibold text-primary">
                  ই-মেইল (Email)
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="EX: example@gmail.com"
                  className="h-10 text-foreground border-border focus-visible:border-primary focus-visible:ring-primary/20"
                  {...register("email", {
                    required: "ই-মেইল অবশ্যই দিতে হবে",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "সঠিক ই-মেইল দিন",
                    },
                  })}
                />
                {errors.email && (
                  <p className="text-xs font-medium text-destructive mt-0.5">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs sm:text-sm font-semibold text-primary">
                    পাসওয়ার্ড (Password)
                  </Label>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="আপনার পাসওয়ার্ড লিখুন"
                    className="h-10 text-foreground border-border focus-visible:border-primary focus-visible:ring-primary/20 pr-10"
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                    aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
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
                className="w-full h-11 bg-primary hover:bg-primary/95 text-primary-foreground font-semibold rounded-xl text-sm mt-2 shadow transition-colors disabled:opacity-70 cursor-pointer active:scale-98"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>লগইন হচ্ছে...</span>
                  </span>
                ) : (
                  "লগইন করুন"
                )}
              </Button>

              {/* Divider */}
              <div className="relative my-4 flex items-center justify-center">
                <span className="absolute w-full border-t border-border/80" />
                <span className="relative bg-card px-3 text-[11px] text-muted-foreground uppercase tracking-wider">
                  অথবা
                </span>
              </div>

              {/* Google Login Option */}
              <Button
                type="button"
                variant="outline"
                onClick={handleGoogleLogin}
                className="w-full h-11 border border-border bg-transparent hover:bg-muted text-foreground hover:text-foreground font-medium rounded-xl text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-98"
              >
                <GoogleIcon />
                <span>গুগল অ্যাকাউন্ট দিয়ে লগইন</span>
              </Button>

              {/* Register Page Link */}
              <p className="text-center text-xs text-muted-foreground mt-4">
                অ্যাকাউন্ট নেই?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-secondary hover:underline transition-colors"
                >
                  নতুন অ্যাকাউন্ট তৈরি করুন
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[85vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}