type Driver = {
  id: string;
  first_name: string;
  last_name: string;
  franchise_no: string;
  isAssigned?: boolean;
};

type Props = {
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  filteredDrivers: Driver[];
  selectedDrivers: string[];
  toggleDriver: (id: string) => void;
};

export default function TodaDriverList({
  search,
  setSearch,
  filteredDrivers,
  selectedDrivers,
  toggleDriver,
}: Props) {
  return (
    <div className="space-y-2">
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search driver or franchise..."
        className="w-full border rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-red-500"
      />

      <div className="border p-2 rounded-lg bg-gray-50 max-h-32 overflow-y-auto">
        {filteredDrivers.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-2">
            No available drivers found
          </p>
        ) : (
          filteredDrivers.map((d) => (
            <label
              key={d.id}
              className="flex justify-between items-center text-xs p-1 rounded hover:bg-white"
            >
              <div className="flex gap-2 items-center">
                <input
                  type="checkbox"
                  checked={selectedDrivers.includes(d.id)}
                  onChange={() => toggleDriver(d.id)}
                  disabled={d.isAssigned}
                />
                <span className={d.isAssigned ? "text-red-500 font-semibold" : ""}>
                  {d.first_name} {d.last_name}
                </span>
              </div>

              <span className="text-gray-500">
                {d.franchise_no}
              </span>
            </label>
          ))
        )}
      </div>
    </div>
  );
}