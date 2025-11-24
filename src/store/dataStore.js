import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

const useDataStore = create(
  persist(
    (set) => ({
      // Data state
      csvData: null,
      columns: [],
      filename: '',
      rowCount: 0,
      
      // UI state
      currentView: 'upload', // 'upload', 'table', 'chart'
      darkMode: false,
      
      // Table state
      currentPage: 1,
      rowsPerPage: 50,
      searchQuery: '',
      pinnedColumns: [],
      editedData: null,
      
      // Chart state
      chartType: 'bar',
      xColumn: '',
      yColumns: [],
      chartTitle: '',
      
      // Actions
      setCSVData: (data) => {
        const columns = data.length > 0 ? Object.keys(data[0]) : []
        set({
          csvData: data,
          columns,
          rowCount: data.length,
          editedData: data,
          currentPage: 1,
          searchQuery: ''
        })
      },
      
      setFilename: (name) => set({ filename: name }),
      
      setCurrentView: (view) => set({ currentView: view }),
      
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
      
      setCurrentPage: (page) => set({ currentPage: page }),
      
      setRowsPerPage: (rows) => set({ rowsPerPage: rows }),
      
      setSearchQuery: (query) => set({ searchQuery: query, currentPage: 1 }),
      
      togglePinColumn: (column) =>
        set((state) => ({
          pinnedColumns: state.pinnedColumns.includes(column)
            ? state.pinnedColumns.filter((c) => c !== column)
            : [...state.pinnedColumns, column]
        })),
      
      updateCell: (rowIndex, column, value) =>
        set((state) => {
          const newData = [...(state.editedData || state.csvData)]
          newData[rowIndex] = { ...newData[rowIndex], [column]: value }
          return { editedData: newData }
        }),
      
      setChartConfig: (type, xColumn, yColumns, title) =>
        set({ chartType: type, xColumn, yColumns, chartTitle: title }),
      
      resetData: () =>
        set({
          csvData: null,
          columns: [],
          filename: '',
          rowCount: 0,
          editedData: null,
          currentPage: 1,
          searchQuery: '',
          pinnedColumns: []
        })
    }),
    {
      name: 'csv-vision-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        darkMode: state.darkMode,
        currentView: state.currentView,
        rowsPerPage: state.rowsPerPage
      })
    }
  )
)

export default useDataStore

