import { Metadata } from "next";
import { fetchAllProducts } from "@/services/product.service";
import AdminProductsView from "./AdminProductsView";

export const metadata: Metadata = {
  title: "All Products | Chondrika Admin",
  description: "Manage Chondrika saree combos, inventory stock, and pricing.",
};

export default async function AdminAllProductsPage() {
  const products = await fetchAllProducts();

  return <AdminProductsView initialProducts={products} />;
}
