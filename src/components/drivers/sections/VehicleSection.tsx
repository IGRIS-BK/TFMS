export default function VehicleSection({ units, updateUnit }: any) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <h3 className="mb-3 text-sm font-medium text-gray-700">
        Vehicle Information
      </h3>

      <div className="space-y-4">
        {units.map((unit: any, index: number) => (
          <div key={index} className="border rounded-lg bg-gray-50">
            <div className="border-b px-4 py-2 text-sm font-medium">
              Unit {index + 1}
            </div>

            <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-3">
              <input
                value={unit.make}
                onChange={(e) =>
                  updateUnit(index, "make", e.target.value)
                }
                placeholder="Make"
                className="input-clean"
              />

              <input
                value={unit.model}
                onChange={(e) =>
                  updateUnit(index, "model", e.target.value)
                }
                placeholder="Model"
                className="input-clean"
              />

              <input
                value={unit.plate_no}
                onChange={(e) =>
                  updateUnit(index, "plate_no", e.target.value)
                }
                placeholder="Plate No."
                className="input-clean"
              />

              <input
                value={unit.motor_no}
                onChange={(e) =>
                  updateUnit(index, "motor_no", e.target.value)
                }
                placeholder="Motor No."
                className="input-clean"
              />

              <input
                value={unit.chassis_no}
                onChange={(e) =>
                  updateUnit(index, "chassis_no", e.target.value)
                }
                placeholder="Chassis No."
                className="input-clean"
              />

              <input
                value={unit.sc_no}
                onChange={(e) =>
                  updateUnit(index, "sc_no", e.target.value)
                }
                placeholder="SC No."
                className="input-clean"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}