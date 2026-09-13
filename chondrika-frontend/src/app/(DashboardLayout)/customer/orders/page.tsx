import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";
import { fetchMyOrders } from "@/services/order.service";
import CustomerOrdersView from "./CustomerOrdersView";

export const metadata: Metadata = {
  title: "আমার অর্ডারসমূহ | চন্দ্রিকা", 
  description: "আপনার পূর্ববর্তী সকল অর্ডার ও লাইভ শিপিং ট্র্যাকিং স্ট্যাটাস",
};

export default async function CustomerOrdersPage() {
  const session = await getServerSession(authOptions);

  // Guard against unauthenticated access
  if (!session?.user) {
    redirect("/login?callbackUrl=/customer/orders");
  }

  // Guard against non-customer roles
  if (session.user.role && session.user.role !== "customer") {
    redirect("/admin");
  }

  const response = await fetchMyOrders(session.accessToken);
  const orders = response.data || [];

  return (
    <CustomerOrdersView
      initialOrders={orders}
      customerName={session.user.name || undefined}
    />
  );
}
