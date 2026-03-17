import { memo, useState } from "react";
import Modal from "../ui/Modal";
import { deleteDriver } from "@/lib/statement";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export type Driver = {
  created_at: string;
  id: string;
  first_name: string;
  middle_initial?: string;
  last_name: string;
  license_no?: string;
  occupation?: string;
  driver_addresses?: {
    zone?: string;
    barangay?: string;
    municipal?: string;
    province?: string;
  };
  driver_vehicles?: {
    make?: string;
    model?: string;
    motor_no?: string;
    chassis_no?: string;
    plate_no?: string;
    sc_no?: string;
  }[];
  driver_applications?: {
    [x: string]: string;
    status?: "New" | "Renewal" | "Renew";
    ownership?: "Single Proprietor" | "Single" | "Partnership" | "Cooperative";
    unit_count?: number;
    date_created?: string;
    date_applied?: string;
  }[];
};

type Props = {
  driver: any;
  index: number;
  onView: (driver: any) => void;
};

const Driver = ({ driver, index, onView }: Props) => {
  const [onOpen, setOnOpen] = useState(false);
  const queryClient = useQueryClient();

  const address = driver?.driver_addresses ?? {};
  const application = driver?.driver_applications?.[0] ?? {};
  const vehicles = driver?.driver_vehicles ?? [];

  const { mutateAsync, isPending } = useMutation({
    mutationFn: () => deleteDriver(driver.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["drivers"] });
      setOnOpen(false);
      toast.success("Driver deleted");
    },
    onError: () => toast.error("Delete failed"),
  });

  return (
    <>
      <tr className="hover:bg-gray-50 text-sm">
        {/* No */}
        <td className="border px-2 py-2 whitespace-nowrap">
          {driver?.no ?? index + 1}
        </td>

        {/* Date Applied */}
        <td className="border px-2 py-2 whitespace-nowrap">
          {application?.date_applied
            ? new Date(application.date_applied).toLocaleDateString()
            : "-"}
        </td>

        {/* Status */}
        <td className="border px-2 py-2 text-center">
          {application?.status?.toLowerCase() === "new" ? "✔" : ""}
        </td>
        <td className="border px-2 py-2 text-center">
          {application?.status?.toLowerCase() === "renew" ||
          application?.status?.toLowerCase() === "renewal"
            ? "✔"
            : ""}
        </td>

        {/* Name */}
        <td className="border px-2 py-2 whitespace-nowrap">
          {driver?.last_name || "-"}
        </td>
        <td className="border px-2 py-2 whitespace-nowrap">
          {driver?.first_name || "-"}
        </td>
        <td className="border px-2 py-2 text-center">
          {driver?.middle_initial ?? ""}
        </td>

        {/* Address */}
        <td className="border px-2 py-2 whitespace-nowrap">
          {address?.zone || "-"}
        </td>
        <td className="border px-2 py-2 whitespace-nowrap">
          {address?.barangay || "-"}
        </td>
        <td className="border px-2 py-2 whitespace-nowrap">
          {address?.municipal || "-"}
        </td>
        <td className="border px-2 py-2 whitespace-nowrap">
          {address?.province || "-"}
        </td>

        {/* Motor */}
        <td className="border px-2 py-2 whitespace-nowrap">
          {vehicles.length > 0
            ? vehicles.map((v: any, i: number) => (
                <div key={i}>
                  Unit {i + 1}: {v.make || "-"}
                </div>
              ))
            : "-"}
        </td>

        <td className="border px-2 py-2 whitespace-nowrap">
          {vehicles.length > 0
            ? vehicles.map((v: any, i: number) => (
                <div key={i}>{v.model || "-"}</div>
              ))
            : "-"}
        </td>

        <td className="border px-2 py-2 whitespace-nowrap">
          {vehicles.length > 0
            ? vehicles.map((v: any, i: number) => (
                <div key={i}>{v.motor_no || "-"}</div>
              ))
            : "-"}
        </td>

        <td className="border px-2 py-2 whitespace-nowrap">
          {vehicles.length > 0
            ? vehicles.map((v: any, i: number) => (
                <div key={i}>{v.chassis_no || "-"}</div>
              ))
            : "-"}
        </td>

        <td className="border px-2 py-2 whitespace-nowrap">
          {vehicles.length > 0
            ? vehicles.map((v: any, i: number) => (
                <div key={i}>{v.plate_no || "-"}</div>
              ))
            : "-"}
        </td>

        {/* SC No. */}
        <td className="border px-2 py-2 whitespace-nowrap">
          {vehicles.length > 0
            ? vehicles.map((v: any, i: number) => (
                <div key={i}>{v.sc_no || "-"}</div>
              ))
            : "-"}
        </td>

        {/* Unit */}
        <td className="border px-2 py-2 text-center">
          {application?.unit_count === 1 ? "✔" : ""}
        </td>
        <td className="border px-2 py-2 text-center">
          {application?.unit_count === 2 ? "✔" : ""}
        </td>

        {/* Occupation */}
        <td className="border px-2 py-2 text-center">
          {driver?.occupation?.toLowerCase().includes("operator") ? "✔" : ""}
        </td>

        <td className="border px-2 py-2 text-center">
          {driver?.occupation?.toLowerCase().includes("driver") ? "✔" : ""}
        </td>

        {/* Ownership */}
        <td className="border px-2 py-2 text-center">
          {application?.ownership?.toLowerCase() === "single" ||
          application?.ownership?.toLowerCase() === "single proprietor"
            ? "✔"
            : ""}
        </td>
        <td className="border px-2 py-2 text-center">
          {application?.ownership?.toLowerCase() === "partnership" ? "✔" : ""}
        </td>
        <td className="border px-2 py-2 text-center">
          {application?.ownership?.toLowerCase() === "cooperative" ? "✔" : ""}
        </td>

        {/* Actions */}
        <td className="border px-2 py-2 text-center space-x-2">
          <button
            onClick={() => onView(driver)}
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition"
          >
            View
          </button>

          <button
            onClick={() => setOnOpen(true)}
            className="px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700"
          >
            Delete
          </button>
        </td>
      </tr>

      <Modal
        isopen={onOpen}
        setonOpen={() => !isPending && setOnOpen(false)}
        title="This action cannot be undone."
      >
        <div className="flex justify-end gap-3 pt-6">
          <button
            onClick={() => setOnOpen(false)}
            className="px-4 py-2 text-sm border rounded hover:bg-gray-100"
            disabled={isPending}
          >
            Cancel
          </button>

          <button
            onClick={() => mutateAsync()}
            className="px-4 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700"
            disabled={isPending}
          >
            {isPending ? "Deleting..." : "Delete"}
          </button>
        </div>
      </Modal>
    </>
  );
};

export default memo(Driver);