import React from "react";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { Driver } from "../../types/driver";

interface Props {
  driver: Driver;
}

export const PrintDriverPDF: React.FC<Props> = ({ driver }) => {
  const handlePrintPDF = async () => {
    // Load template from public folder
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

    // Fill driver data in specific cells
    sheet.getCell("D10").value = driver.lastName;
    sheet.getCell("G10").value = driver.firstName;
    sheet.getCell("J10").value = driver.middleName;

    sheet.getCell("C13").value = driver.zone;
    sheet.getCell("I13").value = driver.new;
    sheet.getCell("K13").value = driver.renew;

    sheet.getCell("C14").value = driver.address;
    sheet.getCell("G14").value = driver.municipality;
    sheet.getCell("I14").value = driver.province; // if you want to split across I,J,K, ExcelJS allows concatenating
    // e.g., sheet.getCell("I14").value = driver.province

    sheet.getCell("C16").value = driver.primaryOccupation;

    sheet.getCell("J19").value = driver.singleProprietor;
    sheet.getCell("J20").value = driver.partnership;
    sheet.getCell("J21").value = driver.cooperative;
    sheet.getCell("C21").value = driver.numberOfUnit;

    // Fill Units
    driver.units.forEach((unit: { make: string | number | boolean | Date | ExcelJS.CellErrorValue | ExcelJS.CellRichTextValue | ExcelJS.CellHyperlinkValue | ExcelJS.CellFormulaValue | ExcelJS.CellSharedFormulaValue | null | undefined; model: string | number | boolean | Date | ExcelJS.CellErrorValue | ExcelJS.CellRichTextValue | ExcelJS.CellHyperlinkValue | ExcelJS.CellFormulaValue | ExcelJS.CellSharedFormulaValue | null | undefined; motorNumber: string | number | boolean | Date | ExcelJS.CellErrorValue | ExcelJS.CellRichTextValue | ExcelJS.CellHyperlinkValue | ExcelJS.CellFormulaValue | ExcelJS.CellSharedFormulaValue | null | undefined; chasisNumber: string | number | boolean | Date | ExcelJS.CellErrorValue | ExcelJS.CellRichTextValue | ExcelJS.CellHyperlinkValue | ExcelJS.CellFormulaValue | ExcelJS.CellSharedFormulaValue | null | undefined; plateNo: string | number | boolean | Date | ExcelJS.CellErrorValue | ExcelJS.CellRichTextValue | ExcelJS.CellHyperlinkValue | ExcelJS.CellFormulaValue | ExcelJS.CellSharedFormulaValue | null | undefined; scNo: string | number | boolean | Date | ExcelJS.CellErrorValue | ExcelJS.CellRichTextValue | ExcelJS.CellHyperlinkValue | ExcelJS.CellFormulaValue | ExcelJS.CellSharedFormulaValue | null | undefined; }, index: number) => {
      const row = 24 + index; // row 24 for first unit, 25 for second
      sheet.getCell(`A${row}`).value = unit.make;
      sheet.getCell(`C${row}`).value = unit.model;
      sheet.getCell(`D${row}`).value = unit.motorNumber;
      sheet.getCell(`G${row}`).value = unit.chasisNumber;
      sheet.getCell(`J${row}`).value = unit.plateNo;
      sheet.getCell(`K${row}`).value = unit.scNo;
    });

    // Save Excel
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(blob, `${driver.lastName}_${driver.firstName}.xlsx`);
  };

  return <button onClick={handlePrintPDF}>Print PDF</button>;
};