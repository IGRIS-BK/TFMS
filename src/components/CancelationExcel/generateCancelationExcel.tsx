// utils/generateCancellationForm.ts
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

type CancellationData = {
  first_name?: string;
  middle_name?: string | null;
  last_name?: string;
  brgy?: string | null;
  city?: string | null;
  province?: string | null;
  plate_no?: string | null;
  franchise_no?: string | null;
  make?: string | null;
  chassis_no?: string | null;
  motor_no?: string | null;
  model?: string | null;
  mv_file_no?: string | null;
  cancelled_at?: string | null;
};

export const generateCancellationForm = async (data: CancellationData) => {
  try {
    const response = await fetch("/CancelationForm1.xlsx");
    if (!response.ok) throw new Error("Template not found");

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(await response.arrayBuffer());

    const sheet = workbook.getWorksheet(1);
    if (!sheet) throw new Error("Worksheet not found");

    const date = data.cancelled_at ? new Date(data.cancelled_at) : new Date();
    const day   = String(date.getDate());
    const month = date.toLocaleString("default", { month: "long" });
    const year  = String(date.getFullYear());
    const dateFormatted = `${date.getMonth() + 1}/${date.getDate()}/${year}`;

    const fullName = [data.first_name, data.middle_name, data.last_name]
      .filter(Boolean)
      .join(" ");

    const address = [data.brgy, data.city, data.province]
      .filter(Boolean)
      .join(", ");

    // Name & Address
    sheet.getCell("A10").value = fullName;
    sheet.getCell("A11").value = address;

    // Dear (Last name salutation)
    sheet.getCell("B13").value = `Mr/Mrs/Ms: ${data.last_name ?? ""}`;

    // Date & Plate No.
    sheet.getCell("D15").value = dateFormatted;
    sheet.getCell("D16").value = data.plate_no ?? "";

    // Franchise No.
    sheet.getCell("C17").value = data.franchise_no ?? "";
    sheet.getCell("C19").value = data.franchise_no ?? "";

    // Cancelled at date (day / month / year)
    sheet.getCell("E19").value = day;
    sheet.getCell("G19").value = month;
    sheet.getCell("H19").value = year;

    // Vehicle info
    sheet.getCell("E21").value = data.make       ?? "";
    sheet.getCell("E22").value = data.chassis_no ?? "";
    sheet.getCell("E23").value = data.motor_no   ?? "";
    sheet.getCell("E24").value = data.model      ?? "";
    sheet.getCell("E25").value = data.mv_file_no ?? "";

    // Issued date
    sheet.getCell("C27").value = day;
    sheet.getCell("E27").value = month;
    sheet.getCell("F27").value = year;

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), `Cancellation_${data.franchise_no ?? "form"}.xlsx`);

  } catch (error) {
    console.error("Cancellation form error:", error);
    alert("Failed to generate cancellation form.");
  }
};