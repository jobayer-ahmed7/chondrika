import { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";
import { fetchAllAdminOrders } from "@/services/order.service";
import AdminOrdersView from "./AdminOrdersView";

export const metadata: Metadata = {
  title: "Orders | Chondrika Admin",
  description: "Monitor customer orders and manage fulfillment and shipping statuses.",
};

export default async function AdminOrdersPage() {
  const session = await getServerSession(authOptions);
  const response = await fetchAllAdminOrders(session?.accessToken);
  const orders = response?.data || [];

  return <AdminOrdersView initialOrders={orders} />;
}
