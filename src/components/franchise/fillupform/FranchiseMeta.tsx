type Props = {
  form: any;
  handleChange: any;
  todas: any[];
  inputClass: string;
};

export default function FranchiseMeta({
  form,
  handleChange,
  todas,
  inputClass,
}: Props) {
  return (
    <>
      {/* TODA */}
      <div className="rounded-xl border bg-white p-4 shadow-sm">
        <label className="text-sm font-semibold">TODA</label>
        <select
          name="toda_id"
          value={form.toda_id}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="">Select TODA</option>
          {todas.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {/* STATUS */}
      <div className="rounded-xl border bg-white p-4 shadow-sm">
        <label className="text-sm font-semibold">Status</label>
        <select
          name="status"
          value={form.status}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="New">New</option>
          <option value="Renew">Renew</option>
        </select>
      </div>
    </>
  );
}