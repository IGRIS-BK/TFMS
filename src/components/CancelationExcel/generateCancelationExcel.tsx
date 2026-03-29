import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

type CancelationData = {
  driver_name?: string;
  franchise_no?: string;
  toda?: string;
  unit_no?: string;
  cancellation_reason?: string;
  cancelled_at?: string;

  // optional fields if you have them
  plate_no?: string;
  motor_no?: string;
  address?: string;
};

export const generateCancelationExcel = async (
  data: CancelationData
) => {
  try {
    // 🔹 LOAD TEMPLATE
    const response = await fetch("/CancellationForm.xlsx");
    if (!response.ok) throw new Error("Template not found");

    const arrayBuffer = await response.arrayBuffer();

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(arrayBuffer);

    const sheet = workbook.getWorksheet(1);
    if (!sheet) throw new Error("Worksheet not found");

    // 🔴 SAFE FALLBACKS
    const name = data.driver_name || "-";
    const franchise = data.franchise_no || "-";
    const toda = data.toda || "-";
    const unit = data.unit_no || "-";
    const reason = data.cancellation_reason || "-";

    const date = data.cancelled_at
      ? new Date(data.cancelled_at)
      : new Date();

    // 🔴 WRITE TO CELLS (adjust based on your template)
    sheet.getCell("C10").value = name;
    sheet.getCell("I10").value = franchise;

    sheet.getCell("C14").value = toda;
    sheet.getCell("C16").value = unit;

    sheet.getCell("C18").value = reason;

    sheet.getCell("I18").value = date;
    sheet.getCell("I18").numFmt = "mmmm dd, yyyy";

    // 🔴 OPTIONAL VEHICLE INFO
    if (data.plate_no) sheet.getCell("C20").value = data.plate_no;
    if (data.motor_no) sheet.getCell("C21").value = data.motor_no;

    // 🔴 EXPORT FILE
    const buffer = await workbook.xlsx.writeBuffer();

    const fileName = `Cancellation_${franchise}.xlsx`;

    saveAs(new Blob([buffer]), fileName);

  } catch (error) {
    console.error("❌ Cancelation Excel Error:", error);
    alert("Failed to generate cancellation form.");
  }
};