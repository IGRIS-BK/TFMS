import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import type { Franchise } from "../../types/franchise";

export const generateFranchiseExcel = async (franchise: Franchise) => {
  try {
    // 1️⃣ Load your Excel template
    const templateUrl = "/Franchise.xlsx"; // replace with your template path
    const response = await fetch(templateUrl);
    const arrayBuffer = await response.arrayBuffer();

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(arrayBuffer);

    const sheet = workbook.getWorksheet("FORM (2)");
    if (!sheet) {
      alert("Worksheet not found!");
      return;
    }

    // 2️⃣ Basic info
    sheet.getCell("C11").value = franchise.driverName ?? "";
    sheet.getCell("C13").value = franchise.driver?.fullAddress ?? "";
    sheet.getCell("I11").value = franchise.franchiseNo ?? "";

    // 3️⃣ Status (New / Renew)
    sheet.getCell("I13").value = franchise.status === "New" ? "✔" : "";
    sheet.getCell("K13").value = franchise.status === "Renew" ? "✔" : "";

    // 4️⃣ Zone & Renewal
    sheet.getCell("A16").value = franchise.driver?.driver_addresses?.zone ?? "";
    sheet.getCell("F16").value = franchise.unit_count ?? "";
    console.log("Zone:", franchise.driver?.driver_addresses?.zone);
    console.log("Unit Count:", franchise.unit_count);

    // 5️⃣ Vehicles (up to 2 units)
    const vehicles: any[] = franchise.vehicle_id
      ? [
          franchise.driver.driver_vehicles.find(
            (v: { id: string | null | undefined }) =>
              v.id === franchise.vehicle_id,
          ),
        ]
      : (franchise.driver.driver_vehicles ?? []);

    if (vehicles[0]) {
      sheet.getCell("A19").value = vehicles[0].make ?? "";
      sheet.getCell("C19").value = vehicles[0].model ?? "";
      sheet.getCell("D19").value = vehicles[0].motor_no ?? "";
      sheet.getCell("G19").value = vehicles[0].chassis_no ?? "";
      sheet.getCell("J19").value = vehicles[0].plate_no ?? "";
      sheet.getCell("K19").value = vehicles[0].sc_no ?? "";
    }

    if (vehicles[1]) {
      sheet.getCell("A20").value = vehicles[1].make ?? "";
      sheet.getCell("C20").value = vehicles[1].model ?? "";
      sheet.getCell("D20").value = vehicles[1].motor_no ?? "";
      sheet.getCell("G20").value = vehicles[1].chassis_no ?? "";
      sheet.getCell("J20").value = vehicles[1].plate_no ?? "";
      sheet.getCell("K20").value = vehicles[1].sc_no ?? "";
    }

    // 6️⃣ Dates
    if (franchise.created_at) {
      const createdDate = new Date(franchise.created_at);
      sheet.getCell("E23").value = createdDate.toLocaleDateString();
    }

    if (franchise.expires_at) {
      const expiresDate = new Date(franchise.expires_at);
      sheet.getCell("I23").value = expiresDate.toLocaleDateString();
    }

    // 7️⃣ Save Excel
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
