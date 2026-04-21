// src/components/item/generateDriverExcel.ts
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import type { Driver } from "../item/Driver";

export const generateDriverExcel = async (driver: Driver) => {
  try {
    const templateUrl = "/TemplateV2.xlsx";
    const response = await fetch(templateUrl);
    if (!response.ok) throw new Error("Template not found");

    const arrayBuffer = await response.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(arrayBuffer);

    const sheet = workbook.worksheets[0];
    if (!sheet) throw new Error("Worksheet not found");

    const address = driver.driver_addresses ?? {};
    const application = driver.driver_applications?.[0] ?? {};
    const vehicles = driver.driver_vehicles ?? [];

    // NAME
    sheet.getCell("D10").value = driver.last_name ?? "";
    sheet.getCell("G10").value = driver.first_name ?? "";
    sheet.getCell("J10").value = driver.middle_initial ?? "";

    // ADDRESS
    sheet.getCell("C13").value = (address.zone ?? "").toUpperCase();
    sheet.getCell("C14").value = address.barangay ?? "";
    sheet.getCell("G14").value = address.municipal ?? "";
    sheet.getCell("I14").value = address.province ?? "";

    // STATUS
    const status = (application.status ?? "").toString().trim().toLowerCase();
    sheet.getCell("I13").value = status === "new" ? "✔" : "";
    sheet.getCell("K13").value =
      status === "renew" || status === "renewal" ? "✔" : "";

    // OCCUPATION
    sheet.getCell("C16").value = driver.occupation ?? "";

    // OWNERSHIP
    const ownership = (application.ownership ?? "").toLowerCase();

    sheet.getCell("J19").value = ownership.includes("single") ? "✔" : "";
    sheet.getCell("J20").value = ownership.includes("partner") ? "✔" : "";
    sheet.getCell("J21").value = ownership.includes("coop") ? "✔" : "";

    // UNIT
    sheet.getCell("C21").value = application.unit_count ?? "";

    // SC NO (from first vehicle)
    const scNo = vehicles?.[0]?.sc_no ?? "";

    // Put SC No in a safe fixed cell (NOT in vehicle rows)
    sheet.getCell("K24").value = scNo;
    // Vehicles
    const vehicleStartRow = 24;

    vehicles.forEach((unit: any, index: number) => {
      const row = vehicleStartRow + index;

      sheet.getCell(`A${row}`).value = unit.make ?? "";
      sheet.getCell(`C${row}`).value = unit.model ?? "";
      sheet.getCell(`D${row}`).value = unit.motor_no ?? "";
      sheet.getCell(`G${row}`).value = unit.chassis_no ?? "";
      sheet.getCell(`J${row}`).value = unit.plate_no ?? "";
    });

    // ===== DATE SOURCE =====
    // Prefer application date if available, otherwise fallback to driver.created_at
    const rawDate = application.date_applied ?? driver.created_at ?? null;

    console.log("Export raw date:", rawDate);

    if (!rawDate) {
      throw new Error("No valid date found for export");
    }

    const createdDate = new Date(rawDate);

    if (isNaN(createdDate.getTime())) {
      throw new Error(`Invalid date for export: ${rawDate}`);
    }

    const day = createdDate.getDate();
    const month = createdDate.toLocaleString("en-PH", { month: "long" });
    const year = createdDate.getFullYear();

    const fullDate = createdDate.toLocaleDateString("en-PH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    // FULL NAME
    const fullName =
      `${driver.first_name ?? ""} ${driver.middle_initial ?? ""} ${driver.last_name ?? ""}`
        .replace(/\s+/g, " ")
        .trim();

    // DATE + NAME PLOT
    sheet.getCell("H29").value = fullDate;
    sheet.getCell("H31").value = fullName;
    sheet.getCell("G34").value = day;
    sheet.getCell("I34").value = month;
    sheet.getCell("K34").value = year;
    sheet.getCell("B36").value = fullDate;

    // SAVE EXCEL
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      `${driver.last_name ?? "Driver"}_${driver.first_name ?? ""}.xlsx`,
    );
  } catch (err) {
    console.error("Failed to export driver Excel:", err);
    alert("Failed to export Excel. Check console for details.");
  }
};
