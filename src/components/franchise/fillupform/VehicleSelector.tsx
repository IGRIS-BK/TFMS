type Props = {
  form: any;
  setForm: React.Dispatch<React.SetStateAction<any>>;
  vehicles: any[];
};

export default function VehicleSelector({
  form,
  setForm,
  vehicles,
}: Props) {
  if (!form.driver_id) return null;

  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <label className="text-sm font-semibold">
        Select Vehicle(s)
      </label>

      {vehicles.map((vehicle) => {
        const checked = form.vehicle_ids.includes(vehicle.id);

        return (
          <label key={vehicle.id} className="flex gap-2">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => {
                let selected = [...form.vehicle_ids];

                if (e.target.checked) {
                  if (selected.length >= 2) return;
                  selected.push(vehicle.id);
                } else {
                  selected = selected.filter(
                    (id) => id !== vehicle.id
                  );
                }

                setForm((prev: any) => ({
                  ...prev,
                  vehicle_ids: selected,
                  unit_count: selected.length || 1,
                  unit_no: `Unit ${selected.length || 1}`,
                }));
              }}
            />
            {vehicle.make} {vehicle.model}
          </label>
        );
      })}
    </div>
  );
}