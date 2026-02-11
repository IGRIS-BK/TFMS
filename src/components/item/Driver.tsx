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
  const [onOpen, setonOpen] = useState(false)
  const queryClient = useQueryClient()

  const { mutateAsync, isPending } = useMutation({
    mutationFn: () => deleteDriver(driver.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["drivers"],
        refetchType: "active"
      })
      setonOpen(false)
      toast.success("Driver deleted")
    },
    onError: () => {
      toast.error("Delete failed")
    }
  })

  return (
    <>
      <tr className="hover:bg-gray-50">

        <td className="border px-2 py-2 whitespace-nowrap">
          {driver.no ?? index + 1}
        </td>

        <td className="border px-2 py-2 whitespace-nowrap">
          {driver.date_applied
            ? new Date(driver.date_applied).toLocaleDateString()
            : "-"}
        </td>

        <td className="border text-center">
          <input type="checkbox" checked={driver.status === "New"} readOnly />
        </td>

        <td className="border text-center">
          <input type="checkbox" checked={driver.status === "Renew"} readOnly />
        </td>

        <td className="border px-2 whitespace-nowrap">
          {driver.last_name ?? "-"}
        </td>

        <td className="border px-2 whitespace-nowrap">
          {driver.first_name ?? "-"}
        </td>

        <td className="border px-2 whitespace-nowrap">
          {driver.middle_initial ?? "-"}
        </td>

        <td className="border px-2 whitespace-nowrap">{driver.zone ?? "-"}</td>
        <td className="border px-2 whitespace-nowrap">{driver.barangay ?? "-"}</td>

        <td className="border px-2 whitespace-nowrap">
          {driver.unit_number === 2 ? driver.make_2 : driver.make ?? "-"}
        </td>

        <td className="border px-2 whitespace-nowrap">
          {driver.unit_number === 2 ? driver.model_2 : driver.model ?? "-"}
        </td>

        <td className="border px-2 whitespace-nowrap">
          {driver.unit_number === 2 ? driver.motor_no_2 : driver.motor_no ?? "-"}
        </td>

        <td className="border px-2 whitespace-nowrap">
          {driver.unit_number === 2 ? driver.chassis_no_2 : driver.chassis_no ?? "-"}
        </td>

        <td className="border px-2 whitespace-nowrap">
          {driver.unit_number === 2 ? driver.plate_no_2 : driver.plate_no ?? "-"}
        </td>

        <td className="border px-2 whitespace-nowrap">
          {driver.sc_no ?? "-"}
        </td>

        {/* ACTION BUTTONS */}
        <td className="border px-2 py-2 text-center space-x-2">

          {/* EDIT */}
          <button
            onClick={() => onEdit(driver)}
            className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Edit
          </button>

          {/* DELETE */}
          <button
            onClick={() => setonOpen(true)}
            className="px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700"
          >
            Delete
          </button>

        </td>
      </tr>

      {/* DELETE MODAL */}
      <Modal
        isopen={onOpen}
        setonOpen={() => {
          if (isPending) return
          setonOpen(false)
        }}
        title="This action cannot be undone. This will permanently delete this driver."
      >
        <div className="space-y-3">
          <p>Delete <strong>{driver.last_name}</strong>?</p>

          <button
            disabled={isPending}
            onClick={() => mutateAsync()}
            className="px-3 py-1 bg-red-600 text-white rounded"
          >
            Confirm Delete
          </button>
        </div>
      </Modal>

    </>
  )
}

export default memo(Driver)
