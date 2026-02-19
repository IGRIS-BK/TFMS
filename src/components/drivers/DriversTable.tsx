import { useState } from "react";
import Driver from "../item/Driver";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

type Props = {
  drivers: any[];
  onView: (driver: any) => void;
};

export default function DriversTable({ drivers, onView }: Props) {
  const [page, setPage] = useState(1);
  const [pageSize] = useState(5);

  const totalPages = Math.ceil(drivers.length / pageSize);

  const paginatedDrivers = drivers.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const expandedDrivers = paginatedDrivers.map((driver) => {
    const unitCount =
      Number(driver?.driver_applications?.[0]?.unit_count) || 1;

    return {
      ...driver,
      unit_count: unitCount,
      unique_row_id: driver.id,
    };
  });

  return (
    <div className="overflow-x-auto border rounded-lg shadow bg-white">
      <table className="min-w-max w-full text-sm border-collapse table-auto">
        <thead className="bg-gray-100 text-gray-800 sticky top-0">
          <tr>
            <th rowSpan={2} className="border px-3 py-3">No.</th>
            <th rowSpan={2} className="border px-3 py-3">Date Applied</th>

            <th colSpan={2} className="border px-3 py-2 text-center">Status</th>
            <th colSpan={3} className="border px-3 py-3 text-center">Name</th>
            <th colSpan={4} className="border px-3 py-3 text-center">Address</th>
            <th colSpan={6} className="border px-3 py-3 text-center">Motor</th>
            <th colSpan={2} className="border px-3 py-3 text-center">Unit</th>
            <th colSpan={2} className="border px-3 py-3 text-center">Occupation</th>
            <th colSpan={3} className="border px-3 py-3 text-center">Ownership</th>

            <th rowSpan={2} className="border px-3 py-3 text-center w-[140px]">
              Actions
            </th>
          </tr>

          <tr>
            <th className="border text-xs py-1 text-center">New</th>
            <th className="border text-xs py-1 text-center">Renew</th>

            <th className="border text-xs py-1">Last</th>
            <th className="border text-xs py-1">First</th>
            <th className="border text-xs py-1">Middle</th>

            <th className="border text-xs py-1">Zone</th>
            <th className="border text-xs py-1">Brgy</th>
            <th className="border text-xs py-1">Muni.</th>
            <th className="border text-xs py-1">Province</th>

            <th className="border text-xs py-1">Make</th>
            <th className="border text-xs py-1">Model</th>
            <th className="border text-xs py-1">Motor No.</th>
            <th className="border text-xs py-1">Chassis No.</th>
            <th className="border text-xs py-1">Plate No.</th>
            <th className="border text-xs py-1">SC No.</th>

            <th className="border text-xs py-1 text-center">1</th>
            <th className="border text-xs py-1 text-center">2</th>

            <th className="border text-xs py-1">Operator</th>
            <th className="border text-xs py-1">Driver</th>

            <th className="border text-xs py-1 text-center">Single</th>
            <th className="border text-xs py-1 text-center">Partnership</th>
            <th className="border text-xs py-1 text-center">Cooperative</th>
          </tr>
        </thead>

        <tbody>
          {expandedDrivers.length === 0 && (
            <tr>
              <td colSpan={26} className="text-center text-gray-400 py-6">
                No drivers found.
              </td>
            </tr>
          )}

          {expandedDrivers.map((driver, index) => (
            <Driver
              key={driver.unique_row_id}
              driver={driver}
              index={(page - 1) * pageSize + index}
              onView={onView}
            />
          ))}
        </tbody>
      </table>

      {/* Shadcn Pagination */}
      <div className="flex justify-center mt-4">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (page > 1) setPage(page - 1);
                }}
              />
            </PaginationItem>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (pageNumber) => (
                <PaginationItem key={pageNumber}>
                  <PaginationLink
                    href="#"
                    isActive={page === pageNumber}
                    onClick={(e) => {
                      e.preventDefault();
                      setPage(pageNumber);
                    }}
                  >
                    {pageNumber}
                  </PaginationLink>
                </PaginationItem>
              )
            )}

            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (page < totalPages) setPage(page + 1);
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
