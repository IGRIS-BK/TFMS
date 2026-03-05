// src/components/item/generateDriverExcel.ts
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import type { Driver } from "../item/Driver"; // adjust path if needed

export const generateDriverExcel = async (driver: Driver) => {
  try {
    const templateUrl = "/TemplateV2.xlsx"; // must be in public/
    const response = await fetch(templateUrl);
    if (!response.ok) throw new Error("Template not found");

    const arrayBuffer = await response.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(arrayBuffer);

    const sheet = workbook.worksheets[0]; // first worksheet
    if (!sheet) throw new Error("Worksheet not found");

    const address = driver.driver_addresses ?? {};
    const application = driver.driver_applications?.[0] ?? {};
    const vehicles = driver.driver_vehicles ?? [];

    // NAME
    sheet.getCell("D10").value = driver.last_name ?? "";
    sheet.getCell("G10").value = driver.first_name ?? "";
    sheet.getCell("J10").value = driver.middle_initial ?? "";

    // ADDRESS
    sheet.getCell("C13").value = address.zone ?? "";
    sheet.getCell("C14").value = address.barangay ?? "";
    sheet.getCell("G14").value = address.municipal ?? "";
    sheet.getCell("I14").value = address.province ?? "";

    // STATUS
    const status = (application.status ?? "").toString().trim().toLowerCase();

sheet.getCell("I13").value = status === "new" ? "✔" : "";
sheet.getCell("K13").value = status === "renew" || status === "renewal" ? "✔" : "";

    // OCCUPATION
    sheet.getCell("C16").value = driver.occupation ?? "";

    // ========================= // OWNERSHIP // =========================
    sheet.getCell("J19").value =
      application.ownership === "Single Proprietor" ? "✔" : "";
    sheet.getCell("J20").value =
      application.ownership === "Partnership" ? "✔" : "";
    sheet.getCell("J21").value =
      application.ownership === "Cooperative" ? "✔" : "";

    //======Unit====//
    sheet.getCell("C21").value = application.unit_count ?? "";

    // VEHICLES
    const vehicleStartRow = 24;
    vehicles.forEach((unit: any, index: number) => {
      const row = vehicleStartRow + index;
      sheet.getCell(`A${row}`).value = unit.make ?? "";
      sheet.getCell(`C${row}`).value = unit.model ?? "";
      sheet.getCell(`D${row}`).value = unit.motor_no ?? "";
      sheet.getCell(`G${row}`).value = unit.chassis_no ?? "";
      sheet.getCell(`J${row}`).value = unit.plate_no ?? "";
      sheet.getCell(`K${row}`).value = application.sc_no ?? "";

      // ===== FORMAT DATE FROM SUPABASE =====
      const createdDate = new Date(driver.created_at);

      const day = createdDate.getDate();
      const month = createdDate.toLocaleString("en-PH", { month: "long" });
      const year = createdDate.getFullYear();

      const fullDate = createdDate.toLocaleDateString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      // ===== FULL NAME =====
      const fullName =
        `${driver.first_name ?? ""} ${driver.middle_initial ?? ""} ${driver.last_name ?? ""}`.trim();

      // ===== PLOT INTO EXCEL =====

      // H29 - Full formatted date
      sheet.getCell("H29").value = fullDate;

      // H31 - Full name
      sheet.getCell("H31").value = fullName;

      // G34 - Day only
      sheet.getCell("G34").value = day;

      // I34 - Month (word)
      sheet.getCell("I34").value = month;

      // K34 - Year
      sheet.getCell("K34").value = year;

      // B36 - Date again
      sheet.getCell("B36").value = fullDate;
    });

    // SAVE EXCEL
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      `${driver.last_name}_${driver.first_name}.xlsx`,
    );
  } catch (err) {
    console.error("Failed to export driver Excel:", err);
    alert("Failed to export Excel. Check console for details.");
  }
};
