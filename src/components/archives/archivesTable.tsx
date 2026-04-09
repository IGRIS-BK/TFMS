import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

import { generateCancelationExcel } from "@/components/CancelationExcel/generateCancelationExcel";

type ArchiveItem = {
  id: string;
  franchise_no: string;
  driver_name: string;
  cancellation_reason: string;
  cancelled_at: string;
  plate_no?: string;
  motor_no?: string;
  [key: string]: any;
};

type Props = {
  archives: ArchiveItem[];
  onDelete: (id: string) => void;
  onRestore: (item: ArchiveItem) => void;
  loadingId?: string | null;
};

export default function ArchivesTable({
  archives,
  onDelete,
  onRestore,
  loadingId,
}: Props) {
  return (
    <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-100 text-gray-700">
          <tr>
            <th className="p-3 text-left">Franchise No</th>
            <th className="p-3 text-left">Driver</th>
            <th className="p-3 text-left">Unit</th>
            <th className="p-3 text-left">Date Cancelled</th>
            <th className="p-3 text-center">Actions</th>
          </tr>
        </thead>

        <tbody>
          {archives.length === 0 && (
            <tr>
              <td colSpan={5} className="text-center p-6 text-gray-400">
                No archived records
              </td>
            </tr>
          )}

          {archives.map((a) => {
            const isLoading = loadingId === a.id;

            const formattedDate = a.cancelled_at
              ? new Date(a.cancelled_at).toLocaleDateString()
              : "-";

            return (
              <tr
                key={a.id}
                className="border-t hover:bg-gray-50 transition"
              >
                {/* FRANCHISE */}
                <td className="p-3 font-medium text-gray-800">
                  {a.franchise_no || "-"}
                </td>

                {/* DRIVER */}
                <td className="p-3">{a.driver_name || "-"}</td>

                {/* UNIT */}
                <td className="p-3">
                  <div className="flex flex-col text-xs">
                    <span className="font-medium">
                      Plate: {a.plate_no || "-"}
                    </span>
                    <span className="text-gray-500">
                      Motor: {a.motor_no || "-"}
                    </span>
                  </div>
                </td>

                {/* DATE */}
                <td className="p-3">{formattedDate}</td>

                {/* ACTIONS */}
                <td className="p-3 text-center">
                  <div className="flex justify-center gap-2 flex-wrap">

                    {/* RESTORE */}
                    <Button
                      size="sm"
                      disabled={isLoading}
                      onClick={() => onRestore(a)}
                      className="min-w-[90px] bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 hover:border-blue-300 transition rounded-md"
                    >
                      {isLoading ? "Restoring..." : "Restore"}
                    </Button>

                    {/* PRINT */}
                    <Button
                      size="sm"
                      disabled={isLoading}
                      onClick={() => generateCancelationExcel(a)}
                      className="min-w-[80px] bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 hover:border-green-300 transition rounded-md"
                    >
                      Print
                    </Button>

                    {/* DELETE */}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={isLoading}
                          className="min-w-[80px]"
                        >
                          {isLoading ? "Deleting..." : "Delete"}
                        </Button>
                      </AlertDialogTrigger>

                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Delete Permanently
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete this archive. This
                            action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>

                        <AlertDialogFooter>
                          <AlertDialogCancel
                            disabled={isLoading}
                            className="border border-gray-300 text-gray-700 bg-white hover:bg-gray-100 rounded-md px-4 py-2 text-sm font-medium transition"
                          >
                            Cancel
                          </AlertDialogCancel>

                          <AlertDialogAction
                            onClick={() => onDelete(a.id)}
                            disabled={isLoading}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            {isLoading ? "Deleting..." : "Delete"}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>

                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}