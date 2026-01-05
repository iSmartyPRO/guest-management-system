const { validateTableNumber, getExcelColumnValue } = require('./validation')

// Excel column name mappings (priority order)
const EXCEL_COLUMNS = {
  tableNumber: ['Стол', 'стол', 'Номер стола', 'номер стола', 'Номер Стола', 'Table Number', 'tableNumber', 'Table', 'table'],
  place: ['Место', 'место', 'Номер места', 'номер места', 'Номер Места', 'Place Number', 'placeNumber', 'Place', 'place'],
  fullName: ['ФИО', 'фио', 'Full Name', 'fullName', 'FullName', 'Name', 'name']
}

/**
 * Parse Excel row into guest object
 * @param {Object} row - Excel row data
 * @param {number} rowNum - Row number (for error messages)
 * @returns {Object} { guest?: Object, error?: string }
 */
function parseGuestRow(row, rowNum) {
  const tableNumber = getExcelColumnValue(row, EXCEL_COLUMNS.tableNumber)
  const fullName = getExcelColumnValue(row, EXCEL_COLUMNS.fullName)
  const place = getExcelColumnValue(row, EXCEL_COLUMNS.place)

  // Validate required fields
  if (!tableNumber || !fullName) {
    return { error: `Строка ${rowNum}: отсутствует номер стола или ФИО` }
  }

  // Validate table number
  const tableValidation = validateTableNumber(tableNumber)
  if (!tableValidation.valid) {
    return { error: `Строка ${rowNum}: ${tableValidation.error}` }
  }

  return {
    guest: {
      tableNumber: parseInt(tableNumber),
      fullName: fullName,
      place: place || ''
    }
  }
}

module.exports = {
  parseGuestRow
}

