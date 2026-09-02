import { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";
import { fetchAllAdminOrders } from "@/services/order.service";
import AdminOrdersView from "./AdminOrdersView";

export const metadata: Metadata = {
  title: "অর্ডারসমূহ | চন্দ্রিকা অ্যাডমিন",
  description: "গ্রাহকদের সকল অর্ডার পর্যবেক্ষণ ও শিপিং স্ট্যাটাস পরিচালনা করুন।",
};

export default async function AdminOrdersPage() {
  const session = await getServerSession(authOptions);
  const response = await fetchAllAdminOrders(session?.accessToken);
  const orders = response?.data || [];

  return <AdminOrdersView initialOrders={orders} />;
}
