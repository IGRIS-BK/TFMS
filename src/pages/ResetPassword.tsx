import useResetPassword from "@/hooks/useResetPassword";
import ResetForm from "@/components/auth/ResetForm";

export default function ResetPassword() {
  const reset = useResetPassword();

  if (!reset.ready) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p>Waiting for recovery session...</p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-200 px-4">
      <div className="flex h-[550px] w-full max-w-5xl overflow-hidden rounded-xl shadow-2xl">
        {/* LEFT */}
        <div className="flex w-1/2 flex-col items-center justify-center bg-gray-100 px-10 text-center">
          <img
            src="/Gasan-Logo.png"
            alt="LGU Gasan Logo"
            className="h-32 w-32 object-contain mb-4"
          />

          <p className="text-sm tracking-[0.25em] text-gray-500">
            MUNICIPALITY OF GASAN
          </p>

          <h1 className="text-5xl font-bold text-red-600 mt-2">TFMS</h1>

          <h2 className="text-lg font-semibold text-red-700 mt-1">
            TRICYCLE FRANCHISE SYSTEM
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            Franchise Management System
          </p>
        </div>

        {/* RIGHT */}
        <div className="flex w-1/2 items-center justify-center bg-gradient-to-br from-red-600 to-red-800">
          <ResetForm {...reset} />
        </div>
      </div>
    </div>
  );
}
