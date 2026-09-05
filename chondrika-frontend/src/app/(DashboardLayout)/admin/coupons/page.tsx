import { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";
import { fetchAllCoupons } from "@/services/coupon.service";
import AdminCouponsView from "./AdminCouponsView";

export const metadata: Metadata = {
  title: "Coupon Management | Chondrika Admin",
  description: "Create and manage promotional discount coupons for Chondrika.",
};

export default async function AdminCouponsPage() {
  const session = await getServerSession(authOptions);
  const response = await fetchAllCoupons(session?.accessToken);
  const coupons = response?.data || [];

  return <AdminCouponsView initialCoupons={coupons} />;
}
