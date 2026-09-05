import Loader from "@/components/shared/Loader";

export default function AdminAllProductsLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <Loader size="lg" text="প্রোডাক্ট ডাটাবেস লোড হচ্ছে..." />
    </div>
  );
}
