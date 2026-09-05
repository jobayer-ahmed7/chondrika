import Loader from "@/components/shared/Loader";

export default function AdminAddProductLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <Loader size="lg" text="Loading product form..." />
    </div>
  );
}
