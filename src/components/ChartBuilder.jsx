import { useState, useRef, useMemo } from 'react'
import { BarChart3, LineChart, PieChart, Download, Image, FileCode, ArrowLeft } from 'lucide-react'
import { motion } from 'framer-motion'
import {
  BarChart,
  Bar,
  LineChart as ReLineChart,
  Line,
  PieChart as RePieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'
import toast from 'react-hot-toast'
import useDataStore from '../store/dataStore'
import { exportChartAsPNG, exportChartAsSVG } from '../utils/exportChart'
import { detectColumnType } from '../utils/computeStats'

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444']

const ChartBuilder = () => {
  const {
    csvData,
    editedData,
    columns,
    chartType,
    xColumn,
    yColumns,
    chartTitle,
    setChartConfig,
    setCurrentView
  } = useDataStore()

  const [localChartType, setLocalChartType] = useState(chartType || 'bar')
  const [localXColumn, setLocalXColumn] = useState(xColumn || '')
  const [localYColumns, setLocalYColumns] = useState(yColumns || [])
  const [localChartTitle, setLocalChartTitle] = useState(chartTitle || '')
  
  const chartRef = useRef(null)
  const dataToUse = editedData || csvData || []

  // Get numeric columns for Y-axis
  const numericColumns = useMemo(() => {
    return columns.filter((col) => detectColumnType(dataToUse, col) === 'numeric')
  }, [columns, dataToUse])

  // Get text columns for X-axis
  const textColumns = useMemo(() => {
    return columns.filter((col) => detectColumnType(dataToUse, col) === 'text')
  }, [columns, dataToUse])

  // Process data for chart
  const chartData = useMemo(() => {
    if (!localXColumn || localYColumns.length === 0) return []

    // Group by X column if needed
    const grouped = {}
    
    dataToUse.forEach((row) => {
      const xValue = row[localXColumn] || 'Unknown'
      if (!grouped[xValue]) {
        grouped[xValue] = { [localXColumn]: xValue }
        localYColumns.forEach((yCol) => {
          grouped[xValue][yCol] = 0
        })
      }
      
      localYColumns.forEach((yCol) => {
        const value = parseFloat(row[yCol]) || 0
        grouped[xValue][yCol] = (grouped[xValue][yCol] || 0) + value
      })
    })

    return Object.values(grouped).slice(0, 20) // Limit to 20 items for better visualization
  }, [dataToUse, localXColumn, localYColumns])

  const handleYColumnToggle = (column) => {
    setLocalYColumns((prev) =>
      prev.includes(column)
        ? prev.filter((col) => col !== column)
        : [...prev, column]
    )
  }

  const handleGenerateChart = () => {
    if (!localXColumn || localYColumns.length === 0) {
      toast.error('Please select X and Y columns')
      return
    }

    setChartConfig(localChartType, localXColumn, localYColumns, localChartTitle)
    toast.success('Chart configuration saved!')
  }

  const handleExportPNG = async () => {
    try {
      toast.loading('Exporting chart as PNG...', { id: 'export' })
      await exportChartAsPNG(chartRef, localChartTitle || 'chart')
      toast.success('Chart exported as PNG!', { id: 'export' })
    } catch (error) {
      toast.error('Failed to export chart', { id: 'export' })
    }
  }

  const handleExportSVG = async () => {
    try {
      toast.loading('Exporting chart as SVG...', { id: 'export' })
      await exportChartAsSVG(chartRef, localChartTitle || 'chart')
      toast.success('Chart exported as SVG!', { id: 'export' })
    } catch (error) {
      toast.error('Failed to export chart', { id: 'export' })
    }
  }

  const renderChart = () => {
    if (chartData.length === 0 || !localXColumn || localYColumns.length === 0) {
      return (
        <div className="h-96 flex items-center justify-center text-slate-500 dark:text-slate-400">
          <div className="text-center">
            <BarChart3 size={48} className="mx-auto mb-4 opacity-50" />
            <p>Configure chart settings and click "Generate Chart"</p>
          </div>
        </div>
      )
    }

    switch (localChartType) {
      case 'bar':
        return (
          <div ref={chartRef}>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-300 dark:stroke-slate-700" />
              <XAxis
                dataKey={localXColumn}
                className="text-slate-600 dark:text-slate-400"
                tick={{ fill: 'currentColor' }}
              />
              <YAxis className="text-slate-600 dark:text-slate-400" tick={{ fill: 'currentColor' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              {localYColumns.map((col, index) => (
                <Bar key={col} dataKey={col} fill={COLORS[index % COLORS.length]} />
              ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        )

      case 'line':
        return (
          <div ref={chartRef}>
            <ResponsiveContainer width="100%" height={400}>
              <ReLineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-300 dark:stroke-slate-700" />
              <XAxis
                dataKey={localXColumn}
                className="text-slate-600 dark:text-slate-400"
                tick={{ fill: 'currentColor' }}
              />
              <YAxis className="text-slate-600 dark:text-slate-400" tick={{ fill: 'currentColor' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              {localYColumns.map((col, index) => (
                <Line
                  key={col}
                  type="monotone"
                  dataKey={col}
                  stroke={COLORS[index % COLORS.length]}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              ))}
              </ReLineChart>
            </ResponsiveContainer>
          </div>
        )

      case 'pie':
        if (localYColumns.length === 0) return null
        // For pie chart, use first Y column and group by X
        const pieData = chartData.map((item) => ({
          name: item[localXColumn],
          value: parseFloat(item[localYColumns[0]]) || 0
        }))

        return (
          <div ref={chartRef}>
            <ResponsiveContainer width="100%" height={400}>
              <RePieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              </RePieChart>
            </ResponsiveContainer>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 pt-20 pb-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center justify-between"
        >
          <div className="flex items-center space-x-4">
            <motion.button
              onClick={() => setCurrentView('table')}
              className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ArrowLeft size={24} className="text-slate-600 dark:text-slate-300" />
            </motion.button>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Chart Builder
            </h2>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Settings Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-1 space-y-6"
          >
            {/* Chart Type */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-200 dark:border-slate-700">
              <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-200">Chart Type</h3>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { type: 'bar', icon: BarChart3, label: 'Bar' },
                  { type: 'line', icon: LineChart, label: 'Line' },
                  { type: 'pie', icon: PieChart, label: 'Pie' }
                ].map(({ type, icon: Icon, label }) => (
                  <motion.button
                    key={type}
                    onClick={() => setLocalChartType(type)}
                    className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center space-y-2 ${
                      localChartType === type
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                        : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Icon
                      size={24}
                      className={
                        localChartType === type
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }
                    />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* X Axis */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-200 dark:border-slate-700">
              <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-200">X-Axis Column</h3>
              <select
                value={localXColumn}
                onChange={(e) => setLocalXColumn(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select column...</option>
                {columns.map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </select>
            </div>

            {/* Y Axis */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-200 dark:border-slate-700">
              <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-200">Y-Axis Columns</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {numericColumns.map((col) => (
                  <label
                    key={col}
                    className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={localYColumns.includes(col)}
                      onChange={() => handleYColumnToggle(col)}
                      className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <span className="text-slate-700 dark:text-slate-300">{col}</span>
                  </label>
                ))}
                {numericColumns.length === 0 && (
                  <p className="text-sm text-slate-500 dark:text-slate-400">No numeric columns available</p>
                )}
              </div>
            </div>

            {/* Chart Title */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-200 dark:border-slate-700">
              <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-200">Chart Title</h3>
              <input
                type="text"
                value={localChartTitle}
                onChange={(e) => setLocalChartTitle(e.target.value)}
                placeholder="Enter chart title..."
                className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Actions */}
            <motion.button
              onClick={handleGenerateChart}
              className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-semibold shadow-lg"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Generate Chart
            </motion.button>

            {/* Export Buttons */}
            {chartData.length > 0 && (
              <div className="space-y-2">
                <motion.button
                  onClick={handleExportPNG}
                  className="w-full px-6 py-3 rounded-xl border-2 border-indigo-500 text-indigo-600 dark:text-indigo-400 font-semibold flex items-center justify-center space-x-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Image size={20} />
                  <span>Export PNG</span>
                </motion.button>
                <motion.button
                  onClick={handleExportSVG}
                  className="w-full px-6 py-3 rounded-xl border-2 border-violet-500 text-violet-600 dark:text-violet-400 font-semibold flex items-center justify-center space-x-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <FileCode size={20} />
                  <span>Export SVG</span>
                </motion.button>
              </div>
            )}
          </motion.div>

          {/* Chart Display */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-200 dark:border-slate-700">
              {localChartTitle && (
                <h3 className="text-2xl font-bold mb-6 text-center text-slate-800 dark:text-slate-200">
                  {localChartTitle}
                </h3>
              )}
              {renderChart()}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default ChartBuilder

