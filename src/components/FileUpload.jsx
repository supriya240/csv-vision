import { useState, useRef } from 'react'
import { Upload, FileText, Download, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import useDataStore from '../store/dataStore'
import { parseCSV, generateDemoDataset } from '../utils/parseCSV'

const FileUpload = () => {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)
  const { setCSVData, setFilename, setCurrentView } = useDataStore()

  const handleFile = async (file) => {
    // Validate file type
    if (!file.name.endsWith('.csv')) {
      toast.error('Please upload a CSV file')
      return
    }

    // Validate file size (< 10 MB)
    const maxSize = 10 * 1024 * 1024 // 10 MB
    if (file.size > maxSize) {
      toast.error('File size must be less than 10 MB')
      return
    }

    try {
      toast.loading('Parsing CSV file...', { id: 'upload' })
      const data = await parseCSV(file)
      
      if (data.length === 0) {
        toast.error('CSV file is empty', { id: 'upload' })
        return
      }

      setCSVData(data)
      setFilename(file.name)
      setCurrentView('table')
      toast.success(`Successfully loaded ${data.length} rows`, { id: 'upload' })
    } catch (error) {
      toast.error('Error parsing CSV file', { id: 'upload' })
      console.error('Parse error:', error)
    }
  }

  const handleDemoDataset = () => {
    toast.loading('Loading demo dataset...', { id: 'demo' })
    
    setTimeout(() => {
      const demoData = generateDemoDataset()
      setCSVData(demoData)
      setFilename('demo-dataset.csv')
      setCurrentView('table')
      toast.success(`Successfully loaded ${demoData.length} rows`, { id: 'demo' })
    }, 500)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      handleFile(files[0])
    }
  }

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFile(file)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 pt-20 pb-12 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <h2 className="text-4xl font-bold mb-2 bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            Upload Your CSV File
          </h2>
          <p className="text-slate-600 dark:text-slate-400">
            Analyze, visualize, and explore your data with ease
          </p>
        </motion.div>

        {/* Demo Dataset Button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mb-6 flex justify-center"
        >
          <motion.button
            onClick={handleDemoDataset}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-semibold shadow-lg flex items-center space-x-2"
            whileHover={{ scale: 1.05, boxShadow: '0 10px 30px rgba(139, 92, 246, 0.4)' }}
            whileTap={{ scale: 0.95 }}
          >
            <Sparkles size={20} />
            <span>Try Demo Dataset</span>
          </motion.button>
        </motion.div>

        {/* Upload Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="relative"
        >
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`relative rounded-2xl border-2 border-dashed transition-all duration-300 ${
              isDragging
                ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20 shadow-2xl shadow-indigo-500/20'
                : 'border-slate-300 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileInputChange}
              className="hidden"
            />

            <div className="p-12 text-center">
              <motion.div
                animate={isDragging ? { scale: 1.1, rotate: 5 } : { scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 300 }}
                className="inline-block mb-4"
              >
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center mx-auto shadow-lg">
                  <Upload size={36} className="text-white" />
                </div>
              </motion.div>

              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2">
                {isDragging ? 'Drop your file here' : 'Drag & Drop CSV File'}
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                or click the button below to browse
              </p>

              <motion.button
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-semibold shadow-lg flex items-center space-x-2 mx-auto"
                whileHover={{ scale: 1.05, boxShadow: '0 10px 30px rgba(99, 102, 241, 0.4)' }}
                whileTap={{ scale: 0.95 }}
              >
                <FileText size={20} />
                <span>Choose File</span>
              </motion.button>

              <p className="text-sm text-slate-500 dark:text-slate-500 mt-4">
                Maximum file size: 10 MB
              </p>
            </div>
          </div>

          {/* Gradient Border Glow Effect */}
          {isDragging && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 blur-xl -z-10"
              style={{ filter: 'blur(20px)' }}
            />
          )}
        </motion.div>

        {/* Features List */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {[
            { icon: FileText, title: 'Fast Parsing', desc: 'Worker-based parsing for large files' },
            { icon: Download, title: 'Export Ready', desc: 'Export charts and modified data' },
            { icon: Sparkles, title: 'Smart Insights', desc: 'Automatic stats and visualizations' }
          ].map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.7 + index * 0.1 }}
              className="p-6 rounded-xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border border-slate-200 dark:border-slate-700"
            >
              <feature.icon className="w-8 h-8 text-indigo-500 mb-3" />
              <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                {feature.title}
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-400">{feature.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}

export default FileUpload

