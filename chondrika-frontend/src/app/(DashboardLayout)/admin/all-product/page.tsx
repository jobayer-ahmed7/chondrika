import { Metadata } from "next";
import { fetchAllProducts } from "@/services/product.service";
import AdminProductsView from "./AdminProductsView";

export const metadata: Metadata = {
  title: "সকল প্রোডাক্ট | চন্দ্রিকা অ্যাডমিন",
  description: "চন্দ্রিকার সকল শাড়ি কম্বো তালিকা, মজুত ও মূল্য পরিচালনা করুন।",
};

export default async function AdminAllProductsPage() {
  const products = await fetchAllProducts();

  return <AdminProductsView initialProducts={products} />;
}
