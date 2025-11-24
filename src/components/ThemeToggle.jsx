import { Moon, Sun } from 'lucide-react'
import { motion } from 'framer-motion'
import useDataStore from '../store/dataStore'

const ThemeToggle = () => {
  const { darkMode, toggleDarkMode } = useDataStore()

  return (
    <motion.button
      onClick={toggleDarkMode}
      className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      whileHover={{ scale: 1.1, rotate: 15 }}
      whileTap={{ scale: 0.9 }}
      aria-label="Toggle theme"
    >
      {darkMode ? <Sun size={20} /> : <Moon size={20} />}
    </motion.button>
  )
}

export default ThemeToggle

