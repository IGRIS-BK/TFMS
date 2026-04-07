export default function NameSection({ form, handleChange }: any) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <h3 className="mb-3 text-sm font-medium text-gray-700">
        Operator Name
      </h3>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <input
          name="last_name"
          value={form.last_name}
          onChange={handleChange}
          placeholder="Last Name"
          className="input-clean"
        />
        <input
          name="first_name"
          value={form.first_name}
          onChange={handleChange}
          placeholder="First Name"
          className="input-clean"
        />
        <input
          name="middle_initial"
          value={form.middle_initial}
          onChange={handleChange}
          placeholder="M.I."
          className="input-clean"
        />
      </div>
    </div>
  );
}