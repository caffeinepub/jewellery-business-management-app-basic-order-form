# Jewellery Business Management App - Version 16 Restoration

## Overview
A comprehensive jewellery business management application with multi-user employee management system, step-by-step order creation wizard, enhanced dashboard for order management, repair tracking functionality, and CSV export capabilities. The app features a stable dark-gold/black theme with Internet Identity authentication and basic employee management without role simulation or promotion features.

## Core Features

### Authentication & Employee Management
- Internet Identity login integration
- Multi-user system with basic employee management
- Admin (first caller) can add employees
- Employee management interface for admin to add new employees
- Each employee can log in individually with their Internet Identity
- Basic access control without role simulation or promotion functionality

### Employee Management
- Add Employee functionality accessible to admin
- Employee registration form with fields:
  - Employee Name (text input)
  - Internet Identity Principal assignment
- List of all employees with their status
- Basic employee management interface integrated into admin dashboard
- No role simulation or promote-to-admin functionality

### Step-by-Step Order Creation Wizard

**Step 1: Basic Details**
- Date field (default to current date)
- Auto-generated Bill Number (sequential using getNextOrderId)
- Customer Name (text input)
- Phone Number (text input)
- Material dropdown (Gold, Silver, Other)
- Item (text input)
- Order Type dropdown (New Order, Exchange Order, New Readymade, Exchange Readymade)
- Next button to proceed to Step 2

**Step 2: Weight Details**
- Exchange Weight (numeric input)
- Deduct Weight (numeric input)
- Added Weight (numeric input)
- Total Weight (auto-calculated: Exchange Weight - Deduct Weight + Added Weight)
- Next and Back buttons with progress indicator

**Step 3: Amount Details**
- Rate per gram (numeric input)
- Material Cost (numeric input)
- Making Charge (numeric input)
- Other Charge (numeric input)
- Total Cost (auto-calculated: Material Cost + Making Charge + Other Charge)
- Next and Back buttons with progress indicator

**Step 4: Completion Details**
- Delivery Date (date picker)
- Assign To dropdown (populated with all employee names from employee management system)
- Status dropdown (Pending, In Progress, Completed, Delivered)
- Remarks (text area)
- Submit and Back buttons with progress indicator

### Dashboard with Search and Filters

**Statistics Cards**
- Display key metrics: Total Orders, Pending Orders, In Progress Orders, Completed Orders, Delivered Orders
- Visual cards with counts for each status category

**Dashboard Menu Bar**
- "+Create New Order" button positioned in a consistent and accessible location
- "Employee Management" button for adding and managing employees
- "Repairing" button that expands to show "Add Repair" and "Show Repair List" options
- "Search" button that opens a modal with search and filter options
- "View All Orders" button that shows all orders
- "Download Orders" button that opens a date range selection modal for CSV export

**Search Modal**
- Triggered by clicking the "Search" button in the dashboard menu bar
- Contains the following search and filter options:
  - Search by customer name or bill number (combined search field)
  - Search by phone number
  - Filter by status dropdown (All, Pending, In Progress, Completed, Delivered)
  - Filter by assigned employee (dropdown with all employee names)
  - Date range picker for filtering orders
  - Clear filters option
- Modal design matches the dark-gold theme

**Orders Management Table**
- Display all orders in the system
- Columns: Bill No., Customer Name, Material, Order Type, Date, Assign To, Status, Total Cost
- Default sorting by date (newest first)
- Sort functionality for all columns
- Click on order row to view detailed information

**Order Management Actions**
- Edit button for each order with full edit access
- Delete button for each order with confirmation dialog
- Detailed order view modal with organized sections:
  - Basic Info: Date, Bill No., Customer Name, Phone, Material, Item, Order Type
  - Weight Info: Exchange Weight, Deduct Weight, Added Weight, Total Weight
  - Amount Info: Rate/gm, Material Cost, Making Charge, Other Charge, Total Cost
  - Delivery Info: Delivery Date, Assign To, Status, Remarks

### Repairing Module

**Repairing Menu**
- "Repairing" button in the dashboard menu bar that expands to show two options:
  - "Add Repair" - opens a modal popup containing the repair form
  - "Show Repair List" - displays the list of repair entries in a styled table view

**Add Repair Modal**
- Modal popup triggered by "Add Repair" option
- Contains repair form with the following fields:
  - Date (date picker)
  - Material dropdown (Gold, Silver, Other)
  - Item (text input)
  - Charges (numeric input)
  - Assign To dropdown (populated with employee names)
  - Delivery Date (date picker)
  - Status dropdown (Pending, Delivered)
- Save Repair Entry button to submit the form
- Confirmation message display after successful submission ("Repair details saved successfully")
- Modal can be closed after submission or cancelled

**Show Repair List**
- Display all repair entries in the system
- Styled table format within the dashboard view
- Triggered by "Show Repair List" option
- Columns: Date, Material, Item, Charges, Assign To, Delivery Date, Status
- Scrollable list with dark-gold styling matching the app theme
- Dynamically updates when new repair entries are added
- Proper state management for toggling between form and list views

### CSV Export Functionality (Download Orders)

**Download Orders Feature**
- "Download Orders" button in the dashboard menu bar positioned next to existing options
- When clicked, opens a modal with date range selection
- Modal contains:
  - Start Date (date picker)
  - End Date (date picker)
  - Submit button to generate CSV
  - Cancel button to close modal
- After date range submission, fetch orders from backend within the specified date range
- Generate CSV file containing order details with columns: Bill No, Customer Name, Phone, Material, Item, Order Type, Exchange Weight, Deduct Weight, Added Weight, Total Weight, Rate per gram, Material Cost, Making Charge, Other Charge, Total Cost, Delivery Date, Assign To, Status, Remarks
- Automatically trigger CSV file download to user's local machine using browser file APIs
- Modal maintains dark-gold visual styling consistent with app theme

### Branding & Layout
- Header with jewellery business branding
- Footer with minimal styling and spacing only (no text content or branding)
- Stable dark-gold/black theme with consistent styling
- Dark background styling across all UI elements with high contrast for readability
- Golden gradient buttons and gold text accents throughout the interface
- Dark mode aesthetic with premium gold styling on dark background
- Fully responsive layout optimized for desktop and mobile
- Lightweight and fast-loading interface

## Backend Requirements

### Data Storage
The backend must store:
- Employee data with Internet Identity principals and names
- Order data with all attributes including assigned employee information
- Repair records with assigned employee information
- User profiles with basic admin identification (first caller)
- OrderStatistics for dashboard metrics
- Sequential bill number generation using getNextOrderId

### Backend Operations
- Employee management functions (add employee, get all employees, get employee by principal)
- Auto-generate sequential bill numbers starting from 1
- Store and retrieve complete order data with employee assignments
- Store and retrieve repair records with employee assignments
- Support filtering and searching across all data
- Filter orders by date range for CSV export functionality
- Calculate and store total weight and total cost automatically
- Update existing orders with full edit capabilities
- Delete orders from storage with confirmation
- Provide order statistics for dashboard cards
- Internet Identity authentication integration with multi-user support
- First caller becomes admin, subsequent users become employees when added by admin

## User Interface
- Stable dark-gold/black theme with consistent styling throughout the application
- Dark background styling ensuring consistent dark backgrounds across all components
- Golden gradient buttons and gold accent highlights throughout all components on dark background
- High contrast text and UI elements for accessibility and readability on dark background
- Employee management interface for admin users
- Step-by-step wizard with employee assignment dropdown
- Enhanced dashboard with statistics cards and comprehensive table views
- Dashboard menu bar with all core functionality buttons
- Modal-based detailed order view with organized sections
- Form validation for required fields with employee assignment validation
- Confirmation dialogs for delete operations
- Fully responsive design for desktop and mobile
- Fast-loading and lightweight interface
- Clear visual feedback for auto-calculated fields
- Dynamic updates reflecting backend changes
- Accessible design with proper contrast ratios for all UI components on dark background
- Footer contains no text content, maintaining only aesthetic spacing and styling
- App content language: English
