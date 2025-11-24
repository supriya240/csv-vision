import { Moon, Sun, FileText, Upload, BarChart3 } from 'lucide-react'
import { motion } from 'framer-motion'
import useDataStore from '../store/dataStore'

const Navbar = () => {
  const { darkMode, toggleDarkMode, currentView, setCurrentView, csvData } = useDataStore()

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Title */}
          <motion.div
            className="flex items-center space-x-3"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold text-lg">
              CSV
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              CSV Vision
            </h1>
          </motion.div>

          {/* Navigation Buttons */}
          <div className="flex items-center space-x-2">
            <motion.button
              onClick={() => setCurrentView('upload')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                currentView === 'upload'
                  ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Upload size={18} />
              <span className="hidden sm:inline">Upload</span>
            </motion.button>

            {csvData && (
              <>
                <motion.button
                  onClick={() => setCurrentView('table')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                    currentView === 'table'
                      ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FileText size={18} />
                  <span className="hidden sm:inline">Table</span>
                </motion.button>

                <motion.button
                  onClick={() => setCurrentView('chart')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                    currentView === 'chart'
                      ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <BarChart3 size={18} />
                  <span className="hidden sm:inline">Chart</span>
                </motion.button>
              </>
            )}

            {/* Theme Toggle */}
            <motion.button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              whileHover={{ scale: 1.1, rotate: 15 }}
              whileTap={{ scale: 0.9 }}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </motion.button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar

