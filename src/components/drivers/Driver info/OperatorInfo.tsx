import Field from "./Field";

export default function OperatorInfo({ driver }: any) {
  return (
    <div className="rounded-2xl border bg-white shadow-sm">
      <div className="border-b bg-gray-100 px-5 py-3">
        <h3 className="text-lg font-semibold text-blue-900">
          Operators Information
        </h3>
      </div>

      <div className="grid grid-cols-2">
        <Field label="Last Name" value={driver.last_name} />
        <Field label="First Name" value={driver.first_name} />
        <Field label="Middle Initial" value={driver.middle_initial} />
        <Field label="Occupation" value={driver.occupation} />
      </div>
    </div>
  );
}