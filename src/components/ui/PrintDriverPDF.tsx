import React from "react";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import type { Driver } from "../../components/item/Driver";

interface Props {
  driver: Driver;
}

export const PrintDriverPDF: React.FC<Props> = ({ driver }) => {
  const handlePrintPDF = async () => {
    try {
      // Load the Excel template
      const templateUrl = "/template.xlsx";
      const response = await fetch(templateUrl);
      const arrayBuffer = await response.arrayBuffer();

      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(arrayBuffer);

      const sheet = workbook.getWorksheet(1);
      if (!sheet) {
        alert("Worksheet not found!");
        return;
      }

      const address = driver.driver_addresses ?? {};
      const application = driver.driver_applications?.[0] ?? {};
      const vehicles = driver.driver_vehicles ?? [];

      // =========================
      // NAME
      // =========================
      sheet.getCell("D10").value = driver.last_name ?? "";
      sheet.getCell("G10").value = driver.first_name ?? "";
      sheet.getCell("J10").value = driver.middle_initial ?? "";

      // =========================
      // ADDRESS
      // =========================
      sheet.getCell("C13").value = address.zone ?? "";
      sheet.getCell("C14").value = address.barangay ?? "";
      sheet.getCell("G14").value = address.municipal ?? "";
      sheet.getCell("I14").value = address.province ?? "";

      // =========================
      // STATUS (NEW / RENEWAL)
      // =========================
      sheet.getCell("I13").value = application.status === "New" ? "✔" : "";
      sheet.getCell("K13").value = application.status === "Renewal" ? "✔" : "";

      // =========================
      // OCCUPATION
      // =========================
      sheet.getCell("C16").value = driver.occupation ?? "";

      // =========================
      // OWNERSHIP
      // =========================
      sheet.getCell("J19").value =
        application.ownership === "Single Proprietor" ? "✔" : "";
      sheet.getCell("J20").value =
        application.ownership === "Partnership" ? "✔" : "";
      sheet.getCell("J21").value =
        application.ownership === "Cooperative" ? "✔" : "";

      // =========================
      // UNIT COUNT
      // =========================
      sheet.getCell("C21").value = application.unit_count ?? "";

      // =========================
      // VEHICLES
      // =========================
      const vehicleStartRow = 24;
      vehicles.forEach((unit, index) => {
        const row = vehicleStartRow + index;
        sheet.getCell(`A${row}`).value = unit.make ?? "";
        sheet.getCell(`C${row}`).value = unit.model ?? "";
        sheet.getCell(`D${row}`).value = unit.motor_no ?? "";
        sheet.getCell(`G${row}`).value = unit.chassis_no ?? "";
        sheet.getCell(`J${row}`).value = unit.plate_no ?? "";
        sheet.getCell(`K${row}`).value = unit.sc_no ?? "";
      });

      // =========================
      // DRIVER FULL NAME + DATE IN TEMPLATE SIGNATURE CELLS
      // =========================
      const fullName =
        `${driver.first_name || ""} ${driver.middle_initial || ""} ${driver.last_name || ""}`.trim();

      // Full name in H30
      sheet.getCell("H30").value = fullName;

      // Date in G33 / I33 / K33
      if (driver.created_at) {
        const isoSafe = driver.created_at.split(".")[0]; // remove microseconds
        const createdDate = new Date(isoSafe);

        if (!isNaN(createdDate.getTime())) {
          sheet.getCell("G33").value = createdDate.getDate(); // Day
          sheet.getCell("I33").value = createdDate.toLocaleString("en-US", {
            month: "long",
          }); // Month
          sheet.getCell("K33").value = createdDate.getFullYear(); // Year
        } else {
          sheet.getCell("G33").value = "";
          sheet.getCell("I33").value = "";
          sheet.getCell("K33").value = "";
        }
      } else {
        sheet.getCell("G33").value = "";
        sheet.getCell("I33").value = "";
        sheet.getCell("K33").value = "";
      }

      // =========================
      // SAVE EXCEL
      // =========================
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      saveAs(blob, `${driver.last_name}_${driver.first_name}.xlsx`);
    } catch (err) {
      console.error("Failed to export driver Excel:", err);
      alert("Failed to export Excel. Check console for details.");
    }
  };

  return (
    <button
      onClick={handlePrintPDF}
      className="px-3 py-1 bg-blue-600 text-white rounded"
    >
      Export to Excel
    </button>
  );
};
