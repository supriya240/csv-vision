import { useState, useMemo } from 'react'
import { Search, Star, StarOff, Download, Edit2, Plus } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import useDataStore from '../store/dataStore'
import { detectColumnType } from '../utils/computeStats'
import { exportCSV } from '../utils/exportChart'

const DataTable = () => {
  const {
    csvData,
    editedData,
    columns,
    filename,
    rowCount,
    currentPage,
    rowsPerPage,
    searchQuery,
    pinnedColumns,
    togglePinColumn,
    setCurrentPage,
    setRowsPerPage,
    setSearchQuery,
    updateCell,
    setCurrentView
  } = useDataStore()

  const [editingCell, setEditingCell] = useState(null)
  const [editValue, setEditValue] = useState('')

  const dataToShow = editedData || csvData || []
  
  // Get column types
  const columnTypes = useMemo(() => {
    const types = {}
    columns.forEach((col) => {
      types[col] = detectColumnType(dataToShow, col)
    })
    return types
  }, [columns, dataToShow])

  // Filter and search data
  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return dataToShow

    const query = searchQuery.toLowerCase()
    return dataToShow.filter((row) =>
      Object.values(row).some((value) =>
        String(value).toLowerCase().includes(query)
      )
    )
  }, [dataToShow, searchQuery])

  // Sort columns: pinned first, then others
  const sortedColumns = useMemo(() => {
    const pinned = columns.filter((col) => pinnedColumns.includes(col))
    const unpinned = columns.filter((col) => !pinnedColumns.includes(col))
    return [...pinned, ...unpinned]
  }, [columns, pinnedColumns])

  // Pagination
  const totalPages = Math.ceil(filteredData.length / rowsPerPage)
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage
    return filteredData.slice(start, start + rowsPerPage)
  }, [filteredData, currentPage, rowsPerPage])

  const handleCellEdit = (row, column, currentValue) => {
    setEditingCell({ row, column })
    setEditValue(currentValue)
  }

  const handleCellSave = (row, column) => {
    // Find the actual index in the original data
    const dataIndex = dataToShow.findIndex((r) => r === row)
    
    if (dataIndex === -1) {
      toast.error('Could not find row to update')
      setEditingCell(null)
      return
    }

    updateCell(dataIndex, column, editValue)
    setEditingCell(null)
    setEditValue('')
    toast.success('Cell updated')
  }

  const handleCellCancel = () => {
    setEditingCell(null)
    setEditValue('')
  }

  const handleExport = () => {
    try {
      const dataToExport = editedData || csvData
      exportCSV(dataToExport, filename.replace('.csv', '_modified'))
      toast.success('CSV exported successfully!')
    } catch (error) {
      toast.error('Error exporting CSV')
    }
  }

  const getTypeBadgeColor = (type) => {
    switch (type) {
      case 'numeric':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
      case 'date':
        return 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
    }
  }

  if (!dataToShow || dataToShow.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 pt-20 pb-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-slate-600 dark:text-slate-400">No data available</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
        >
          <div>
            <h2 className="text-3xl font-bold mb-1 bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              {filename}
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              {filteredData.length} of {rowCount} rows
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleExport}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-medium flex items-center space-x-2"
            >
              <Download size={18} />
              <span>Export CSV</span>
            </button>
          </div>
        </motion.div>

        {/* Search and Controls */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6 flex flex-col sm:flex-row gap-4"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Search across all columns..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          
          <select
            value={rowsPerPage}
            onChange={(e) => {
              setRowsPerPage(Number(e.target.value))
              setCurrentPage(1)
            }}
            className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value={25}>25 rows</option>
            <option value={50}>50 rows</option>
            <option value={100}>100 rows</option>
            <option value={200}>200 rows</option>
          </select>
        </motion.div>

        {/* Table Container */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-700"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10">
                <tr>
                  {sortedColumns.map((column) => (
                    <th
                      key={column}
                      className={`px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider ${
                        pinnedColumns.includes(column) ? 'bg-indigo-50 dark:bg-indigo-900/20' : ''
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <span>{column}</span>
                        <span className={`px-2 py-0.5 rounded text-xs ${getTypeBadgeColor(columnTypes[column])}`}>
                          {columnTypes[column]}
                        </span>
                        <button
                          onClick={() => togglePinColumn(column)}
                          className="ml-auto text-slate-400 hover:text-indigo-500 transition-colors"
                        >
                          {pinnedColumns.includes(column) ? (
                            <Star size={14} className="fill-indigo-500 text-indigo-500" />
                          ) : (
                            <StarOff size={14} />
                          )}
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                <AnimatePresence>
                  {paginatedData.map((row, rowIndex) => (
                    <motion.tr
                      key={rowIndex}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="hover:bg-indigo-50/50 dark:hover:bg-slate-700/50 transition-colors"
                    >
                      {sortedColumns.map((column) => {
                        const cellValue = row[column] ?? ''
                        const isEditing =
                          editingCell?.row === row && editingCell?.column === column

                        return (
                          <td
                            key={column}
                            className="px-4 py-3 text-sm text-slate-700 dark:text-slate-300"
                          >
                            {isEditing ? (
                              <div className="flex items-center space-x-2">
                                <input
                                  type="text"
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      handleCellSave(row, column)
                                    } else if (e.key === 'Escape') {
                                      handleCellCancel()
                                    }
                                  }}
                                  className="flex-1 px-2 py-1 rounded border border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white dark:bg-slate-800"
                                  autoFocus
                                />
                                <button
                                  onClick={() => handleCellSave(row, column)}
                                  className="text-green-500 hover:text-green-600"
                                >
                                  ✓
                                </button>
                                <button
                                  onClick={handleCellCancel}
                                  className="text-red-500 hover:text-red-600"
                                >
                                  ✕
                                </button>
                              </div>
                            ) : (
                              <div
                                className="flex items-center space-x-2 group cursor-pointer"
                                onDoubleClick={() => handleCellEdit(row, column, cellValue)}
                              >
                                <span className="flex-1">{String(cellValue)}</span>
                                <button
                                  onClick={() => handleCellEdit(row, column, cellValue)}
                                  className="opacity-0 group-hover:opacity-100 text-indigo-500 hover:text-indigo-600 transition-opacity"
                                >
                                  <Edit2 size={14} />
                                </button>
                              </div>
                            )}
                          </td>
                        )
                      })}
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Pagination */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6 flex justify-between items-center"
        >
          <div className="text-sm text-slate-600 dark:text-slate-400">
            Showing {(currentPage - 1) * rowsPerPage + 1} to {Math.min(currentPage * rowsPerPage, filteredData.length)} of {filteredData.length} rows
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              Previous
            </button>
            
            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum
                if (totalPages <= 5) {
                  pageNum = i + 1
                } else if (currentPage <= 3) {
                  pageNum = i + 1
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i
                } else {
                  pageNum = currentPage - 2 + i
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-2 rounded-lg ${
                      currentPage === pageNum
                        ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white'
                        : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700'
                    } transition-colors`}
                  >
                    {pageNum}
                  </button>
                )
              })}
            </div>
            
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              Next
            </button>
          </div>
        </motion.div>

        {/* Floating Create Chart Button */}
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setCurrentView('chart')}
          className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-2xl flex items-center justify-center z-50 hover:shadow-indigo-500/50 transition-shadow"
        >
          <Plus size={24} />
        </motion.button>
    </div>
  )
}

export default DataTable

