"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import showAlert from "@/lib/sweetalert";
import { Eye, EyeOff, Loader2, Info } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { GoogleIcon } from "@/assets/icons";
import { signIn } from "next-auth/react";
import { registerUser, verifyOtp, resendOtp } from "@/services/auth.service";

type RegisterFormValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type Step = "register" | "otp";

const RESEND_SECONDS = 60;

// Slide variants: register form exits left, otp form enters from right (and vice versa on back)
const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? "100%" : "-100%",
    opacity: 0,
    position: "absolute" as const,
  }),
  center: {
    x: 0,
    opacity: 1,
    position: "relative" as const,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? "-100%" : "100%",
    opacity: 0,
    position: "absolute" as const,
  }),
};

export default function RegisterPage() {
  const router = useRouter();

  const [step, setStep] = useState<Step>("register");
  const [direction, setDirection] = useState(1); // 1 = forward, -1 = back
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [resendTimer, setResendTimer] = useState(0);

  const pendingData = useRef<RegisterFormValues | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    mode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = watch("password");

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startResendTimer = () => {
    setResendTimer(RESEND_SECONDS);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Step 1: Send registration data & initiate OTP
  const sendOtp = async (data: RegisterFormValues) => {
    setIsSendingOtp(true);
    try {
      const response = await registerUser({
        name: data.name.trim(),
        email: data.email.toLowerCase().trim(),
        password: data.password,
      });

      if (!response.success) {
        showAlert.error("রেজিস্ট্রেশন ত্রুটি", response.message || "রেজিস্ট্রেশন করতে সমস্যা হয়েছে");
        return;
      }

      pendingData.current = data;
      setDirection(1);
      setStep("otp");
      setOtp("");
      setOtpError("");
      startResendTimer();
      showAlert.success("OTP পাঠানো হয়েছে", response.message || "আপনার ইমেইলে ৬ সংখ্যার ভেরিফিকেশন OTP কোড পাঠানো হয়েছে।");
    } catch {
      showAlert.error("সার্ভার ত্রুটি", "সার্ভারে সমস্যা হয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsSendingOtp(false);
    }

  };

  const handleBackToRegister = () => {
    setDirection(-1);
    setStep("register");
    setOtp("");
    setOtpError("");
    if (timerRef.current) clearInterval(timerRef.current);
  };

  // Step 2: Verify 6-digit OTP and complete registration
  const handleVerifyOtp = async () => {
    if (otp.length !== 6) {
      setOtpError("৬ সংখ্যার OTP কোড লিখুন");
      return;
    }

    if (!pendingData.current?.email) {
      showAlert.error("ত্রুটি", "রেজিস্ট্রেশন তথ্য পাওয়া যায়নি");
      return;
    }

    setIsVerifyingOtp(true);
    setOtpError("");
    try {
      const response = await verifyOtp({
        email: pendingData.current.email.toLowerCase().trim(),
        otp: otp.trim(),
      });

      if (!response.success) {
        setOtpError(response.message || "ভুল OTP কোড বা মেয়াদ শেষ হয়ে গেছে");
        showAlert.error("ভেরিফিকেশন ব্যর্থ", response.message || "ভেরিফিকেশন ব্যর্থ হয়েছে");
        return;
      }

      showAlert.toast.success("অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!");
      if (timerRef.current) clearInterval(timerRef.current);

      // Automatically sign in the user
      const loginRes = await signIn("credentials", {
        email: pendingData.current.email.toLowerCase().trim(),
        password: pendingData.current.password,
        redirect: false,
      });

      if (!loginRes?.error) {
        router.push("/");
        router.refresh();
      } else {
        router.push("/login");
      }
    } catch {
      setOtpError("ভেরিফিকেশন প্রক্রিয়ায় সমস্যা হয়েছে");
      showAlert.error("সার্ভার সমস্যা", "ভেরিফিকেশন সম্পন্ন করা সম্ভব হয়নি। আবার চেষ্টা করুন।");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (!pendingData.current?.email || resendTimer > 0) return;

    try {
      const response = await resendOtp(pendingData.current.email.toLowerCase().trim());
      if (response.success) {
        showAlert.toast.success(response.message || "নতুন OTP পাঠানো হয়েছে");
        startResendTimer();
      } else {
        showAlert.error("OTP ত্রুটি", response.message || "ওটিপি পাঠাতে সমস্যা হয়েছে");
      }
    } catch {
      showAlert.error("সার্ভার ত্রুটি", "ওটিপি পুনরায় পাঠাতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    }
  };


  const handleGoogleLogin = () => {
    signIn("google", { callbackUrl: "/admin" });
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-background px-4 py-12 md:py-16">
      <div className="w-full max-w-md">
        <Card className="border border-border bg-card shadow-lg transition-all overflow-hidden">
          <CardContent className="relative p-6 overflow-hidden">
            <AnimatePresence mode="popLayout" custom={direction} initial={false}>
              {step === "register" && (
                <motion.div
                  key="register"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: "spring", stiffness: 320, damping: 32 }}
                  className="w-full"
                >
                  <CardHeader className="space-y-1.5 text-center mb-8 p-0">
                    <CardTitle className="font-serif text-3xl font-bold tracking-tight text-primary">
                      নতুন অ্যাকাউন্ট খুলুন
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                      চন্দ্রিকা পরিবারের সদস্য হতে নিচের তথ্যগুলো পূরণ করুন
                    </p>
                  </CardHeader>

                  <form onSubmit={handleSubmit(sendOtp)} className="space-y-4">
                    {/* Name Field */}
                    <div className="space-y-1">
                      <Label htmlFor="name" className="text-sm font-medium text-primary">
                        পূর্ণ নাম
                      </Label>
                      <Input
                        id="name"
                        type="text"
                        placeholder="আপনার পুরো নাম লিখুন"
                        className="h-10 text-primary border-border focus-visible:border-primary focus-visible:ring-primary/20"
                        {...register("name", {
                          required: "নাম অবশ্যই দিতে হবে",
                          minLength: {
                            value: 3,
                            message: "নাম অন্তত ৩ অক্ষরের হতে হবে",
                          },
                        })}
                      />
                      {errors.name && (
                        <p className="text-xs font-medium text-destructive mt-0.5">
                          {errors.name.message}
                        </p>
                      )}
                    </div>

                    {/* Email Field */}
                    <div className="space-y-1">
                      <Label htmlFor="email" className="text-sm font-medium text-primary">
                        ই-মেইল
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="example@gmail.com"
                        className="h-10 text-primary border-border focus-visible:border-primary focus-visible:ring-primary/20"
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
                    <div className="space-y-1">
                      <Label htmlFor="password" className="text-sm font-medium text-primary">
                        পাসওয়ার্ড
                      </Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          placeholder="অন্তত ৬ অক্ষরের পাসওয়ার্ড দিন"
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
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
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

                    {/* Confirm Password Field */}
                    <div className="space-y-1">
                      <Label htmlFor="confirmPassword" className="text-sm font-medium text-primary">
                        পাসওয়ার্ড নিশ্চিত করুন
                      </Label>
                      <div className="relative">
                        <Input
                          id="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="একই পাসওয়ার্ড পুনরায় লিখুন"
                          className="h-10 text-primary border-border focus-visible:border-primary focus-visible:ring-primary/20 pr-10"
                          {...register("confirmPassword", {
                            required: "পাসওয়ার্ড নিশ্চিত করুন",
                            validate: (value) =>
                              value === passwordValue || "পাসওয়ার্ড দুটি মিলছে না",
                          })}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                        >
                          {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <p className="text-xs font-medium text-destructive mt-0.5">
                          {errors.confirmPassword.message}
                        </p>
                      )}
                    </div>

                    {/* Submit Button */}
                    <Button
                      type="submit"
                      disabled={isSendingOtp}
                      className="w-full h-11 bg-primary hover:bg-primary/95 text-primary-foreground font-medium rounded-lg text-sm mt-2 shadow transition-colors disabled:opacity-70 cursor-pointer"
                    >
                      {isSendingOtp ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          OTP পাঠানো হচ্ছে...
                        </>
                      ) : (
                        "ওটিপি পাঠান"
                      )}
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
                      className="w-full h-11 border border-border bg-transparent hover:bg-muted text-primary hover:text-primary font-medium rounded-lg text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <GoogleIcon />
                      গুগল অ্যাকাউন্ট দিয়ে সাইন-আপ
                    </Button>

                    {/* Login Page Link */}
                    <p className="text-center text-xs text-muted-foreground mt-4">
                      ইতিমধ্যে অ্যাকাউন্ট আছে?{" "}
                      <Link
                        href="/login"
                        className="font-medium text-secondary hover:text-secondary-foreground transition-colors hover:underline"
                      >
                        লগইন করুন
                      </Link>
                    </p>
                  </form>
                </motion.div>
              )}

              {step === "otp" && (
                <motion.div
                  key="otp"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: "spring", stiffness: 320, damping: 32 }}
                  className="w-full"
                >
                  <CardHeader className="space-y-1.5 text-center mb-6 p-0">
                    <CardTitle className="font-serif text-2xl font-bold tracking-tight text-primary">
                      ই-মেইল যাচাই করুন
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium text-primary">
                        {pendingData.current?.email}
                      </span>{" "}
                      ঠিকানায় পাঠানো ৬ সংখ্যার OTP কোডটি লিখুন
                    </p>
                  </CardHeader>

                  <div className="space-y-6">
                    {/* OTP Input Field */}
                    <div className="flex flex-col items-center gap-2">
                      <InputOTP
                        maxLength={6}
                        value={otp}
                        onChange={(value) => {
                          setOtp(value);
                          if (otpError) setOtpError("");
                        }}
                      >
                        <InputOTPGroup>
                          <InputOTPSlot index={0} />
                          <InputOTPSlot index={1} />
                          <InputOTPSlot index={2} />
                          <InputOTPSlot index={3} />
                          <InputOTPSlot index={4} />
                          <InputOTPSlot index={5} />
                        </InputOTPGroup>
                      </InputOTP>
                      {otpError && (
                        <p className="text-xs font-medium text-destructive mt-1">
                          {otpError}
                        </p>
                      )}
                    </div>

                    <Button
                      type="button"
                      onClick={handleVerifyOtp}
                      disabled={isVerifyingOtp || otp.length !== 6}
                      className="w-full h-11 bg-primary hover:bg-primary/95 text-primary-foreground font-medium rounded-lg text-sm shadow transition-colors cursor-pointer"
                    >
                      {isVerifyingOtp ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          যাচাই করা হচ্ছে...
                        </>
                      ) : (
                        "যাচাই সম্পন্ন করুন"
                      )}
                    </Button>

                    {/* Spam / Junk folder tip */}
                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-left">
                      <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        ইনবক্সে ই-মেইল দেখতে না পেলে অনুগ্রহ করে আপনার ই-মেইলের <strong className="text-foreground font-semibold">Spam (স্প্যাম)</strong> অথবা <strong className="text-foreground font-semibold">Junk</strong> ফোল্ডার চেক করুন।
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs mt-4">
                      <button
                        type="button"
                        onClick={handleBackToRegister}
                        className="font-medium text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                      >
                        ← তথ্য পরিবর্তন করুন
                      </button>

                      <button
                        type="button"
                        onClick={handleResendOtp}
                        disabled={resendTimer > 0}
                        className="font-medium text-secondary hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer"
                      >
                        {resendTimer > 0
                          ? `পুনরায় পাঠান (${resendTimer}s)`
                          : "পুনরায় কোড পাঠান"}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}