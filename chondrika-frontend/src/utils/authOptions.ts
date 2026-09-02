import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";

const BASE_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export const authOptions: NextAuthOptions = {
  providers: [
    // 1. Google OAuth Provider
    GoogleProvider({
      clientId: (process.env.GOOGLE_CLIENT_ID as string) || "google-client-id-placeholder",
      clientSecret: (process.env.GOOGLE_CLIENT_SECRET as string) || "google-client-secret-placeholder",
    }),

    // 2. Email & Password Credentials Provider
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("ইমেইল ও পাসওয়ার্ড প্রদান করুন");
        }

        try {
          const res = await fetch(`${BASE_API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });

          const data = await res.json();

          if (!res.ok || !data.success) {
            throw new Error(data.message || "ইমেইল বা পাসওয়ার্ড সঠিক নয়");
          }

          const user = data.data;
          return {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            image: user.avatar,
            accessToken: data.accessToken,
          };
        } catch (error: unknown) {
          const err = error as { message?: string };
          throw new Error(err.message || "লগইন করতে সমস্যা হয়েছে");
        }
      },
    }),
  ],

  callbacks: {
    // Sync Google user with backend MongoDB database on first-time login
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        try {
          const res = await fetch(`${BASE_API_URL}/auth/google-login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: user.name || "",
              email: user.email,
              avatar: user.image || "",
            }),
          });

          const data = await res.json();
          if (data.success && data.data) {
            user.id = data.data._id;
            user.role = data.data.role;
            user.accessToken = data.accessToken;
          }
        } catch (error) {
          console.error("Error syncing Google user to backend database:", error);
          // Allow sign in to proceed even if backend sync temporarily errors
        }
      }
      return true;
    },

    // Embed user role, backend ID, and access token into JWT
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.accessToken = user.accessToken;
      }
      return token;
    },

    // Expose backend ID and role in session object
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.accessToken = token.accessToken;
      }
      return session;
    },
  },

  pages: {
    signIn: "/login",
  },

  session: {
    strategy: "jwt",
  },

  secret: process.env.NEXTAUTH_SECRET || "chondrika_nextauth_default_secret_key_2026",
};
