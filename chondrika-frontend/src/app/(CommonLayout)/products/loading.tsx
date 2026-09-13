import Loader from "@/components/shared/Loader";

export default function Loading() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center p-6">
      <Loader size="lg" text="প্রোডাক্ট কালেকশন লোড হচ্ছে..." />
    </div>
  );
}