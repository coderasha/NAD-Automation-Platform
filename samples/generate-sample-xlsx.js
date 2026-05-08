const ExcelJS = require('exceljs');

async function main() {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Degrees');
  sheet.addRow(['Student Name', 'Registration No', 'Degree', 'Passing Year', 'Marks', 'Aadhaar', 'DOB']);
  sheet.addRow(['Aarav Mehta', 'REG-2020-001', 'Bachelor of Science', 2024, 812, '123456789012', '2002-01-14']);
  sheet.addRow(['Ishita Rao', 'REG-2020-002', 'Bachelor of Commerce', 2024, 775, '123456789013', '2001-09-22']);
  sheet.addRow(['Vihaan Sharma', 'REG-2020-003', 'Bachelor of Arts', 2023, 689, '123456789014', '2001-11-08']);
  await workbook.xlsx.writeFile('samples/sample_degree_upload.xlsx');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
