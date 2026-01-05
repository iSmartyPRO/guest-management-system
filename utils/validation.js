/**
 * Validate table number
 * @param {number} tableNumber - Table number to validate
 * @returns {Object} { valid: boolean, error?: string }
 */
function validateTableNumber(tableNumber) {
  if (tableNumber === undefined || tableNumber === null) {
    return { valid: false, error: 'Table number is required' }
  }
  
  const num = typeof tableNumber === 'string' ? parseInt(tableNumber) : tableNumber
  
  if (isNaN(num)) {
    return { valid: false, error: 'Table number must be a number' }
  }
  
  if (num < 1 || num > 30) {
    return { valid: false, error: 'Table number must be between 1 and 30' }
  }
  
  return { valid: true }
}

/**
 * Sanitize and extract Excel column value (case-insensitive)
 * @param {Object} row - Excel row object
 * @param {string[]} possibleNames - Array of possible column names
 * @returns {string|undefined} Column value or undefined
 */
function getExcelColumnValue(row, possibleNames) {
  for (const name of possibleNames) {
    if (row[name] !== undefined && row[name] !== null && row[name] !== '') {
      return String(row[name]).trim()
    }
  }
  return undefined
}

module.exports = {
  validateTableNumber,
  getExcelColumnValue
}

