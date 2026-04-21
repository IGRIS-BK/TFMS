import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

export const generateCancellationForm = async (cancellationId: string) => {
  try {
    const { data, error } = await supabase
      .from("franchise_cancellations")
      .select(
        `
        *,
        driver:drivers!franchise_cancellations_driver_id_fkey (
          first_name,
          middle_initial,
          last_name,
          driver_addresses (
            zone,
            barangay,
            municipal,
            province
          )
        )
      `,
      )
      .eq("id", cancellationId)
      .single();

    if (error) {
      console.error(
        "Supabase error:",
        error.message,
        error.details,
        error.hint,
      );
      throw new Error(error.message);
    }

    let vehicle = null;
    if (data.vehicle_id) {
      const { data: vehicleData, error: vehicleError } = await supabase
        .from("driver_vehicles")
        .select("make, model, motor_no, chassis_no, plate_no")
        .eq("id", data.vehicle_id)
        .single();
      if (!vehicleError) vehicle = vehicleData;
    }

    const driver = data.driver;
    const address = driver?.driver_addresses;

    const fullName = [
      driver?.first_name,
      driver?.middle_initial,
      driver?.last_name,
    ]
      .filter(Boolean)
      .join(" ");

    const fullAddress = [
      address?.zone,
      address?.barangay,
      address?.municipal,
      address?.province,
    ]
      .filter(Boolean)
      .join(", ");

    const date = data.cancelled_at ? new Date(data.cancelled_at) : new Date();
    const month = date.toLocaleString("default", { month: "long" });
    const year = String(date.getFullYear());

    const response = await fetch("/CancelationForm1.xlsx");
    
    if (!response.ok)
      throw new Error(`Template fetch failed: ${response.status}`);

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(await response.arrayBuffer(), {
      ignoreNodes: ["dataValidations", "conditionalFormattings"],
    });

    const sheet = workbook.worksheets[0];
    if (!sheet) throw new Error("Worksheet not found");

    // Re-inject background image
    const imgResponse = await fetch("/cancellation-bg.png");
    if (imgResponse.ok) {
      const imgBuffer = await imgResponse.arrayBuffer();
      const imageId = workbook.addImage({
        buffer: imgBuffer,
        extension: "png",
      });
      sheet.addBackgroundImage(imageId);
    } else {
      console.warn("Background image not found at /cancellation-bg.png");
    }

    const dayRichText = {
      richText: [
        { text: String(date.getDate()), font: { size: 11 } },
        {
          text: ordinal(date.getDate()).replace(String(date.getDate()), ""),
          font: { size: 12, vertAlign: "superscript" as const },
        },
      ],
    };

    sheet.getCell("A10").value = fullName;
    sheet.getCell("A11").value = fullAddress;
    sheet.getCell("C13").value = driver?.last_name ?? "";
    sheet.getCell("D15").value = `${month} ${date.getDate()}, ${year}`;
    sheet.getCell("D16").value = vehicle?.plate_no ?? data.plate_no ?? "";
    sheet.getCell("C20").value = data.franchise_no ?? "";
    sheet.getCell("E20").value = dayRichText;
    sheet.getCell("G20").value = month;
    sheet.getCell("H20").value = year;
    sheet.getCell("E22").value = vehicle?.make ?? "";
    sheet.getCell("E23").value = vehicle?.chassis_no ?? "";
    sheet.getCell("E24").value = vehicle?.motor_no ?? data.motor_no ?? "";
    sheet.getCell("E25").value = vehicle?.model ?? "";
    sheet.getCell("E26").value = "";
    sheet.getCell("C28").value = dayRichText;
    sheet.getCell("E28").value = `${month} ${year}`;

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer]),
      `Cancellation_${data.franchise_no ?? cancellationId}.xlsx`,
    );

    toast.success("Cancellation form downloaded!", {
      description: `Franchise No. ${data.franchise_no ?? cancellationId}`,
    });
  } catch (error) {
    console.error("Cancellation form error:", error);
    toast.error("Failed to generate cancellation form.", {
      description: error instanceof Error ? error.message : String(error),
    });
  }
};
