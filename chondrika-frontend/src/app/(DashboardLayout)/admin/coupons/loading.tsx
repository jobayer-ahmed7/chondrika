import Loader from "@/components/shared/Loader";

export default function AdminCouponsLoading() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <Loader text="Loading coupons..." />
    </div>
  );
}
