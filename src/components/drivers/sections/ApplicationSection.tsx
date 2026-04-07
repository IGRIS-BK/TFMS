export default function ApplicationSection({ form, handleChange }: any) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <h3 className="mb-3 text-sm font-medium text-gray-700">
        Application Details
      </h3>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <select
          name="status"
          value={form.status}
          onChange={handleChange}
          className="input-clean"
        >
          <option>New</option>
          <option>Renew</option>
        </select>

        <select
          name="unit_count"
          value={form.unit_count}
          onChange={handleChange}
          className="input-clean"
        >
          <option value={1}>1 Unit</option>
          <option value={2}>2 Units</option>
        </select>
      </div>
    </div>
  );
}