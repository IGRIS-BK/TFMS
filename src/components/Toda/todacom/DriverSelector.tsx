export default function DriverSelector({ drivers, selectedDrivers, toggleDriver }: any) {
  return (
    <div className="border p-2 rounded-lg bg-gray-50 max-h-32 overflow-y-auto">
      {drivers.map((d: any) => (
        <label key={d.id} className="flex justify-between text-xs">
          <input
            type="checkbox"
            checked={selectedDrivers.includes(d.id)}
            onChange={() => toggleDriver(d.id)}
          />
          {d.first_name} {d.last_name}
        </label>
      ))}
    </div>
  );
}