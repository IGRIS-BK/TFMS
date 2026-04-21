import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import type { Franchise } from "../../types/franchise";

export const generateFranchiseExcel = async (franchise: Franchise) => {
  try {
    const templateUrl = "/Franchise.xlsx";
    const response = await fetch(templateUrl);
    const arrayBuffer = await response.arrayBuffer();

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(arrayBuffer);

    const sheet = workbook.getWorksheet("FORM (2)");
    if (!sheet) {
      alert("Worksheet not found!");
      return;
    }

    // ✅ Extract address parts from fullAddress (Zone, Brgy, Muni, Province)
    const fullAddr = franchise.driver?.fullAddress ?? "";
    const parts = fullAddr
      .split(",")
      .map((s: string) => s.trim())
      .filter(Boolean);

    // ✅ Zone only (first part)
    const zoneOnly = parts[0] ?? franchise.zone ?? "-";

    // ✅ Address only (Brgy, Muni, Province) — remove Zone
    const addressNoZone =
      parts.length >= 2 ? parts.slice(1).join(", ") : fullAddr;

    // Basic info
    sheet.getCell("C11").value = franchise.driverName ?? "";
    sheet.getCell("C13").value = addressNoZone ?? "";
    sheet.getCell("I11").value = franchise.franchiseNo ?? "";

    // Status
    sheet.getCell("I13").value = franchise.status === "New" ? "✔" : "";
    sheet.getCell("K13").value = franchise.status === "Renew" ? "✔" : "";

    // Zone
    sheet.getCell("A16").value = zoneOnly;
    sheet.getCell("A16").font = { bold: true };

    // ✅ Units
    const count = Number(franchise.unit_count ?? 0);

    let unitText = "-";
    if (count === 1) unitText = "ONE (1) UNIT";
    else if (count === 2) unitText = "TWO (2) UNIT";

    const unitCell = sheet.getCell("F16") as any;
    const unitTarget = unitCell.isMerged ? unitCell.master : unitCell;

    unitTarget.value = unitText;
    unitTarget.font = { bold: true };
    unitTarget.alignment = { horizontal: "center", vertical: "middle" };


    // Vehicles
    const vehicles: any[] = franchise.vehicle_id
      ? [
          franchise.driver?.driver_vehicles?.find(
            (v: { id: string | null | undefined }) =>
              v.id === franchise.vehicle_id,
          ),
        ].filter(Boolean)
      : (franchise.driver?.driver_vehicles ?? []);

    if (vehicles[0]) {
  sheet.getCell("A19").value = vehicles[0].make ?? "";
  sheet.getCell("C19").value = vehicles[0].model ?? "";
  sheet.getCell("D19").value = vehicles[0].motor_no ?? "";
  sheet.getCell("G19").value = vehicles[0].chassis_no ?? "";
  sheet.getCell("J19").value = vehicles[0].plate_no ?? "";
  sheet.getCell("K19").value = vehicles[0].sc_no ?? "-";   // ✅ first vehicle sc_no
}

if (vehicles[1]) {
  sheet.getCell("A20").value = vehicles[1].make ?? "";
  sheet.getCell("C20").value = vehicles[1].model ?? "";
  sheet.getCell("D20").value = vehicles[1].motor_no ?? "";
  sheet.getCell("G20").value = vehicles[1].chassis_no ?? "";
  sheet.getCell("J20").value = vehicles[1].plate_no ?? "";
  sheet.getCell("K20").value = vehicles[1].sc_no ?? "-";   // ✅ second vehicle sc_no
}

    // Dates
    if (franchise.created_at) {
      const createdDate = new Date(franchise.created_at);

      if (!isNaN(createdDate.getTime())) {
        const formattedCreated = createdDate.toLocaleDateString("en-PH", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });

        sheet.getCell("E23").value = formattedCreated;
      }
    }

    if (franchise.expires_at) {
      const expiresDate = new Date(franchise.expires_at);

      if (!isNaN(expiresDate.getTime())) {
        const formattedExpires = expiresDate.toLocaleDateString("en-PH", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });

        sheet.getCell("I23").value = formattedExpires;
      }
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(blob, `Franchise_${franchise.franchiseNo}.xlsx`);
  } catch (err) {
    console.error("Failed to export franchise Excel:", err);
    alert("Failed to export Excel. Check console for details.");
  }
};