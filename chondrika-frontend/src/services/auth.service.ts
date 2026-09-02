const BASE_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export interface RegisterPayload {
  name: string;
  email: string;
  password?: string;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface GoogleLoginPayload {
  name: string;
  email: string;
  avatar?: string;
}

export interface AuthApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  accessToken?: string;
}

export async function registerUser(
  payload: RegisterPayload
): Promise<AuthApiResponse> {
  try {
    const res = await fetch(`${BASE_API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Register network error:", error);
    return {
      success: false,
      message: "সার্ভারের সাথে সংযোগ করা যায়নি। অনুগ্রহ করে ইন্টারনেট কানেকশন চেক করুন।",
    };
  }
}

export async function verifyOtp(
  payload: VerifyOtpPayload
): Promise<AuthApiResponse> {
  try {
    const res = await fetch(`${BASE_API_URL}/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Verify OTP network error:", error);
    return {
      success: false,
      message: "ওটিপি ভেরিফিকেশন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।",
    };
  }
}

export async function resendOtp(email: string): Promise<AuthApiResponse> {
  try {
    const res = await fetch(`${BASE_API_URL}/auth/resend-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Resend OTP network error:", error);
    return {
      success: false,
      message: "নতুন ওটিপি পাঠাতে সমস্যা হয়েছে।",
    };
  }
}

export async function googleLoginSync(
  payload: GoogleLoginPayload
): Promise<AuthApiResponse<{ _id: string; role: string; name: string; email: string; avatar?: string }>> {
  try {
    const res = await fetch(`${BASE_API_URL}/auth/google-login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Google login sync error:", error);
    return {
      success: false,
      message: "গুগল সাইন-ইন ব্যাকএন্ডে সিঙ্ক করা সম্ভব হয়নি।",
    };
  }
}
