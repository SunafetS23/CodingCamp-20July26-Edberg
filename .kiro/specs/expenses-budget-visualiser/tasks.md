# Implementation Plan: Expenses & Budget Visualiser

## Overview

This implementation plan breaks down the Expenses & Budget Visualiser into discrete, executable tasks. The application is a client-side web application built with vanilla HTML, CSS, and JavaScript, using Chart.js for visualization and Local Storage for persistence. The implementation follows a phase-by-phase approach, building from core structure through visualization, budget tracking, polish, and testing.

## Tasks

- [x] 1. Set up project structure and HTML foundation
  - Create `index.html` with complete semantic HTML structure including all components (header, budget panel, expense form, visualization panel, monthly summary, expense list, footer)
  - Add meta tags for viewport and charset
  - Link Chart.js v4.4.0 from CDN with defer attribute
  - Link CSS file (`css/style.css`) and JavaScript file (`js/app.js`)
  - Include all form inputs with proper IDs, labels, and accessibility attributes
  - _Requirements: 11.1, 11.2_

- [x] 2. Implement CSS styling system
  - [x] 2.1 Create CSS variables and theme system foundation
    - Define CSS custom properties for light theme (colors, spacing, typography) in `:root`
    - Define dark theme overrides in `[data-theme="dark"]` selector
    - Implement base reset and box-sizing rules
    - _Requirements: 6.2, 10.1, 10.2_
  
  - [x] 2.2 Style layout components and panels
    - Style header with theme toggle button
    - Style budget panel with input group and stats display
    - Style expense form with form groups and validation states
    - Style visualization panel and chart container
    - Style monthly summary panel with stats grid
    - Style expense list with item cards and delete buttons
    - Style footer
    - _Requirements: 10.3, 10.4_
  
  - [x] 2.3 Implement responsive design breakpoints
    - Add mobile styles (320px-768px) with single-column layout
    - Add tablet styles (769px-1200px) with two-column grid
    - Add desktop styles (1201px+) with optimized spacing
    - Ensure all components adapt fluidly across viewport widths
    - _Requirements: 9.5_

- [x] 3. Implement JavaScript state management and storage modules
  - [x] 3.1 Create state manager module with central AppState object
    - Define `AppState` object with expenses array, budget, theme, and chartInstance properties
    - Implement UUID generation function for expense IDs
    - Implement expense data validation function
    - _Requirements: 11.3, 11.4_
  
  - [x] 3.2 Implement storage module for Local Storage persistence
    - Create `Storage` object with KEYS constants
    - Implement `saveExpenses()` and `loadExpenses()` with JSON serialization
    - Implement `saveBudget()` and `loadBudget()` with validation
    - Implement `saveTheme()` and `loadTheme()` with fallback to 'light'
    - Implement `clearAll()` for testing/reset scenarios
    - Add error handling for quota exceeded and disabled storage
    - _Requirements: 7.1, 7.2, 7.3, 7.4_
  
  - [ ]* 3.3 Write property test for expense creation validity
    - **Property 1: Expense Creation Validity**
    - **Validates: Requirements 1.1**
  
  - [ ]* 3.4 Write property test for empty description rejection
    - **Property 2: Empty Description Rejection**
    - **Validates: Requirements 1.2**
  
  - [ ]* 3.5 Write property test for non-positive amount rejection
    - **Property 3: Non-Positive Amount Rejection**
    - **Validates: Requirements 1.3, 3.2**

- [x] 4. Checkpoint - Verify data layer foundation
  - Ensure storage module can save and retrieve expenses correctly
  - Verify state validation functions reject invalid inputs
  - Ask the user if questions arise

- [ ] 5. Implement expense management functionality
  - [ ] 5.1 Create addExpense state mutation function
    - Validate expense data (description, amount, category, date)
    - Generate UUID and timestamp for new expense
    - Add expense to AppState.expenses array
    - Persist to Local Storage via Storage.saveExpenses()
    - Return created expense object
    - _Requirements: 1.1, 1.5_
  
  - [ ] 5.2 Create removeExpense state mutation function
    - Find expense by ID in AppState.expenses
    - Remove from array
    - Persist updated array to Local Storage
    - Return success status
    - _Requirements: 2.3_
  
  - [ ]* 5.3 Write property test for expense persistence round-trip
    - **Property 4: Expense Persistence Round-Trip**
    - **Validates: Requirements 1.5, 7.1**
  
  - [ ]* 5.4 Write property test for expense deletion completeness
    - **Property 7: Expense Deletion Completeness**
    - **Validates: Requirements 2.3**

- [ ] 6. Implement budget management functionality
  - [ ] 6.1 Create setBudget state mutation function
    - Validate budget amount (positive number)
    - Update AppState.budget
    - Persist to Local Storage via Storage.saveBudget()
    - Trigger UI update for budget display
    - _Requirements: 3.1, 3.6_
  
  - [ ] 6.2 Implement budget calculation functions
    - Implement `getTotalSpent()` to sum current month expenses
    - Implement `getRemainingBudget()` to calculate budget minus spent
    - Implement `getMonthlyExpenses()` to filter expenses by current month
    - _Requirements: 3.3, 3.4_
  
  - [ ]* 6.3 Write property test for budget persistence round-trip
    - **Property 8: Budget Persistence Round-Trip**
    - **Validates: Requirements 3.1, 3.6, 7.2**
  
  - [ ]* 6.4 Write property test for monthly expense total calculation
    - **Property 9: Monthly Expense Total Calculation**
    - **Validates: Requirements 3.3, 5.1**
  
  - [ ]* 6.5 Write property test for remaining budget calculation
    - **Property 10: Remaining Budget Calculation**
    - **Validates: Requirements 3.4**
  
  - [ ]* 6.6 Write property test for budget exceeded warning
    - **Property 11: Budget Exceeded Warning**
    - **Validates: Requirements 3.5**

- [ ] 7. Checkpoint - Verify core business logic
  - Test adding and removing expenses manually in browser
  - Test budget setting and calculation accuracy
  - Verify Local Storage persistence across page reloads
  - Ask the user if questions arise

- [ ] 8. Implement category analysis and monthly summary functions
  - [ ] 8.1 Create getCategoryTotals computed function
    - Aggregate expenses by category for current month
    - Return object mapping category names to total amounts
    - Include all predefined categories (Food, Transport, Entertainment, Utilities, Healthcare, Shopping, Other)
    - _Requirements: 4.2_
  
  - [ ] 8.2 Create monthly summary computed functions
    - Implement `getExpenseCount()` to count current month expenses
    - Implement `getTopCategory()` to identify category with highest spending
    - Handle tie-breaking alphabetically for equal top categories
    - _Requirements: 5.2, 5.3_
  
  - [ ]* 8.3 Write property test for category percentage calculation
    - **Property 12: Category Percentage Calculation**
    - **Validates: Requirements 4.2**
  
  - [ ]* 8.4 Write property test for monthly expense count
    - **Property 13: Monthly Expense Count**
    - **Validates: Requirements 5.2**
  
  - [ ]* 8.5 Write property test for top category identification
    - **Property 14: Top Category Identification**
    - **Validates: Requirements 5.3**
  
  - [ ]* 8.6 Write property test for monthly expense filtering
    - **Property 15: Monthly Expense Filtering**
    - **Validates: Requirements 5.5**

- [ ] 9. Implement UI module for rendering and updates
  - [ ] 9.1 Create expense list rendering functions
    - Implement `renderExpenseList()` to generate expense item DOM elements
    - Display description, amount (formatted as currency), category, and date
    - Add delete button with data-expense-id attribute for each item
    - Use document fragment for batch DOM insertion
    - Show empty state message when no expenses exist
    - _Requirements: 2.1, 2.2, 2.5, 8.1_
  
  - [ ] 9.2 Create budget display update functions
    - Implement `updateBudgetDisplay()` to show budget, spent, and remaining amounts
    - Format all amounts as currency with $ prefix and 2 decimal places
    - Apply warning CSS class to remaining amount when budget exceeded
    - _Requirements: 3.3, 3.4, 3.5_
  
  - [ ] 9.3 Create monthly summary rendering function
    - Implement `renderMonthlySummary()` to display total expenses, expense count, and top category
    - Format total as currency
    - Display "--" for top category when no expenses exist
    - _Requirements: 5.1, 5.2, 5.3_
  
  - [ ]* 9.4 Write property test for expense list completeness and order
    - **Property 6: Expense List Completeness and Order**
    - **Validates: Requirements 2.1, 2.2**

- [ ] 10. Implement Chart.js visualization
  - [ ] 10.1 Create chart initialization function
    - Initialize Chart.js doughnut chart with chartConfig
    - Set up responsive options and maintain aspect ratio
    - Configure legend at bottom with proper theming
    - Configure tooltip to show amount and percentage
    - Store chart instance in AppState.chartInstance
    - _Requirements: 4.1, 4.4_
  
  - [ ] 10.2 Implement chart update function
    - Implement `updateChart()` to refresh chart data from getCategoryTotals()
    - Filter out categories with zero spending
    - Update chart labels, data, and background colors
    - Show empty chart message when no data exists
    - Use Chart.js `.update('active')` for smooth animations
    - _Requirements: 4.3, 4.5_
  
  - [ ] 10.3 Implement chart theme switching
    - Create `updateChartTheme()` to apply theme colors to chart
    - Update legend label colors, grid colors, and tick colors
    - Use theme-appropriate category colors
    - Call chart.update() to re-render with new theme
    - _Requirements: 6.2_

- [ ] 11. Implement theme system
  - [ ] 11.1 Create theme management functions
    - Implement `setTheme(theme)` to update AppState.theme, DOM data-theme attribute, and storage
    - Implement `toggleTheme()` to switch between 'light' and 'dark'
    - Update theme toggle button icon (moon/sun) based on current theme
    - Trigger chart theme update when theme changes
    - _Requirements: 6.1, 6.3_
  
  - [ ]* 11.2 Write property test for theme toggle idempotence
    - **Property 16: Theme Toggle Idempotence**
    - **Validates: Requirements 6.1**
  
  - [ ]* 11.3 Write property test for theme persistence round-trip
    - **Property 17: Theme Persistence Round-Trip**
    - **Validates: Requirements 6.3, 6.4, 7.3**

- [ ] 12. Implement event handling module
  - [ ] 12.1 Create expense form submission handler
    - Add submit event listener to `#add-expense-form`
    - Prevent default form submission
    - Extract form data (description, amount, category, date)
    - Call addExpense() with form data
    - Clear form on success via `clearExpenseForm()`
    - Show error message on validation failure via `showFormError()`
    - Trigger UI updates for expense list, budget display, chart, and monthly summary
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.6, 8.1_
  
  - [ ] 12.2 Create budget setting handler
    - Add click event listener to `#budget-set-btn`
    - Extract budget amount from `#budget-input`
    - Call setBudget() with entered amount
    - Clear budget input field
    - Show error message if amount is invalid
    - _Requirements: 3.1, 3.2_
  
  - [ ] 12.3 Create theme toggle handler
    - Add click event listener to `#theme-toggle`
    - Call toggleTheme() on click
    - _Requirements: 6.1_
  
  - [ ] 12.4 Create delete expense handler with event delegation
    - Add click event listener to `#expense-list` container
    - Use event delegation to handle clicks on `.delete-btn`
    - Extract expense ID from `data-expense-id` attribute
    - Call removeExpense() with expense ID
    - Trigger UI updates for all affected components
    - _Requirements: 2.3, 2.4_
  
  - [ ]* 12.5 Write property test for form clearing after addition
    - **Property 5: Form Clearing After Addition**
    - **Validates: Requirements 1.6**

- [ ] 13. Checkpoint - Verify complete user interaction flow
  - Test adding expenses through form with validation
  - Test deleting expenses and UI updates
  - Test budget setting and warning display
  - Test theme toggle and persistence
  - Ask the user if questions arise

- [ ] 14. Implement application initialization
  - [ ] 14.1 Create data loading function
    - Implement `loadPersistedData()` to retrieve expenses, budget, and theme from Local Storage
    - Use Storage module functions (loadExpenses, loadBudget, loadTheme)
    - Handle corrupted data gracefully and initialize empty state
    - Apply loaded theme to DOM immediately
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_
  
  - [ ] 14.2 Create app initialization function
    - Implement `App.init()` to orchestrate startup sequence
    - Load persisted data first
    - Populate AppState with loaded data
    - Render all UI components (expense list, budget display, monthly summary, chart)
    - Set up all event listeners via Events.init()
    - Initialize Chart.js instance
    - _Requirements: 8.2_
  
  - [ ] 14.3 Add DOMContentLoaded event listener
    - Call App.init() when DOM is ready
    - Ensure Chart.js is loaded before initializing chart
  
  - [ ]* 14.4 Write property test for corrupted data graceful handling
    - **Property 18: Corrupted Data Graceful Handling**
    - **Validates: Requirements 7.4**

- [ ] 15. Implement error handling and validation
  - [ ] 15.1 Add form validation error display
    - Implement `showFormError(message)` to display inline error below form
    - Implement `hideFormError()` to clear error message
    - Clear error on next valid input attempt
    - _Requirements: 1.2, 1.3, 1.4_
  
  - [ ] 15.2 Add storage error handling
    - Implement `handleStorageError(error)` to display persistent warning banner
    - Log storage errors to console for debugging
    - Allow app to continue with in-memory state when storage fails
    - _Requirements: 7.4_
  
  - [ ] 15.3 Add chart loading error handling
    - Implement `handleChartError(error)` to display chart error message
    - Hide chart canvas and show text-based category breakdown as fallback
    - Log chart errors to console

- [ ] 16. Implement utility and helper functions
  - [ ] 16.1 Create date and currency formatting utilities
    - Implement `formatCurrency(amount)` to format numbers as $X.XX
    - Implement `formatDate(dateString)` to display dates in readable format
    - Implement `getCurrentMonthString()` to return current month in YYYY-MM format
    - Cache current month string for performance
    - _Requirements: 11.3, 11.4_
  
  - [ ] 16.2 Create empty state management utilities
    - Implement `showEmptyList()` and `hideEmptyList()` for expense list
    - Implement `showEmptyChart()` and `hideEmptyChart()` for visualization
    - Toggle visibility of empty state messages and content containers

- [ ] 17. Performance optimization
  - [ ] 17.1 Optimize DOM manipulation for expense list rendering
    - Use DocumentFragment for batch insertion of expense items
    - Clear existing list with single innerHTML assignment
    - Minimize reflows by grouping DOM reads and writes
    - _Requirements: 8.2, 8.3_
  
  - [ ] 17.2 Add visual feedback for user interactions
    - Add button disabled states during processing
    - Add loading indicators for chart rendering
    - Ensure all interactions provide feedback within 100ms
    - _Requirements: 8.1_

- [ ] 18. Final integration and polish
  - [ ] 18.1 Wire all components together
    - Ensure all state mutations trigger appropriate UI updates
    - Verify all form submissions persist data correctly
    - Verify chart updates synchronously with data changes
    - Test complete user workflows end-to-end
    - _Requirements: 1.6, 2.4, 4.3_
  
  - [ ] 18.2 Add code documentation and comments
    - Add JSDoc comments for all major functions
    - Add section comments for each module in app.js
    - Document complex logic (category aggregation, date filtering)
    - Add comments for browser compatibility considerations
    - _Requirements: 11.3, 11.4, 11.5_
  
  - [ ]* 18.3 Write integration tests for complete workflows
    - Test complete expense entry workflow (add → display → delete)
    - Test budget setting and exceeded warning flow
    - Test theme persistence across page reload
    - Test data corruption recovery scenario

- [ ] 19. Final checkpoint - Complete testing and verification
  - Run all property-based tests and verify 100% pass rate
  - Test in all supported browsers (Chrome 90+, Firefox 88+, Edge 90+, Safari 14+)
  - Test responsive behavior at 320px, 768px, 1024px, and 1920px viewports
  - Verify performance targets (<2s load, <100ms feedback, <200ms updates)
  - Verify Local Storage persistence across browser restarts
  - Test with large datasets (100+ expenses)
  - Ask the user if questions arise or if deployment is ready

## Notes

- Tasks marked with `*` are optional property-based test sub-tasks and can be skipped for faster MVP delivery
- Each task references specific requirements for traceability to acceptance criteria
- Checkpoints ensure incremental validation at critical milestones
- Property tests validate universal correctness properties from design document
- Implementation follows a bottom-up approach: data layer → business logic → UI → integration
- All code goes into single files: `css/style.css` and `js/app.js` as per requirements
- Chart.js is the only external dependency, loaded via CDN

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1", "2.1"] },
    { "id": 1, "tasks": ["2.2", "2.3", "3.1"] },
    { "id": 2, "tasks": ["3.2", "3.3", "3.4", "3.5"] },
    { "id": 3, "tasks": ["5.1", "5.2"] },
    { "id": 4, "tasks": ["5.3", "5.4", "6.1", "6.2"] },
    { "id": 5, "tasks": ["6.3", "6.4", "6.5", "6.6", "8.1", "8.2"] },
    { "id": 6, "tasks": ["8.3", "8.4", "8.5", "8.6", "9.1", "9.2", "9.3"] },
    { "id": 7, "tasks": ["9.4", "10.1"] },
    { "id": 8, "tasks": ["10.2", "10.3", "11.1"] },
    { "id": 9, "tasks": ["11.2", "11.3", "12.1", "12.2", "12.3", "12.4"] },
    { "id": 10, "tasks": ["12.5", "14.1"] },
    { "id": 11, "tasks": ["14.2", "14.3", "14.4", "15.1", "15.2", "15.3"] },
    { "id": 12, "tasks": ["16.1", "16.2", "17.1", "17.2"] },
    { "id": 13, "tasks": ["18.1", "18.2"] },
    { "id": 14, "tasks": ["18.3"] }
  ]
}
```
