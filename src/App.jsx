import { useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import useDataStore from './store/dataStore'
import Navbar from './components/Navbar'
import FileUpload from './components/FileUpload'
import DataTable from './components/DataTable'
import ChartBuilder from './components/ChartBuilder'
import SummaryPanel from './components/SummaryPanel'

function App() {
  const { currentView, darkMode } = useDataStore()

  useEffect(() => {
    // Apply dark mode to document
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  const renderView = () => {
    switch (currentView) {
      case 'table':
        return (
          <div className="max-w-7xl mx-auto px-4 pt-20 pb-12">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-3">
                <DataTable />
              </div>
              <div className="lg:col-span-1">
                <div className="sticky top-20">
                  <SummaryPanel />
                </div>
              </div>
            </div>
          </div>
        )
      case 'chart':
        return <ChartBuilder />
      default:
        return <FileUpload />
    }
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'dark' : ''}`}>
      <Navbar />
      
      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {renderView()}
        </motion.div>
      </AnimatePresence>

      {/* Footer */}
      <footer className="py-6 text-center text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
        <p>Built by Supriya | CSV Vision</p>
      </footer>

      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: darkMode ? '#1e293b' : '#fff',
            color: darkMode ? '#e2e8f0' : '#1e293b',
            border: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`,
            borderRadius: '12px',
            padding: '12px 16px'
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff'
            }
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff'
            }
          },
          loading: {
            iconTheme: {
              primary: '#6366f1',
              secondary: '#fff'
            }
          }
        }}
      />
    </div>
  )
}

export default App

