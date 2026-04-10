import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

type Props = {
  drivers: any[];
  form: any;
  setForm: React.Dispatch<React.SetStateAction<any>>;
  driverOpen: boolean;
  setDriverOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleLoadVehicles: (id: string) => void;
};

export default function DriverSelector({
  drivers,
  form,
  setForm,
  driverOpen,
  setDriverOpen,
  handleLoadVehicles,
}: Props) {
  const selectedDriver = drivers.find(
    (d) => d.id === form.driver_id
  );

  const selectedDriverName = selectedDriver
    ? `${selectedDriver.first_name ?? ""} ${selectedDriver.last_name ?? ""}`.trim()
    : "";

  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <label
        htmlFor="driver-selector"
        className="text-sm font-semibold"
      >
        Assign Driver
      </label>

      <Button
        id="driver-selector"
        name="driver-selector"
        type="button"
        variant="outline"
        onClick={() => setDriverOpen((prev) => !prev)}
        className="w-full justify-between mt-2 border-2 border-gray-300 hover:border-red-500 bg-white"
      >
        {selectedDriverName || "Select driver..."}
        <ChevronsUpDown className="h-4 w-4 opacity-50" />
      </Button>

      {driverOpen && (
        <div className="border-2 border-gray-200 rounded-lg bg-white mt-2 overflow-hidden">
          <Command>
            <CommandInput
              id="driver-search"
              name="driver-search"
              placeholder="Search driver..."
            />
            <CommandList>
              <CommandEmpty>No driver found.</CommandEmpty>
              <CommandGroup>
                {drivers.map((driver) => {
                  const fullName =
                    `${driver.first_name ?? ""} ${driver.last_name ?? ""}`.trim();

                  return (
                    <CommandItem
                      key={driver.id}
                      value={fullName}
                      onSelect={() => {
                        const isSame = form.driver_id === driver.id;

                        setForm((prev: any) => ({
                          ...prev,
                          driver_id: driver.id,
                          vehicle_ids: isSame ? prev.vehicle_ids : [],
                          unit_count: isSame ? prev.unit_count : 1,
                          unit_no: isSame ? prev.unit_no : "Unit 1",
                        }));

                        setDriverOpen(false);
                        handleLoadVehicles(driver.id);
                      }}
                    >
                      <Check
                        className={
                          form.driver_id === driver.id
                            ? "opacity-100"
                            : "opacity-0"
                        }
                      />
                      {fullName}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </div>
      )}
    </div>
  );
}