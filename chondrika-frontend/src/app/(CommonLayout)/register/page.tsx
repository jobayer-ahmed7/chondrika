"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { GoogleIcon } from "@/assets/icons";

type RegisterFormValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export default function RegisterPage() {
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

  const onSubmit = (data: RegisterFormValues) => {
    // Mock successful registration
    console.log(data);
    setIsSuccess(true);
    toast.success("অ্যাকাউন্ট তৈরি সফল হয়েছে!");
  };

  const handleGoogleLogin = () => {
    // Mock Google Login trigger
    toast.info("গুগল দিয়ে সাইন-ইন করার ফিচারটি শীঘ্রই যুক্ত করা হচ্ছে!");
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-background px-4 py-12 md:py-16">
      <div className="w-full max-w-md">
        <Card className="border border-border bg-card shadow-lg transition-all">
          <CardHeader className="space-y-1.5 text-center mb-10">
            <CardTitle className="font-serif text-3xl font-bold tracking-tight text-primary ">
              নতুন অ্যাকাউন্ট খুলুন
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Name Field */}
              <div className="space-y-1">
                <Label
                  htmlFor="name"
                  className="text-sm font-medium text-primary"
                >
                  আপনার নাম
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="EX: Sabbir Rahman"
                  className="h-10 text-primary border-border focus-visible:border-primary focus-visible:ring-primary/20"
                  {...register("name", {
                    required: "নাম অবশ্যই দিতে হবে",
                    minLength: {
                      value: 3,
                      message: "নাম অন্তত ৩ অক্ষরের হতে হবে",
                    },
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
                <Label
                  htmlFor="email"
                  className="text-sm font-medium text-primary"
                >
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
                <Label
                  htmlFor="password"
                  className="text-sm font-medium text-primary"
                >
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

              {/* Confirm Password Field */}
              <div className="space-y-1">
                <Label
                  htmlFor="confirmPassword"
                  className="text-sm font-medium text-primary"
                >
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
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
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
                className="w-full h-11 bg-primary hover:bg-primary/95 text-primary-foreground font-medium rounded-lg text-sm mt-2 shadow transition-colors"
              >
                অ্যাকাউন্ট তৈরি করুন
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
