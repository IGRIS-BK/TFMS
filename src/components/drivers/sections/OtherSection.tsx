export default function OtherSection({ form, handleChange }: any) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <h3 className="mb-3 text-sm font-medium text-gray-700">
        Other Details
      </h3>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <select
          name="occupation"
          value={form.occupation}
          onChange={handleChange}
          className="input-clean"
        >
          <option>Tric. Driver</option>
          <option>Tric. Operator</option>
        </select>

        <select
          name="ownership"
          value={form.ownership}
          onChange={handleChange}
          className="input-clean"
        >
          <option value="Single">Single</option>
          <option value="Partnership">Partnership</option>
          <option value="Cooperative">Cooperative</option>
        </select>
      </div>
    </div>
  );
}