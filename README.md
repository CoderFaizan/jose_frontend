# AdminPro Dashboard

A beautiful, premium admin dashboard built with React, Vite, Chakra UI, and Recharts.

## Features

✨ **Modern Design**: Clean, professional interface with premium styling
📱 **Responsive**: Fully responsive design that works on all devices
📊 **Data Visualization**: Interactive charts and graphs using Recharts
🎨 **UI Components**: Built with Chakra UI for consistency and accessibility
🔍 **Search & Navigation**: Intuitive sidebar navigation and search functionality
📋 **Data Tables**: Professional data tables with sorting and filtering
🔔 **Notifications**: Real-time notification system
👤 **User Management**: User profile and authentication features

## Tech Stack

- **React 19** - Modern React with hooks and concurrent features
- **Vite** - Fast build tool and development server
- **Chakra UI** - Component library for consistent design
- **Recharts** - Chart library for data visualization
- **React Icons** - Icon library for UI elements
- **Framer Motion** - Animation library for smooth transitions

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository
2. Navigate to the project directory
3. Install dependencies:
   ```bash
   npm install
   ```

### Development

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── Sidebar.jsx          # Navigation sidebar
│   ├── Header.jsx           # Top header with search and notifications
│   ├── DashboardContent.jsx # Main dashboard content
│   ├── StatsCard.jsx        # Statistics cards component
│   ├── RevenueChart.jsx     # Revenue visualization chart
│   ├── UserActivityChart.jsx # User activity bar chart
│   └── RecentOrders.jsx     # Orders data table
├── App.jsx                  # Main application component
├── main.jsx                 # Application entry point
└── index.css               # Global styles
```

## Features Overview

### Dashboard Sections

1. **Statistics Cards**: Key metrics with trend indicators
2. **Revenue Chart**: Monthly revenue vs target visualization
3. **User Activity Chart**: Daily active and new user statistics
4. **Recent Orders Table**: Latest orders with customer details

### Navigation

- **Sidebar**: Collapsible navigation with menu items
- **Header**: Search bar, notifications, and user profile
- **Mobile Responsive**: Drawer navigation for mobile devices

### Styling

- Custom Chakra UI theme with brand colors
- Inter font family for modern typography
- Smooth animations and transitions
- Professional color scheme and gradients

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run linting: `npm run lint`
5. Submit a pull request

## License

This project is licensed under the MIT License.
