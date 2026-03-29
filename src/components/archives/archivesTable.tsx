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
  [key: string]: any;
};

type Props = {
  archives: ArchiveItem[];
  onDelete: (id: string) => void;
  onRestore: (item: ArchiveItem) => void;
  loadingId?: string | null; // ✅ NEW
};

export default function ArchivesTable({
  archives,
  onDelete,
  onRestore,
  loadingId, // ✅ NEW
}: Props) {
  return (
    <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-3 text-left">Franchise No</th>
            <th className="p-3 text-left">Driver</th>
            <th className="p-3 text-left">Unit</th>
            <th className="p-3 text-left">Date Cancelled</th>
            <th className="p-3 text-center">Actions</th>
          </tr>
        </thead>

        <tbody>
          {archives.map((a) => {
            const isLoading = loadingId === a.id;

            return (
              <tr key={a.id} className="border-t hover:bg-gray-50 transition">
                <td className="p-3">{a.franchise_no}</td>
                <td className="p-3">{a.driver_name}</td>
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
                <td className="p-3">
                  {new Date(a.cancelled_at).toLocaleDateString()}
                </td>

                <td className="p-3 text-center">
                  <div className="flex justify-center gap-2">
                    <Button
                      size="sm"
                      disabled={isLoading}
                      onClick={() => onRestore(a)}
                      className="bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 hover:border-blue-300 transition rounded-md px-3"
                    >
                      {isLoading ? "Restoring..." : "Restore"}
                    </Button>

                    <Button
                      size="sm"
                      disabled={isLoading}
                      onClick={() => generateCancelationExcel(a)}
                      className="bg-green-50 text-green-700 border border-green-200 
             hover:bg-green-100 hover:border-green-300 
             transition rounded-md px-3"
                    >
                      Print
                    </Button>

                    {/* ❌ DELETE */}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={isLoading}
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
                            className="border border-gray-300 text-gray-700 bg-white hover:bg-gray-100
             rounded-md px-4 py-2 text-sm font-medium transition"
                          >
                            Cancel
                          </AlertDialogCancel>

                          <AlertDialogAction
                            onClick={() => onDelete(a.id)}
                            className="bg-red-600 hover:bg-red-700"
                            disabled={isLoading}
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

          {archives.length === 0 && (
            <tr>
              <td colSpan={5} className="text-center p-6 text-gray-400">
                No archived records
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
