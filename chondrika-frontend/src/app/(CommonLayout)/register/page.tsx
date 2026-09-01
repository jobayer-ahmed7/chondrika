"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2 } from "lucide-react";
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

  const sendOtp = async (data: RegisterFormValues) => {
    setIsSendingOtp(true);
    try {
      // Mock OTP send — replace with real POST /api/auth/send-otp
      await new Promise((resolve) => setTimeout(resolve, 900));

      pendingData.current = data;
      setDirection(1);
      setStep("otp");
      setOtp("");
      setOtpError("");
      startResendTimer();
      toast.success("আপনার ইমেইলে OTP পাঠানো হয়েছে");
    } catch {
      toast.error("OTP পাঠাতে সমস্যা হয়েছে, আবার চেষ্টা করুন");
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

  const handleVerifyOtp = async () => {
    if (otp.length !== 6) {
      setOtpError("৬ সংখ্যার OTP দিন");
      return;
    }
    setIsVerifyingOtp(true);
    setOtpError("");
    try {
      // Mock verify — replace with real POST /api/auth/verify-otp
      await new Promise((resolve) => setTimeout(resolve, 900));
      console.log("Registering with:", pendingData.current, "OTP:", otp);

      toast.success("অ্যাকাউন্ট তৈরি সফল হয়েছে!");
      if (timerRef.current) clearInterval(timerRef.current);
      // redirect or reset flow here, e.g. router.push("/login")
    } catch {
      setOtpError("ভুল OTP অথবা মেয়াদ শেষ হয়ে গেছে");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleGoogleLogin = () => {
    toast.info("গুগল দিয়ে সাইন-ইন করার ফিচারটি শীঘ্রই যুক্ত করা হচ্ছে!");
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
                  </CardHeader>

                  <form onSubmit={handleSubmit(sendOtp)} className="space-y-4">
                    {/* Name Field */}
                    <div className="space-y-1">
                      <Label htmlFor="name" className="text-sm font-medium text-primary">
                        আপনার নাম
                      </Label>
                      <Input
                        id="name"
                        type="text"
                        placeholder="EX: Sabbir Rahman"
                        className="h-10 text-primary border-border focus-visible:border-primary focus-visible:ring-primary/20"
                        {...register("name", {
                          required: "নাম অবশ্যই দিতে হবে",
                          minLength: { value: 3, message: "নাম অন্তত ৩ অক্ষরের হতে হবে" },
                          validate: (value) =>
                            value.trim().length > 0 || "নাম অবশ্যই দিতে হবে",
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
                        placeholder="EX: example@gmail.com"
                        className="h-10 text-primary border-border focus-visible:border-primary focus-visible:ring-primary/20"
                        {...register("email", {
                          required: "ইমেইল অবশ্যই দিতে হবে",
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: "সঠিক ইমেইল ঠিকানা দিন",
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
                          placeholder="অন্তত ৬টি ক্যারেক্টার"
                          className="h-10 text-primary border-border focus-visible:border-primary focus-visible:ring-primary/20 pr-10"
                          {...register("password", {
                            required: "পাসওয়ার্ড অবশ্যই দিতে হবে",
                            minLength: { value: 6, message: "পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে" },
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

                    {/* Confirm Password Field */}
                    <div className="space-y-1">
                      <Label htmlFor="confirmPassword" className="text-sm font-medium text-primary">
                        পাসওয়ার্ড নিশ্চিত করুন
                      </Label>
                      <div className="relative">
                        <Input
                          id="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="পাসওয়ার্ডটি আবার লিখুন"
                          className="h-10 text-primary border-border focus-visible:border-primary focus-visible:ring-primary/20 pr-10"
                          {...register("confirmPassword", {
                            required: "পাসওয়ার্ড নিশ্চিত করুন",
                            validate: (value) =>
                              value === passwordValue || "পাসওয়ার্ড দুটি মেলেনি",
                          })}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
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
                      className="w-full h-11 bg-primary hover:bg-primary/95 text-primary-foreground font-medium rounded-lg text-sm mt-2 shadow transition-colors"
                    >
                      {isSendingOtp ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          OTP পাঠানো হচ্ছে...
                        </>
                      ) : (
                        "OTP পাঠান"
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
                      className="w-full h-11 border border-border bg-transparent hover:bg-muted text-primary hover:text-primary font-medium rounded-lg text-sm flex items-center justify-center gap-2 transition-colors"
                    >
                      <GoogleIcon />
                      গুগল অ্যাকাউন্ট দিয়ে সাইন-আপ
                    </Button>

                    {/* Login Page Link */}
                    <p className="text-center text-xs text-muted-foreground mt-4">
                      অ্যাকাউন্ট আছে?{" "}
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
                  <CardHeader className="space-y-1.5 text-center mb-8 p-0">
                    <CardTitle className="font-serif text-3xl font-bold tracking-tight text-primary">
                      OTP যাচাই করুন
                    </CardTitle>
                    <p className="text-sm text-muted-foreground pt-1">
                      <span className="font-medium text-primary">
                        {pendingData.current?.email}
                      </span>{" "}
                      এ একটি ৬ সংখ্যার কোড পাঠানো হয়েছে
                    </p>
                  </CardHeader>

                  <div className="space-y-6">
                    <div className="flex flex-col items-center gap-2">
                      sfdg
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
                      className="w-full h-11 bg-primary hover:bg-primary/95 text-primary-foreground font-medium rounded-lg text-sm shadow transition-colors"
                    >
                      {isVerifyingOtp ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          যাচাই করা হচ্ছে...
                        </>
                      ) : (
                        "যাচাই করুন"
                      )}
                    </Button>

                    <div className="flex items-center justify-between text-xs mt-4">
                      <button
                        type="button"
                        onClick={handleBackToRegister}
                        className="font-medium text-muted-foreground hover:text-primary transition-colors"
                      >
                        ← তথ্য পরিবর্তন করুন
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