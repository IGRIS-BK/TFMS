import Modal from "@/components/ui/Modal";
import { generateDriverExcel } from "../item/generateDriverExcel";

import OperatorInfo from "./Driver info/OperatorInfo";
import AddressInfo from "./Driver info/AddressInfo";
import ApplicationInfo from "./Driver info/ApplicationInfo";
import VehicleInfo from "./Driver info/VehicleInfo";

export default function ViewDriverModal({
  viewDriver,
  setViewDriver,
  setEditingDriver,
  setOpen,
}: any) {
  return (
    <Modal isopen={!!viewDriver} setonOpen={() => setViewDriver(null)}>
      {viewDriver && (
        <div className="max-h-[85vh] overflow-y-auto rounded-2xl bg-gray-50">
          
          {/* HEADER */}
          <div className="sticky top-0 z-10 bg-gradient-to-r from-blue-900 to-blue-700 px-6 py-4 shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">
                  Operator Details
                </h2>
                <p className="text-sm text-blue-100">
                  Complete Operator, application, and vehicle record
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => generateDriverExcel(viewDriver)}
                  className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-blue-900 shadow hover:bg-gray-100 transition"
                >
                  Print PDF
                </button>

                <button
                  onClick={() => {
                    setEditingDriver(viewDriver);
                    setViewDriver(null);
                    setOpen(true);
                  }}
                  className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white shadow hover:bg-blue-600 transition"
                >
                  Edit
                </button>
              </div>
            </div>
          </div>

          {/* BODY */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 px-6 py-6 text-sm">

            {/* LEFT */}
            <div className="space-y-6">
              <OperatorInfo driver={viewDriver} />
              <ApplicationInfo driver={viewDriver} />
            </div>

            {/* RIGHT */}
            <div className="space-y-6">
              <AddressInfo driver={viewDriver} />
              <VehicleInfo driver={viewDriver} />
            </div>

          </div>
        </div>
      )}
    </Modal>
  );
}