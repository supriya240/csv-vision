import { toPng, toSvg } from 'html-to-image'
import { saveAs } from 'file-saver'

export const exportChartAsPNG = async (chartRef, filename = 'chart') => {
  try {
    if (!chartRef.current) {
      throw new Error('Chart element not found')
    }
    
    const dataUrl = await toPng(chartRef.current, {
      quality: 1.0,
      pixelRatio: 2,
      backgroundColor: '#ffffff'
    })
    
    saveAs(dataUrl, `${filename}.png`)
    return true
  } catch (error) {
    console.error('Error exporting PNG:', error)
    throw error
  }
}

export const exportChartAsSVG = async (chartRef, filename = 'chart') => {
  try {
    if (!chartRef.current) {
      throw new Error('Chart element not found')
    }
    
    const dataUrl = await toSvg(chartRef.current, {
      quality: 1.0,
      pixelRatio: 2,
      backgroundColor: '#ffffff'
    })
    
    saveAs(dataUrl, `${filename}.svg`)
    return true
  } catch (error) {
    console.error('Error exporting SVG:', error)
    throw error
  }
}

export const exportCSV = (data, filename = 'data') => {
  if (!data || data.length === 0) {
    throw new Error('No data to export')
  }
  
  const headers = Object.keys(data[0])
  const csvRows = []
  
  // Add headers
  csvRows.push(headers.join(','))
  
  // Add data rows
  data.forEach((row) => {
    const values = headers.map((header) => {
      const value = row[header]
      // Escape commas and quotes in CSV
      if (value === null || value === undefined) return ''
      const stringValue = String(value)
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`
      }
      return stringValue
    })
    csvRows.push(values.join(','))
  })
  
  const csvContent = csvRows.join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  saveAs(blob, `${filename}.csv`)
}

