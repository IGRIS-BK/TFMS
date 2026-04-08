export default function LoginLeftPanel() {
  return (
    <div className="flex w-1/2 flex-col items-center justify-center bg-gray-100 px-16 py-10 text-center">
      <div className="flex max-w-md flex-col items-center space-y-4">
        <img
          src="/Gasan-Logo.png"
          alt="LGU Gasan Logo"
          className="h-44 w-44 object-contain drop-shadow-xl"
        />

        <p className="text-sm tracking-[0.25em] text-gray-500">
          MUNICIPALITY OF GASAN
        </p>

        <div className="text-6xl font-bold text-red-600">TFMS</div>

        <h2 className="text-2xl font-semibold text-red-700">
          TRICYCLE FRANCHISE SYSTEM
        </h2>

        <p className="text-sm text-gray-600">
          Franchise Management System
        </p>
      </div>
    </div>
  );
}