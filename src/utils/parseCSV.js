import Papa from 'papaparse'

export const parseCSV = (file) => {
  return new Promise((resolve, reject) => {
    // Read file as text first for worker support
    const reader = new FileReader()
    
    reader.onload = (e) => {
      const text = e.target.result
      Papa.parse(text, {
        header: true,
        skipEmptyLines: true,
        worker: true,
        complete: (results) => {
          if (results.errors.length > 0) {
            console.warn('Parse warnings:', results.errors)
          }
          resolve(results.data)
        },
        error: (error) => {
          reject(error)
        }
      })
    }
    
    reader.onerror = (error) => {
      reject(error)
    }
    
    reader.readAsText(file)
  })
}

// Demo dataset generator
export const generateDemoDataset = () => {
  const months = ['January', 'February', 'March', 'April', 'May', 'June']
  const categories = ['Electronics', 'Clothing', 'Food', 'Books', 'Toys']
  
  const data = months.flatMap((month) =>
    categories.map((category) => ({
      Month: month,
      Category: category,
      Sales: Math.floor(Math.random() * 50000) + 10000,
      Revenue: (Math.random() * 5000 + 1000).toFixed(2),
      Units: Math.floor(Math.random() * 1000) + 100,
      Date: `2024-${String(months.indexOf(month) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
      Region: ['North', 'South', 'East', 'West'][Math.floor(Math.random() * 4)]
    }))
  )
  
  return data
}

