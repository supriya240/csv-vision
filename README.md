# CSV Vision - Premium CSV Analyzer

A modern, premium React application for analyzing CSV files, previewing data, and visualizing trends. Built with React, Vite, Tailwind CSS, and Recharts.

## Features

### 🚀 Core Functionality

- **Upload & File Handling**
  - Drag-and-drop CSV upload
  - File picker button
  - File validation (type and size < 10 MB)
  - Non-blocking parsing with PapaParse workers
  - Demo dataset for instant testing

- **Data Table View**
  - Responsive, clean table design
  - Pagination (25, 50, 100, 200 rows per page)
  - Sticky headers and alternate row colors
  - Column type detection (Numeric, Text, Date) with badges
  - Inline cell editing with double-click
  - Export modified CSV
  - Bookmark/pin columns for quick navigation
  - Quick search across all columns
  - Row hover animations

- **Chart Builder**
  - Multiple chart types: Bar, Line, Pie
  - Select X and Y columns
  - Support for multiple Y columns
  - Custom chart titles
  - Export charts as PNG or SVG
  - Animated chart rendering

- **Insights Panel**
  - Column statistics (mean, median, min, max, std dev)
  - Missing value detection
  - Correlation matrix preview
  - Anomaly detection and insights
  - Summary cards for quick overview

### 🎨 UI/UX Features

- **Premium Design**
  - Modern gradient backgrounds
  - Smooth animations with Framer Motion
  - Rounded corners and soft shadows
  - Premium color palette (Indigo/Violet theme)

- **Theme Support**
  - Dark/Light mode toggle
  - Theme preference persisted in localStorage
  - Smooth theme transitions

- **Responsive Design**
  - Fully responsive for all devices
  - Mobile-friendly navigation
  - Adaptive layouts

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **PapaParse** - CSV parsing
- **Recharts** - Chart library
- **Framer Motion** - Animations
- **Lucide React** - Icons
- **React Hot Toast** - Notifications
- **html-to-image** - Chart export
- **file-saver** - File downloads

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd csv-vision
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:3000`

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Usage

1. **Upload CSV**: Use drag-and-drop or click "Choose File" to upload a CSV file
2. **Try Demo**: Click "Try Demo Dataset" to load sample data instantly
3. **View Table**: Explore your data in the table view with pagination and search
4. **Edit Cells**: Double-click any cell to edit inline
5. **Pin Columns**: Click the star icon on column headers to pin important columns
6. **Create Charts**: Navigate to Chart Builder and configure your visualization
7. **Export**: Export charts as PNG/SVG or download modified CSV

## Project Structure

```
src/
├── components/
│   ├── Navbar.jsx          # Navigation bar with theme toggle
│   ├── FileUpload.jsx      # CSV upload with drag-and-drop
│   ├── DataTable.jsx       # Data table with editing and search
│   ├── ChartBuilder.jsx    # Chart creation and export
│   ├── SummaryPanel.jsx    # Statistics and insights
│   └── ThemeToggle.jsx     # Theme switcher component
├── store/
│   └── dataStore.js        # Zustand store for global state
├── utils/
│   ├── parseCSV.js         # CSV parsing utilities
│   ├── computeStats.js     # Statistics computation
│   └── exportChart.js      # Chart export utilities
├── App.jsx                 # Main application component
├── main.jsx                # Application entry point
└── index.css               # Global styles
```

## Features in Detail

### Column Type Detection
Automatically detects numeric, date, and text columns with visual badges.

### Inline Editing
Double-click any cell to edit. Press Enter to save, Escape to cancel.

### Pinned Columns
Star columns to keep them visible at the left side of the table for easy reference.

### Chart Export
Export your visualizations as high-quality PNG or SVG files.

### Persistent Settings
Your theme preference and last view are saved in localStorage.

## License

MIT

## Author

Built by Supriya | CSV Vision

