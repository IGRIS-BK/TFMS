export default function AddressSection({
  form,
  handleChange,
  barangayOptions,
}: any) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <h3 className="mb-3 text-sm font-medium text-gray-700">
        Address Information
      </h3>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <select
          name="zone"
          value={form.zone}
          onChange={handleChange}
          className="input-clean"
        >
          <option value="">Select Zone</option>
          <option value="North">North</option>
          <option value="Central">Central</option>
          <option value="South">South</option>
        </select>

        <select
          name="barangay"
          value={form.barangay}
          onChange={handleChange}
          className="input-clean"
        >
          <option value="">Select Barangay</option>
          {barangayOptions.map((b: string) => (
            <option key={b}>{b}</option>
          ))}
        </select>
      </div>
    </div>
  );
}