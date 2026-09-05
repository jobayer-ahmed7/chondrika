import Loader from "@/components/shared/Loader";

export default function AdminLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <Loader size="lg" text="অ্যাডমিন ড্যাশবোর্ড লোড হচ্ছে..." />
    </div>
  );
}
