import Field from "./Field";

export default function AddressInfo({ driver }: any) {
  return (
    <div className="rounded-2xl border bg-white shadow-sm">
      <div className="border-b bg-gray-100 px-5 py-3">
        <h3 className="text-lg font-semibold text-blue-900">
          Address Information
        </h3>
      </div>

      <div className="grid grid-cols-2">
        <Field label="Zone" value={driver.driver_addresses?.zone} />
        <Field label="Barangay" value={driver.driver_addresses?.barangay} />
        <Field label="Municipal" value={driver.driver_addresses?.municipal} />
        <Field label="Province" value={driver.driver_addresses?.province} />
      </div>
    </div>
  );
}