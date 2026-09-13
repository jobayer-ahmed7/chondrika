import Loader from "@/components/shared/Loader";

export default function CustomerOrdersLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <Loader size="lg" text="আপনার অর্ডার হিস্ট্রি লোড হচ্ছে..." />
    </div>
  );
}
