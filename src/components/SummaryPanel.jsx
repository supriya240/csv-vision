import { useMemo } from 'react'
import { TrendingUp, TrendingDown, Minus, AlertCircle, BarChart3 } from 'lucide-react'
import { motion } from 'framer-motion'
import useDataStore from '../store/dataStore'
import { computeColumnStats, detectColumnType, computeCorrelationMatrix } from '../utils/computeStats'

const SummaryPanel = () => {
  const { csvData, editedData, columns } = useDataStore()
  const dataToUse = editedData || csvData || []

  // Get numeric columns
  const numericColumns = useMemo(() => {
    return columns.filter((col) => detectColumnType(dataToUse, col) === 'numeric')
  }, [columns, dataToUse])

  // Compute stats for each numeric column
  const columnStats = useMemo(() => {
    const stats = {}
    numericColumns.forEach((col) => {
      stats[col] = computeColumnStats(dataToUse, col)
    })
    return stats
  }, [numericColumns, dataToUse])

  // Get insights/anomalies
  const insights = useMemo(() => {
    const items = []
    
    numericColumns.forEach((col) => {
      const stats = columnStats[col]
      if (!stats) return

      // Check for high variance
      const mean = parseFloat(stats.mean)
      const stdDev = parseFloat(stats.stdDev)
      if (mean > 0 && stdDev / mean > 1.5) {
        items.push({
          type: 'warning',
          column: col,
          message: 'High variance detected - data spread is wide'
        })
      }

      // Check for missing values
      if (stats.missing > 0) {
        const missingPercent = (stats.missing / dataToUse.length) * 100
        if (missingPercent > 10) {
          items.push({
            type: 'error',
            column: col,
            message: `${stats.missing} missing values (${missingPercent.toFixed(1)}%)`
          })
        }
      }

      // Check for outliers (simplified)
      const min = parseFloat(stats.min)
      const max = parseFloat(stats.max)
      const range = max - min
      if (mean > 0 && range / mean > 10) {
        items.push({
          type: 'info',
          column: col,
          message: 'Large value range detected'
        })
      }
    })

    return items
  }, [numericColumns, columnStats, dataToUse])

  // Correlation matrix (simplified for display)
  const correlationData = useMemo(() => {
    if (numericColumns.length < 2) return null
    return computeCorrelationMatrix(dataToUse, numericColumns)
  }, [numericColumns, dataToUse])

  if (dataToUse.length === 0) {
    return (
      <div className="p-6 text-center text-slate-500 dark:text-slate-400">
        <BarChart3 size={48} className="mx-auto mb-4 opacity-50" />
        <p>No data available for insights</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-200 dark:border-slate-700"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-600 dark:text-slate-400">Total Rows</span>
            <TrendingUp className="text-green-500" size={20} />
          </div>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-200">{dataToUse.length}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-200 dark:border-slate-700"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-600 dark:text-slate-400">Total Columns</span>
            <BarChart3 className="text-indigo-500" size={20} />
          </div>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-200">{columns.length}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-200 dark:border-slate-700"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-600 dark:text-slate-400">Numeric Columns</span>
            <TrendingDown className="text-violet-500" size={20} />
          </div>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-200">{numericColumns.length}</p>
        </motion.div>
      </div>

      {/* Column Statistics */}
      {numericColumns.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-200 dark:border-slate-700"
        >
          <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-200">Column Statistics</h3>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {numericColumns.map((col) => {
              const stats = columnStats[col]
              if (!stats) return null

              return (
                <div
                  key={col}
                  className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                >
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-3">{col}</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">Mean</span>
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{stats.mean}</p>
                    </div>
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">Median</span>
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{stats.median}</p>
                    </div>
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">Min / Max</span>
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {stats.min} / {stats.max}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">Missing</span>
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{stats.missing}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </motion.div>
      )}

      {/* Insights */}
      {insights.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-200 dark:border-slate-700"
        >
          <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-200 flex items-center space-x-2">
            <AlertCircle size={20} />
            <span>Insights & Anomalies</span>
          </h3>
          <div className="space-y-2">
            {insights.map((insight, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg flex items-start space-x-3 ${
                  insight.type === 'error'
                    ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
                    : insight.type === 'warning'
                    ? 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800'
                    : 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'
                }`}
              >
                <AlertCircle
                  size={18}
                  className={`mt-0.5 ${
                    insight.type === 'error'
                      ? 'text-red-500'
                      : insight.type === 'warning'
                      ? 'text-yellow-500'
                      : 'text-blue-500'
                  }`}
                />
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{insight.column}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{insight.message}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Correlation Matrix Preview */}
      {correlationData && numericColumns.length >= 2 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-200 dark:border-slate-700"
        >
          <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-200">
            Correlation Matrix (Top Pairs)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="text-left p-2 text-slate-600 dark:text-slate-400">Column 1</th>
                  <th className="text-left p-2 text-slate-600 dark:text-slate-400">Column 2</th>
                  <th className="text-right p-2 text-slate-600 dark:text-slate-400">Correlation</th>
                </tr>
              </thead>
              <tbody>
                {numericColumns.slice(0, 5).map((col1, i) =>
                  numericColumns.slice(i + 1, 6).map((col2) => {
                    const corr = correlationData[col1]?.[col2] || 0
                    const absCorr = Math.abs(corr)
                    return (
                      <tr
                        key={`${col1}-${col2}`}
                        className="border-t border-slate-200 dark:border-slate-700"
                      >
                        <td className="p-2 text-slate-800 dark:text-slate-200">{col1}</td>
                        <td className="p-2 text-slate-800 dark:text-slate-200">{col2}</td>
                        <td className="p-2 text-right">
                          <span
                            className={`font-semibold ${
                              absCorr > 0.7
                                ? 'text-green-600 dark:text-green-400'
                                : absCorr > 0.3
                                ? 'text-yellow-600 dark:text-yellow-400'
                                : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {corr.toFixed(2)}
                          </span>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default SummaryPanel

