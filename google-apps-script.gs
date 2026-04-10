/**
 * GOOGLE APPS SCRIPT FOR WIN CCTV CATALOG
 * 
 * Petunjuk Penggunaan:
 * 1. Buka Google Sheets (https://sheets.new)
 * 2. Beri nama Spreadsheet: "Database WIN CCTV"
 * 3. Klik menu 'Extensions' -> 'Apps Script'
 * 4. Hapus semua kode di editor dan tempelkan kode di bawah ini
 * 5. Klik 'Save' (ikon disket)
 * 6. Jalankan fungsi 'setupDatabase' sekali saja untuk membuat sheet otomatis
 * 7. Klik 'Deploy' -> 'New Deployment'
 * 8. Select type: 'Web App'
 * 9. Execute as: 'Me'
 * 10. Who has access: 'Anyone'
 * 11. Klik 'Deploy' dan salin URL Web App yang diberikan
 */

const SPREADSHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();

function setupDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // Create Sheets if not exist
  const sheets = ['Products', 'Categories', 'Services', 'Testimonials', 'Settings'];
  sheets.forEach(name => {
    if (!ss.getSheetByName(name)) {
      ss.insertSheet(name);
    }
  });
  
  // Setup Headers
  ss.getSheetByName('Products').getRange(1, 1, 1, 6).setValues([['id', 'name', 'categoryId', 'image', 'specs', 'packageContent']]);
  ss.getSheetByName('Categories').getRange(1, 1, 1, 4).setValues([['id', 'name', 'description', 'icon']]);
  ss.getSheetByName('Services').getRange(1, 1, 1, 8).setValues([['id', 'name', 'address', 'whatsapp', 'type', 'status', 'date', 'scheduledDate']]);
  ss.getSheetByName('Testimonials').getRange(1, 1, 1, 6).setValues([['id', 'name', 'company', 'rating', 'comment', 'date']]);
  ss.getSheetByName('Settings').getRange(1, 1, 1, 6).setValues([['name', 'slogan', 'address', 'phone', 'logo', 'whatsapp']]);
  
  Logger.log('Database setup complete!');
}

function doGet(e) {
  const action = e.parameter.action;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  let data = [];
  if (action === 'getProducts') data = getSheetData('Products');
  if (action === 'getCategories') data = getSheetData('Categories');
  if (action === 'getServices') data = getSheetData('Services');
  if (action === 'getTestimonials') data = getSheetData('Testimonials');
  if (action === 'getSettings') data = getSheetData('Settings')[0];
  
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const params = JSON.parse(e.postData.contents);
  const action = params.action;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  if (action === 'addService') {
    const sheet = ss.getSheetByName('Services');
    sheet.appendRow([
      Utilities.getUuid(),
      params.name,
      params.address,
      params.whatsapp,
      params.type,
      'Pending',
      new Date().toISOString(),
      ''
    ]);
  }
  
  if (action === 'addTestimonial') {
    const sheet = ss.getSheetByName('Testimonials');
    sheet.appendRow([
      Utilities.getUuid(),
      params.name,
      params.company,
      params.rating,
      params.comment,
      new Date().toISOString()
    ]);
  }

  return ContentService.createTextOutput(JSON.stringify({ status: 'success' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSheetData(sheetName) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  const rows = sheet.getDataRange().getValues();
  const headers = rows.shift();
  
  return rows.map(row => {
    const obj = {};
    headers.forEach((header, i) => {
      obj[header] = row[i];
    });
    return obj;
  });
}
