import { memo, useState } from "react"
import Modal from "../ui/Modal"
import { deleteDriver } from "@/lib/statement"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

type Props = {
  driver: any
  index: number
  onEdit: (driver: any) => void
}

const Driver = ({ driver, index, onEdit }: Props) => {
  const [onOpen, setOnOpen] = useState(false)
  const queryClient = useQueryClient()

  // Supabase joined rows return arrays — safely extract first row
  const address = driver?.driver_addresses?.[0] ?? null
  const application = driver?.driver_applications?.[0] ?? null
  const vehicle = driver?.driver_vehicles?.[0] ?? null

  const { mutateAsync, isPending } = useMutation({
    mutationFn: () => deleteDriver(driver.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["drivers"] })
      setOnOpen(false)
      toast.success("Driver deleted")
    },
    onError: () => toast.error("Delete failed")
  })

  return (
    <>
      <tr className="hover:bg-gray-50">

        {/* NO */}
        <td className="border px-2 py-2 whitespace-nowrap">
          {driver?.no ?? index + 1}
        </td>

        {/* DATE APPLIED */}
        <td className="border px-2 py-2 whitespace-nowrap">
          {application?.date_applied
            ? new Date(application.date_applied).toLocaleDateString()
            : "-"}
        </td>

        {/* STATUS */}
        <td className="border text-center">
          <input type="checkbox" checked={application?.status === "New"} readOnly />
        </td>

        <td className="border text-center">
          <input type="checkbox" checked={application?.status === "Renew"} readOnly />
        </td>

        {/* NAME */}
        <td className="border px-2 whitespace-nowrap">{driver?.last_name || "-"}</td>
        <td className="border px-2 whitespace-nowrap">{driver?.first_name || "-"}</td>
        <td className="border px-2 whitespace-nowrap">{driver?.middle_initial || "-"}</td>

        {/* ADDRESS */}
        <td className="border px-2 whitespace-nowrap">{address?.zone || "-"}</td>
        <td className="border px-2 whitespace-nowrap">{address?.barangay || "-"}</td>
        <td className="border px-2 whitespace-nowrap">{address?.municipal || "-"}</td>
        <td className="border px-2 whitespace-nowrap">{address?.province || "-"}</td>

        {/* VEHICLE */}
        <td className="border px-2 whitespace-nowrap">{vehicle?.make || "-"}</td>
        <td className="border px-2 whitespace-nowrap">{vehicle?.model || "-"}</td>
        <td className="border px-2 whitespace-nowrap">{vehicle?.motor_no || "-"}</td>
        <td className="border px-2 whitespace-nowrap">{vehicle?.chassis_no || "-"}</td>
        <td className="border px-2 whitespace-nowrap">{vehicle?.plate_no || "-"}</td>

        {/* SC NO */}
        <td className="border px-2 whitespace-nowrap">
          {application?.sc_no || "-"}
        </td>

        
        {/* UNIT COUNT */}
<td className="border text-center">
  <input type="checkbox" checked={Number(application?.unit_count) >= 1} readOnly />
</td>

<td className="border text-center">
  <input type="checkbox" checked={Number(application?.unit_count) >= 2} readOnly />
</td>

        {/* OCCUPATION */}
        <td className="border text-center">
          <input type="checkbox" checked={driver?.occupation === "Tric. Operator"} readOnly />
        </td>

        <td className="border text-center">
          <input type="checkbox" checked={driver?.occupation === "Tric. Driver"} readOnly />
        </td>

        {/* OWNERSHIP */}
        <td className="border text-center">
          <input type="checkbox" checked={application?.ownership === "Single"} readOnly />
        </td>

        <td className="border text-center">
          <input type="checkbox" checked={application?.ownership === "Partnership"} readOnly />
        </td>

        <td className="border text-center">
          <input type="checkbox" checked={application?.ownership === "Cooperative"} readOnly />
        </td>

        {/* ACTIONS */}
        <td className="border px-2 py-2 text-center space-x-2">
          <button
            onClick={() => onEdit(driver)}
            className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Edit
          </button>

          <button
            onClick={() => setOnOpen(true)}
            className="px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700"
          >
            Delete
          </button>
        </td>

      </tr>

      {/* DELETE MODAL */}
      <Modal
        isopen={onOpen}
        setonOpen={() => !isPending && setOnOpen(false)}
        title="This action cannot be undone. This will permanently delete this driver."
      >
        <div className="space-y-3">
          <p>Delete <strong>{driver?.last_name || "this driver"}</strong>?</p>

          <button
            disabled={isPending}
            onClick={() => mutateAsync()}
            className="px-3 py-1 bg-red-600 text-white rounded"
          >
            {isPending ? "Deleting..." : "Confirm Delete"}
          </button>
        </div>
      </Modal>
    </>
  )
}

export default memo(Driver)
