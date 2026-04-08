import Field from "./Field";

export default function ApplicationInfo({ driver }: any) {
  const app = driver.driver_applications?.[0];

  return (
    <div className="rounded-2xl border bg-white shadow-sm">
      <div className="border-b bg-gray-100 px-5 py-3">
        <h3 className="text-lg font-semibold text-blue-900">
          Application Information
        </h3>
      </div>

      <div className="grid grid-cols-2">
        <Field label="Status">
          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs">
            {app?.status || "-"}
          </span>
        </Field>

        <Field label="Ownership" value={app?.ownership} />
        <Field label="Units" value={app?.unit_count} />
        <Field
          label="Date Applied"
          value={
            app?.date_applied
              ? new Date(app.date_applied).toLocaleDateString()
              : "-"
          }
        />
      </div>
    </div>
  );
}