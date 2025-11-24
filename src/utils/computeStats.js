export const detectColumnType = (data, column) => {
  if (!data || data.length === 0) return 'text'
  
  const sampleSize = Math.min(100, data.length)
  const sample = data.slice(0, sampleSize)
  let numericCount = 0
  let dateCount = 0
  let emptyCount = 0
  
  sample.forEach((row) => {
    const value = row[column]
    if (value === null || value === undefined || value === '') {
      emptyCount++
      return
    }
    
    // Check if numeric
    if (!isNaN(value) && value !== '' && !isNaN(parseFloat(value))) {
      numericCount++
    }
    
    // Check if date
    const dateRegex = /^\d{4}-\d{2}-\d{2}|^\d{2}\/\d{2}\/\d{4}|^\d{2}-\d{2}-\d{4}/
    if (typeof value === 'string' && dateRegex.test(value)) {
      dateCount++
    } else if (!isNaN(Date.parse(value)) && isNaN(parseFloat(value))) {
      dateCount++
    }
  })
  
  const validCount = sampleSize - emptyCount
  if (validCount === 0) return 'text'
  
  // If more than 70% are dates, it's a date column
  if (dateCount / validCount > 0.7) return 'date'
  
  // If more than 70% are numeric, it's a numeric column
  if (numericCount / validCount > 0.7) return 'numeric'
  
  return 'text'
}

export const computeColumnStats = (data, column) => {
  if (!data || data.length === 0) return null
  
  const values = data
    .map((row) => row[column])
    .filter((val) => val !== null && val !== undefined && val !== '')
    .map((val) => parseFloat(val))
    .filter((val) => !isNaN(val))
  
  if (values.length === 0) return null
  
  const sorted = [...values].sort((a, b) => a - b)
  const sum = values.reduce((acc, val) => acc + val, 0)
  const mean = sum / values.length
  const median =
    sorted.length % 2 === 0
      ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
      : sorted[Math.floor(sorted.length / 2)]
  const min = sorted[0]
  const max = sorted[sorted.length - 1]
  
  const variance =
    values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / values.length
  const stdDev = Math.sqrt(variance)
  
  const missing = data.length - values.length
  
  return {
    mean: mean.toFixed(2),
    median: median.toFixed(2),
    min: min.toFixed(2),
    max: max.toFixed(2),
    stdDev: stdDev.toFixed(2),
    count: values.length,
    missing
  }
}

export const computeCorrelationMatrix = (data, numericColumns) => {
  if (!data || numericColumns.length < 2) return null
  
  const matrix = {}
  
  numericColumns.forEach((col1) => {
    matrix[col1] = {}
    numericColumns.forEach((col2) => {
      const values1 = data
        .map((row) => parseFloat(row[col1]))
        .filter((v) => !isNaN(v))
      const values2 = data
        .map((row) => parseFloat(row[col2]))
        .filter((v) => !isNaN(v))
      
      // Ensure same length
      const minLen = Math.min(values1.length, values2.length)
      const v1 = values1.slice(0, minLen)
      const v2 = values2.slice(0, minLen)
      
      const correlation = computeCorrelation(v1, v2)
      matrix[col1][col2] = correlation
    })
  })
  
  return matrix
}

const computeCorrelation = (x, y) => {
  if (x.length !== y.length || x.length === 0) return 0
  
  const n = x.length
  const sumX = x.reduce((a, b) => a + b, 0)
  const sumY = y.reduce((a, b) => a + b, 0)
  const sumXY = x.reduce((acc, xi, i) => acc + xi * y[i], 0)
  const sumX2 = x.reduce((acc, xi) => acc + xi * xi, 0)
  const sumY2 = y.reduce((acc, yi) => acc + yi * yi, 0)
  
  const numerator = n * sumXY - sumX * sumY
  const denominator = Math.sqrt(
    (n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY)
  )
  
  if (denominator === 0) return 0
  
  return numerator / denominator
}

