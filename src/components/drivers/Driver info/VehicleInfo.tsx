import Field from "./Field";

export default function VehicleInfo({ driver }: any) {
  return (
    <div className="rounded-2xl border bg-white shadow-sm">
      <div className="border-b bg-gray-100 px-5 py-3">
        <h3 className="text-lg font-semibold text-blue-900">
          Vehicle Information
        </h3>
      </div>

      <div className="p-4">
        {driver.driver_vehicles?.length > 0 ? (
          <div className="space-y-4">
            {driver.driver_vehicles.map((v: any, i: number) => (
              <div key={i} className="border rounded-xl bg-gray-50">
                <div className="bg-blue-50 px-4 py-2 border-b">
                  Unit {i + 1}
                </div>

                <div className="grid grid-cols-2 p-3 gap-3">
                  <Field label="Make" value={v.make} />
                  <Field label="Model" value={v.model} />
                  <Field label="Motor No." value={v.motor_no} />
                  <Field label="Chassis No." value={v.chassis_no} />
                  <div className="col-span-2">
                    <Field label="Plate No." value={v.plate_no} />
                  </div>
                  <Field label="SC No." value={v.sc_no} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-400 py-6">
            No vehicle information available.
          </div>
        )}
      </div>
    </div>
  );
}