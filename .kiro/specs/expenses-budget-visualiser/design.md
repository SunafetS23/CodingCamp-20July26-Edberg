# Design Document: Expenses & Budget Visualiser

## Overview

The Expenses & Budget Visualiser is a single-page web application built with vanilla HTML, CSS, and JavaScript that runs entirely in the browser. The application provides expense tracking, budget management, and spending visualization with no backend dependencies. All data persists to browser Local Storage, making it a zero-infrastructure solution that works offline after initial load.

**Core Design Principles:**
- **Client-side only**: No server, API, or database dependencies
- **Single-file architecture**: One HTML file, one CSS file in `css/` directory, one JavaScript file in `js/` directory
- **Progressive enhancement**: Core functionality works without JavaScript libraries
- **Data ownership**: All data stays on the user's device
- **Performance-first**: Fast load times (<2s) and responsive interactions (<200ms)

The application uses Chart.js ([usedatabrain.com](https://www.usedatabrain.com/blog/javascript-chart-libraries)) for visualization - a lightweight, MIT-licensed library with 10.4M weekly downloads that provides the needed chart types at ~92 kB gzipped.

## Architecture

### System Architecture

```
┌─────────────────────────────────────────────────┐
│              Browser Environment                │
│                                                 │
│  ┌──────────────────────────────────────────┐  │
│  │         index.html (Entry Point)         │  │
│  │                                          │  │
│  │  ┌────────────┐      ┌───────────────┐  │  │
│  │  │  css/      │      │  js/          │  │  │
│  │  │  style.css │◄─────┤  app.js       │  │  │
│  │  └────────────┘      │               │  │  │
│  │                      │  ┌──────────┐ │  │  │
│  │                      │  │ State    │ │  │  │
│  │                      │  │ Manager  │ │  │  │
│  │                      │  └────┬─────┘ │  │  │
│  │                      │       │       │  │  │
│  │                      │  ┌────▼─────┐ │  │  │
│  │  ┌────────────┐      │  │ Storage  │ │  │  │
│  │  │ Chart.js   │◄─────┤  │ Module   │ │  │  │
│  │  │ (CDN)      │      │  └────┬─────┘ │  │  │
│  │  └────────────┘      │       │       │  │  │
│  │                      │  ┌────▼─────┐ │  │  │
│  │                      │  │ UI       │ │  │  │
│  │                      │  │ Module   │ │  │  │
│  │                      │  └──────────┘ │  │  │
│  │                      └───────────────┘  │  │
│  └──────────────────────────────────────────┘  │
│                                                 │
│  ┌──────────────────────────────────────────┐  │
│  │         Browser Local Storage            │  │
│  │  {                                       │  │
│  │    expenses: [...],                      │  │
│  │    budget: 5000,                         │  │
│  │    theme: "light"                        │  │
│  │  }                                       │  │
│  └──────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
```

**Architecture Characteristics:**
- **Zero dependencies** (except Chart.js via CDN)
- **Synchronous data flow** (no async operations except Chart.js loading)
- **Event-driven updates** (user actions trigger state changes, state changes trigger UI updates)
- **Stateless UI** (UI is always derived from application state)

### Module Organization

The JavaScript file (`js/app.js`) is organized into five logical modules:

1. **State Manager**: Central state object and state mutation functions
2. **Storage Module**: Local Storage persistence and retrieval
3. **UI Module**: DOM manipulation and rendering
4. **Event Module**: Event listeners and handlers
5. **Initialization Module**: App bootstrap and startup

### Data Flow

```
User Action → Event Handler → State Update → Storage Persist → UI Re-render
                                                              ↓
                                                     Chart Update (if needed)
```

All state changes follow this unidirectional flow to ensure consistency between storage, state, and UI.

## Components and Interfaces

### HTML Structure

The application uses semantic HTML5 with clear component boundaries:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Expenses & Budget Visualiser</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body data-theme="light">
    <!-- Header Component -->
    <header class="app-header">
        <h1>Expenses & Budget Visualiser</h1>
        <button id="theme-toggle" aria-label="Toggle theme">
            <span class="theme-icon"></span>
        </button>
    </header>

    <!-- Main Container -->
    <main class="app-main">
        <!-- Budget Panel Component -->
        <section class="budget-panel">
            <div class="budget-input-group">
                <label for="budget-input">Monthly Budget:</label>
                <input type="number" id="budget-input" min="0" step="0.01" placeholder="0.00">
                <button id="budget-set-btn">Set Budget</button>
            </div>
            <div class="budget-display">
                <div class="budget-stat">
                    <span class="stat-label">Budget:</span>
                    <span id="budget-amount" class="stat-value">$0.00</span>
                </div>
                <div class="budget-stat">
                    <span class="stat-label">Spent:</span>
                    <span id="spent-amount" class="stat-value">$0.00</span>
                </div>
                <div class="budget-stat">
                    <span class="stat-label">Remaining:</span>
                    <span id="remaining-amount" class="stat-value warning">$0.00</span>
                </div>
            </div>
        </section>

        <!-- Expense Form Component -->
        <section class="expense-form">
            <h2>Add Expense</h2>
            <form id="add-expense-form">
                <div class="form-group">
                    <label for="expense-description">Description:</label>
                    <input type="text" id="expense-description" required placeholder="e.g., Grocery shopping">
                </div>
                <div class="form-group">
                    <label for="expense-amount">Amount:</label>
                    <input type="number" id="expense-amount" required min="0.01" step="0.01" placeholder="0.00">
                </div>
                <div class="form-group">
                    <label for="expense-category">Category:</label>
                    <select id="expense-category" required>
                        <option value="">-- Select Category --</option>
                        <option value="Food">Food</option>
                        <option value="Transport">Transport</option>
                        <option value="Entertainment">Entertainment</option>
                        <option value="Utilities">Utilities</option>
                        <option value="Healthcare">Healthcare</option>
                        <option value="Shopping">Shopping</option>
                        <option value="Other">Other</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="expense-date">Date:</label>
                    <input type="date" id="expense-date" required>
                </div>
                <button type="submit" class="btn-primary">Add Expense</button>
                <div id="form-error" class="error-message" style="display: none;"></div>
            </form>
        </section>

        <!-- Visualization Component -->
        <section class="visualization-panel">
            <h2>Spending Breakdown</h2>
            <div class="chart-container">
                <canvas id="spending-chart"></canvas>
            </div>
            <div id="empty-chart-message" class="empty-state" style="display: none;">
                No expenses to display. Add an expense to see your spending breakdown.
            </div>
        </section>

        <!-- Monthly Summary Component -->
        <section class="summary-panel">
            <h2>Monthly Summary</h2>
            <div class="summary-stats">
                <div class="summary-stat">
                    <span class="stat-label">Total Expenses:</span>
                    <span id="summary-total" class="stat-value">$0.00</span>
                </div>
                <div class="summary-stat">
                    <span class="stat-label">Expense Count:</span>
                    <span id="summary-count" class="stat-value">0</span>
                </div>
                <div class="summary-stat">
                    <span class="stat-label">Top Category:</span>
                    <span id="summary-top-category" class="stat-value">--</span>
                </div>
            </div>
        </section>

        <!-- Expense List Component -->
        <section class="expense-list-panel">
            <h2>Expense History</h2>
            <div id="expense-list" class="expense-list">
                <!-- Expense items will be inserted here -->
            </div>
            <div id="empty-list-message" class="empty-state" style="display: none;">
                No expenses recorded. Start by adding your first expense above.
            </div>
        </section>
    </main>

    <!-- Footer -->
    <footer class="app-footer">
        <p>All data is stored locally in your browser</p>
    </footer>

    <!-- External Dependencies -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
    <!-- Application Script -->
    <script src="js/app.js"></script>
</body>
</html>
```

**Component Responsibilities:**
- **Header**: App title and theme toggle
- **Budget Panel**: Budget input and spending summary display
- **Expense Form**: Add new expenses with validation
- **Visualization Panel**: Chart.js pie chart showing category breakdown
- **Monthly Summary**: Aggregated statistics for current month
- **Expense List**: Scrollable list of all expenses with delete buttons

### CSS Organization

The single CSS file (`css/style.css`) is organized into sections with clear comments:

```css
/* ===========================
   CSS Variables & Theme System
   =========================== */

:root {
    /* Light Theme Colors */
    --bg-primary: #ffffff;
    --bg-secondary: #f5f5f5;
    --text-primary: #333333;
    --text-secondary: #666666;
    --border-color: #dddddd;
    --accent-color: #4a90e2;
    --accent-hover: #357abd;
    --success-color: #4caf50;
    --warning-color: #ff9800;
    --danger-color: #f44336;
    
    /* Spacing */
    --spacing-xs: 0.5rem;
    --spacing-sm: 1rem;
    --spacing-md: 1.5rem;
    --spacing-lg: 2rem;
    --spacing-xl: 3rem;
    
    /* Typography */
    --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, sans-serif;
    --font-size-base: 16px;
    --font-size-sm: 14px;
    --font-size-lg: 18px;
    --font-size-xl: 24px;
    --line-height: 1.6;
}

[data-theme="dark"] {
    --bg-primary: #1e1e1e;
    --bg-secondary: #2d2d2d;
    --text-primary: #e0e0e0;
    --text-secondary: #b0b0b0;
    --border-color: #444444;
    --accent-color: #64b5f6;
    --accent-hover: #42a5f5;
}

/* ===========================
   Base & Reset
   =========================== */

/* Standard reset and box-sizing */

/* ===========================
   Layout Components
   =========================== */

/* Header, main, footer layout */

/* ===========================
   Panel Components
   =========================== */

/* Budget panel, form panel, etc. */

/* ===========================
   Form Elements
   =========================== */

/* Input, select, button styles */

/* ===========================
   Expense List
   =========================== */

/* List items and delete buttons */

/* ===========================
   Chart Container
   =========================== */

/* Chart.js canvas wrapper */

/* ===========================
   Utility Classes
   =========================== */

/* Empty states, error messages, warnings */

/* ===========================
   Responsive Design
   =========================== */

@media (max-width: 768px) {
    /* Mobile adjustments */
}

@media (min-width: 769px) and (max-width: 1200px) {
    /* Tablet adjustments */
}
```

**CSS Strategy:**
- **CSS Custom Properties** for theming (all colors, spacing, typography)
- **BEM-style naming** for clarity (e.g., `.budget-panel`, `.budget-stat`)
- **Mobile-first responsive design** with breakpoints at 768px and 1200px
- **Theme switching** via `[data-theme]` attribute on `<body>`

### JavaScript Module Interfaces

#### 1. State Manager Module

```javascript
// Central application state
const AppState = {
    expenses: [],        // Array of expense objects
    budget: 0,           // Monthly budget amount
    theme: 'light',      // Current theme ('light' or 'dark')
    chartInstance: null  // Chart.js instance reference
};

// State mutation functions
function addExpense(expense) { /* ... */ }
function removeExpense(expenseId) { /* ... */ }
function setBudget(amount) { /* ... */ }
function setTheme(theme) { /* ... */ }
function getMonthlyExpenses() { /* ... */ }
function getCategoryTotals() { /* ... */ }
function getTotalSpent() { /* ... */ }
function getRemainingBudget() { /* ... */ }
function getTopCategory() { /* ... */ }
```

**Interface Contract:**
- State is never mutated directly
- All mutations go through named functions
- Functions validate input and throw errors on invalid data
- Functions return success/failure status

#### 2. Storage Module

```javascript
// Local Storage interface
const Storage = {
    KEYS: {
        EXPENSES: 'expenses_data',
        BUDGET: 'budget_amount',
        THEME: 'theme_preference'
    },
    
    saveExpenses(expenses) { /* ... */ },
    loadExpenses() { /* ... */ },
    saveBudget(amount) { /* ... */ },
    loadBudget() { /* ... */ },
    saveTheme(theme) { /* ... */ },
    loadTheme() { /* ... */ },
    clearAll() { /* ... */ }  // For testing/reset
};
```

**Storage Strategy:**
- All data serialized as JSON strings
- Graceful handling of `localStorage.setItem()` quota errors
- Validation of loaded data (schema checking)
- Fallback to empty state on corrupted data
- Three separate keys to avoid serializing entire state on each change

**Storage Capacity Considerations:**
Based on research ([sitepoint.com](https://www.sitepoint.com/html5-local-storage-revisited/)), Local Storage provides 5-10MB per origin. For this application:
- Each expense record: ~200 bytes (description, amount, category, date, ID)
- 10,000 expenses: ~2MB
- Budget + theme: <1KB
- Total capacity is more than sufficient for typical use

#### 3. UI Module

```javascript
const UI = {
    // Rendering functions
    renderExpenseList() { /* ... */ },
    renderBudgetDisplay() { /* ... */ },
    renderMonthlySummary() { /* ... */ },
    renderChart() { /* ... */ },
    
    // UI updates
    updateBudgetDisplay() { /* ... */ },
    updateMonthlySummary() { /* ... */ },
    updateChart() { /* ... */ },
    updateTheme() { /* ... */ },
    
    // Form handling
    clearExpenseForm() { /* ... */ },
    showFormError(message) { /* ... */ },
    hideFormError() { /* ... */ },
    
    // Empty states
    showEmptyList() { /* ... */ },
    hideEmptyList() { /* ... */ },
    showEmptyChart() { /* ... */ },
    hideEmptyChart() { /* ... */ }
};
```

**UI Update Strategy:**
- All UI updates triggered by state changes
- No direct DOM manipulation outside UI module
- Visual feedback (button states, loading indicators) within 100ms
- Full re-renders complete within 200ms

#### 4. Event Module

```javascript
const Events = {
    // Setup all event listeners
    init() {
        setupExpenseFormListener();
        setupBudgetFormListener();
        setupThemeToggleListener();
        setupDeleteExpenseListeners();
    },
    
    // Individual listener setup
    setupExpenseFormListener() { /* ... */ },
    setupBudgetFormListener() { /* ... */ },
    setupThemeToggleListener() { /* ... */ },
    setupDeleteExpenseListeners() { /* ... */ }
};
```

**Event Handling Strategy:**
- Event delegation for dynamically created elements (delete buttons)
- Prevent default on form submissions
- Debouncing not needed (user actions are discrete, not continuous)

#### 5. Initialization Module

```javascript
const App = {
    init() {
        // 1. Load data from Local Storage
        loadPersistedData();
        
        // 2. Initialize state
        initializeState();
        
        // 3. Render initial UI
        UI.renderAll();
        
        // 4. Set up event listeners
        Events.init();
        
        // 5. Initialize Chart.js instance
        initializeChart();
    }
};

// Bootstrap on DOMContentLoaded
document.addEventListener('DOMContentLoaded', App.init);
```

## Data Models

### Expense Object Schema

```typescript
interface Expense {
    id: string;          // UUID v4 format (generated client-side)
    description: string; // User-provided description (max 200 chars)
    amount: number;      // Positive number, 2 decimal places
    category: string;    // One of predefined categories
    date: string;        // ISO 8601 date string (YYYY-MM-DD)
    createdAt: number;   // Unix timestamp (milliseconds)
}
```

**Example:**
```json
{
    "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "description": "Grocery shopping at Whole Foods",
    "amount": 87.43,
    "category": "Food",
    "date": "2025-01-15",
    "createdAt": 1705334400000
}
```

**Validation Rules:**
- `id`: Must be valid UUID v4 format
- `description`: Required, non-empty after trimming, max 200 characters
- `amount`: Required, positive number, max 2 decimal places
- `category`: Required, must be one of: `["Food", "Transport", "Entertainment", "Utilities", "Healthcare", "Shopping", "Other"]`
- `date`: Required, valid ISO 8601 date string, not in future
- `createdAt`: Auto-generated, cannot be set by user

### Budget Data Model

```typescript
interface Budget {
    amount: number;      // Positive number, 2 decimal places
    updatedAt: number;   // Unix timestamp of last update
}
```

**Storage Format:**
```json
{
    "amount": 5000.00,
    "updatedAt": 1705334400000
}
```

**Validation Rules:**
- `amount`: Must be positive number
- `updatedAt`: Auto-generated timestamp

### Theme Preference Model

```typescript
type Theme = 'light' | 'dark';
```

**Storage Format:**
```json
"light"
```

### Category Totals (Computed)

This is not stored but computed on-demand from expenses:

```typescript
interface CategoryTotals {
    [category: string]: number;  // Category name → total spent
}
```

**Example:**
```json
{
    "Food": 287.43,
    "Transport": 120.00,
    "Entertainment": 65.50,
    "Utilities": 0,
    "Healthcare": 0,
    "Shopping": 0,
    "Other": 0
}
```

### Monthly Summary (Computed)

```typescript
interface MonthlySummary {
    month: string;          // Format: "YYYY-MM"
    totalExpenses: number;  // Sum of all expenses in month
    expenseCount: number;   // Number of expense entries
    topCategory: string;    // Category with highest spending
    topCategoryAmount: number;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system - essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Before defining correctness properties, I need to analyze which acceptance criteria are suitable for property-based testing.


**Property Reflection:**

After analyzing the prework, I identified the following potential redundancies:
- Properties 1.5 and 7.1 both test expense persistence round-trips
- Properties 3.3 and 5.1 both test monthly total calculation
- Properties 3.6 and 7.2 both test budget persistence
- Properties 6.3 and 6.4 both test theme persistence
- Properties 7.2 and 7.3 test budget and theme loading (covered by persistence tests)

**Consolidated Properties:**
I will combine redundant properties into comprehensive single properties that provide unique validation value.

### Property 1: Expense Creation Validity

*For any* valid expense data (non-empty description, positive amount, valid category, valid date), creating an expense record SHALL produce a properly structured Expense object with a valid UUID, all original data preserved, and an auto-generated createdAt timestamp.

**Validates: Requirements 1.1**

### Property 2: Empty Description Rejection

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines) or empty string, attempting to create an expense with that description SHALL reject the operation and leave the expense list unchanged.

**Validates: Requirements 1.2**

### Property 3: Non-Positive Amount Rejection

*For any* non-positive number (zero, negative numbers, -0), attempting to create an expense or set a budget with that amount SHALL reject the operation and display an error.

**Validates: Requirements 1.3, 3.2**

### Property 4: Expense Persistence Round-Trip

*For any* valid expense, adding it to the application SHALL persist it to Local Storage such that retrieving expenses from storage contains an equivalent expense with the same id, description, amount, category, and date.

**Validates: Requirements 1.5, 7.1**

### Property 5: Form Clearing After Addition

*For any* valid expense data, after successfully adding the expense, the form input fields SHALL all be cleared (empty strings for text inputs, no selection for category).

**Validates: Requirements 1.6**

### Property 6: Expense List Completeness and Order

*For any* set of expenses, the displayed expense list SHALL contain all expenses ordered chronologically by date (oldest to newest), with each expense showing its description, amount, category, and date.

**Validates: Requirements 2.1, 2.2**

### Property 7: Expense Deletion Completeness

*For any* expense in the application and any expense ID, deleting that expense SHALL remove it from both the in-memory expense list and Local Storage such that subsequent retrievals do not contain an expense with that ID.

**Validates: Requirements 2.3**

### Property 8: Budget Persistence Round-Trip

*For any* positive budget amount, setting the budget SHALL persist it to Local Storage such that retrieving the budget (either immediately or after application reload) returns the same amount.

**Validates: Requirements 3.1, 3.6, 7.2**

### Property 9: Monthly Expense Total Calculation

*For any* set of expenses with various dates and any target month, calculating the monthly total SHALL equal the sum of amounts for all expenses where the expense date falls within that calendar month.

**Validates: Requirements 3.3, 5.1**

### Property 10: Remaining Budget Calculation

*For any* budget amount and any set of expenses, the remaining budget SHALL equal the budget minus the sum of all current month expenses.

**Validates: Requirements 3.4**


### Property 11: Budget Exceeded Warning

*For any* budget amount and set of current month expenses, when the sum of expense amounts exceeds the budget, the budget display SHALL include a warning indicator (CSS class or visual element).

**Validates: Requirements 3.5**

### Property 12: Category Percentage Calculation

*For any* set of expenses, the calculated percentage for each category SHALL equal (category total / grand total) × 100, and the sum of all category percentages SHALL equal 100% (within floating-point precision tolerance of 0.01%).

**Validates: Requirements 4.2**

### Property 13: Monthly Expense Count

*For any* set of expenses and target month, the expense count for that month SHALL equal the number of expenses where the expense date falls within that calendar month.

**Validates: Requirements 5.2**

### Property 14: Top Category Identification

*For any* set of expenses in a given month, the identified top spending category SHALL be the category with the maximum total amount, or the first alphabetically if there's a tie.

**Validates: Requirements 5.3**

### Property 15: Monthly Expense Filtering

*For any* set of expenses and target month (YYYY-MM), filtering expenses by that month SHALL return only expenses where the date field matches that year and month.

**Validates: Requirements 5.5**

### Property 16: Theme Toggle Idempotence

*For any* starting theme state ('light' or 'dark'), toggling the theme twice SHALL return the application to the original theme state.

**Validates: Requirements 6.1**

### Property 17: Theme Persistence Round-Trip

*For any* theme value ('light' or 'dark'), setting the theme SHALL persist it to Local Storage such that loading the theme preference (either immediately or after application reload) returns the same theme value.

**Validates: Requirements 6.3, 6.4, 7.3**

### Property 18: Corrupted Data Graceful Handling

*For any* invalid Local Storage data (invalid JSON, missing required fields, incorrect data types), attempting to load application state SHALL not throw an error and SHALL initialize with a valid empty state (empty expenses array, zero budget, default light theme).

**Validates: Requirements 7.4**

## Error Handling

### Error Categories

**1. Validation Errors** (User Input)
- Empty or whitespace-only descriptions
- Non-positive amounts
- Missing category selection
- Future dates
- Invalid date formats

**Response:** Display inline error message near the relevant form field. Error message clears on next valid input attempt.

**2. Storage Errors** (Browser API)
- `localStorage.setItem()` quota exceeded
- `localStorage` disabled by browser settings
- `localStorage` throws SecurityError (sandboxed iframe)

**Response:** Display persistent alert banner: "Unable to save data. Check browser storage settings or free up space." Application continues to work in-memory but warns user data won't persist.

**3. Data Corruption Errors** (Stored Data)
- Invalid JSON in `localStorage`
- Missing required fields in expense objects
- Type mismatches (string where number expected)
- Invalid UUIDs

**Response:** Log error to console, display one-time notification: "Stored data was corrupted and has been reset." Initialize with empty state.

**4. Chart Rendering Errors** (Chart.js)
- Chart.js fails to load from CDN
- Chart.js throws during initialization
- Invalid data passed to chart

**Response:** Display placeholder text: "Unable to load visualization. Check your internet connection and reload." Continue showing text-based summaries.

### Error Handling Implementation

```javascript
// Validation error helper
function showValidationError(fieldId, message) {
    const errorDiv = document.getElementById(`${fieldId}-error`);
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    
    // Clear error on next input
    document.getElementById(fieldId).addEventListener('input', () => {
        errorDiv.style.display = 'none';
    }, { once: true });
}

// Storage error helper
function handleStorageError(error) {
    console.error('Storage error:', error);
    showPersistentBanner(
        'warning',
        'Unable to save data. Changes will be lost on page reload.'
    );
}

// Data corruption handler
function handleCorruptData(key, error) {
    console.error(`Corrupt data in ${key}:`, error);
    showNotification(
        'Data corruption detected. Application has been reset to default state.',
        'warning'
    );
    Storage.clearAll();
    return getDefaultState();
}

// Chart error handler
function handleChartError(error) {
    console.error('Chart error:', error);
    document.getElementById('spending-chart').style.display = 'none';
    document.getElementById('chart-error-message').style.display = 'block';
}
```

## Testing Strategy


### Overview

The testing strategy employs a dual approach:
- **Property-based tests** verify universal properties across randomized inputs using fast-check
- **Example-based unit tests** verify specific scenarios, edge cases, and integration points

### Property-Based Testing

**Library:** fast-check ([npmjs.com/package/fast-check](https://www.npmjs.com/package/fast-check))
- Industry standard for JavaScript property-based testing
- Excellent generator library for common types
- Built-in shrinking for minimal counterexamples

**Configuration:**
- Minimum 100 iterations per property test
- Each test file references its design property in a comment
- Tag format: `// Feature: expenses-budget-visualiser, Property {N}: {property title}`

**Test Organization:**
```
tests/
  properties/
    expense-creation.test.js       # Properties 1-3
    expense-persistence.test.js    # Properties 4, 7, 8
    expense-display.test.js        # Properties 5, 6
    budget-calculations.test.js    # Properties 9-11
    category-analysis.test.js      # Properties 12-14
    expense-filtering.test.js      # Property 15
    theme-management.test.js       # Properties 16-17
    data-corruption.test.js        # Property 18
  unit/
    validation.test.js             # Specific validation cases
    storage.test.js                # Storage mock tests
    ui-rendering.test.js           # UI component tests
  integration/
    app-initialization.test.js     # Full app startup
    user-workflows.test.js         # Complete user scenarios
```

**Custom Generators:**

```javascript
// Fast-check generators for domain types
const expenseDescriptionArb = fc.string({ minLength: 1, maxLength: 200 })
    .filter(s => s.trim().length > 0);

const positiveAmountArb = fc.double({ min: 0.01, max: 999999.99, noNaN: true })
    .map(n => Math.round(n * 100) / 100); // 2 decimal places

const categoryArb = fc.constantFrom(
    'Food', 'Transport', 'Entertainment', 
    'Utilities', 'Healthcare', 'Shopping', 'Other'
);

const validDateArb = fc.date({ max: new Date() })
    .map(d => d.toISOString().split('T')[0]); // YYYY-MM-DD

const expenseArb = fc.record({
    description: expenseDescriptionArb,
    amount: positiveAmountArb,
    category: categoryArb,
    date: validDateArb
});

const whitespaceStringArb = fc.stringOf(fc.constantFrom(' ', '\t', '\n', '\r'));

const nonPositiveNumberArb = fc.oneof(
    fc.constant(0),
    fc.double({ max: -0.01, noNaN: true })
);
```

**Example Property Test:**

```javascript
// Feature: expenses-budget-visualiser, Property 4: Expense Persistence Round-Trip
describe('Property 4: Expense Persistence', () => {
    test('adding expense persists to storage with same data', () => {
        fc.assert(
            fc.property(expenseArb, (expenseData) => {
                // Setup: clear storage
                Storage.clearAll();
                
                // Act: add expense
                const expense = addExpense(expenseData);
                
                // Assert: retrieve from storage
                const stored = Storage.loadExpenses();
                const found = stored.find(e => e.id === expense.id);
                
                expect(found).toBeDefined();
                expect(found.description).toBe(expense.description);
                expect(found.amount).toBe(expense.amount);
                expect(found.category).toBe(expense.category);
                expect(found.date).toBe(expense.date);
            }),
            { numRuns: 100 }
        );
    });
});
```

### Unit Testing

**Library:** Jest (or Vitest for faster execution)

**Focus Areas:**
- Specific validation rules (empty category, future dates)
- Edge cases (expense with maximum description length)
- Storage mock interactions
- UI component rendering with known data
- Error message display

**Example Unit Test:**

```javascript
describe('Expense Validation', () => {
    test('rejects expense without category selection', () => {
        const invalidExpense = {
            description: 'Lunch',
            amount: 15.00,
            category: '',  // Empty category
            date: '2025-01-15'
        };
        
        expect(() => addExpense(invalidExpense)).toThrow('Category is required');
    });
    
    test('displays empty list message when no expenses exist', () => {
        AppState.expenses = [];
        UI.renderExpenseList();
        
        const emptyMessage = document.getElementById('empty-list-message');
        expect(emptyMessage.style.display).not.toBe('none');
    });
});
```

### Integration Testing

**Focus:** End-to-end user workflows without property-based testing

**Test Scenarios:**
1. **Complete expense entry workflow:** Open app → set budget → add multiple expenses → verify visualization updates → delete expense → verify updates
2. **Theme persistence workflow:** Change theme → reload page → verify theme persisted
3. **Budget exceeded workflow:** Set budget → add expenses exceeding budget → verify warning indicator
4. **Data corruption recovery:** Corrupt localStorage → reload app → verify empty state initialization
5. **Chart rendering:** Add expenses → verify Chart.js renders correctly → verify legend and labels

### Browser Compatibility Testing

**Manual Testing Matrix:**
- Chrome 90+ (Windows, macOS)
- Firefox 88+ (Windows, macOS)
- Edge 90+ (Windows)
- Safari 14+ (macOS, iOS)

**Responsive Testing Viewports:**
- Mobile: 320px, 375px, 414px
- Tablet: 768px, 834px
- Desktop: 1024px, 1440px, 1920px

**Automated Visual Regression:**
Use Playwright or Cypress for screenshot comparison across browsers and viewports.

### Performance Testing

**Metrics:**
- **Load time:** < 2 seconds (measure with Lighthouse)
- **Interaction responsiveness:** < 100ms visual feedback (measure with Performance Observer)
- **Render time:** < 200ms for list updates (measure with Performance.mark/measure)
- **Chart render:** < 500ms for Chart.js initialization

**Stress Testing:**
- Test with 1,000 expenses (verify list renders without lag)
- Test with 10,000 expenses (verify storage doesn't exceed quota)
- Test rapid expense additions (10 expenses in 1 second)

### Test Execution

```json
{
  "scripts": {
    "test": "jest",
    "test:properties": "jest tests/properties",
    "test:unit": "jest tests/unit",
    "test:integration": "jest tests/integration",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
  }
}
```

**Coverage Goals:**
- Property tests: 100% coverage of data transformation logic
- Unit tests: 90%+ coverage of remaining logic
- Integration tests: All critical user paths

## Theme System Implementation


### Theme Architecture

**Mechanism:** CSS Custom Properties + `data-theme` attribute on `<body>`

**Advantages:**
- No JavaScript-based style manipulation
- Instant theme switching (no reflow)
- Automatic cascade to all components
- Easy to extend with new themes

### Theme Implementation

**HTML:**
```html
<body data-theme="light">
    <!-- All content -->
</body>
```

**CSS:**
```css
/* Default (Light Theme) */
:root {
    --bg-primary: #ffffff;
    --bg-secondary: #f5f5f5;
    --text-primary: #333333;
    --text-secondary: #666666;
    --border-color: #dddddd;
    --accent-color: #4a90e2;
    --success-color: #4caf50;
    --warning-color: #ff9800;
    --danger-color: #f44336;
}

/* Dark Theme Override */
[data-theme="dark"] {
    --bg-primary: #1e1e1e;
    --bg-secondary: #2d2d2d;
    --text-primary: #e0e0e0;
    --text-secondary: #b0b0b0;
    --border-color: #444444;
    --accent-color: #64b5f6;
    --success-color: #66bb6a;
    --warning-color: #ffa726;
    --danger-color: #ef5350;
}

/* All components reference variables */
.budget-panel {
    background-color: var(--bg-secondary);
    color: var(--text-primary);
    border: 1px solid var(--border-color);
}
```

**JavaScript:**
```javascript
function toggleTheme() {
    const currentTheme = AppState.theme;
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    setTheme(newTheme);
}

function setTheme(theme) {
    // Validate theme
    if (!['light', 'dark'].includes(theme)) {
        throw new Error(`Invalid theme: ${theme}`);
    }
    
    // Update state
    AppState.theme = theme;
    
    // Update DOM
    document.body.setAttribute('data-theme', theme);
    
    // Update toggle button icon
    const icon = document.querySelector('.theme-icon');
    icon.textContent = theme === 'light' ? '🌙' : '☀️';
    
    // Persist to storage
    Storage.saveTheme(theme);
    
    // Update Chart.js theme (if chart exists)
    if (AppState.chartInstance) {
        updateChartTheme(theme);
    }
}

function updateChartTheme(theme) {
    const textColor = theme === 'light' ? '#333333' : '#e0e0e0';
    const gridColor = theme === 'light' ? '#dddddd' : '#444444';
    
    AppState.chartInstance.options.plugins.legend.labels.color = textColor;
    AppState.chartInstance.options.scales.y.grid.color = gridColor;
    AppState.chartInstance.options.scales.y.ticks.color = textColor;
    AppState.chartInstance.update();
}
```

### Accessibility Considerations

- Sufficient contrast ratios in both themes (WCAG AA minimum 4.5:1 for text)
- No color-only indicators (warning uses both color and icon)
- Theme toggle button has `aria-label`
- Theme preference persists across sessions

### Chart.js Theme Integration

Chart.js uses its own color configuration, so theme changes must update chart options:

```javascript
const chartColors = {
    light: {
        Food: '#FF6384',
        Transport: '#36A2EB',
        Entertainment: '#FFCE56',
        Utilities: '#4BC0C0',
        Healthcare: '#9966FF',
        Shopping: '#FF9F40',
        Other: '#C9CBCF'
    },
    dark: {
        Food: '#FF6384',
        Transport: '#64B5F6',
        Entertainment: '#FFD54F',
        Utilities: '#4DD0E1',
        Healthcare: '#BA68C8',
        Shopping: '#FFB74D',
        Other: '#90A4AE'
    }
};
```

## Event Handling and State Management

### State Management Pattern

**Centralized State Object:**
```javascript
const AppState = {
    expenses: [],
    budget: 0,
    theme: 'light',
    chartInstance: null
};
```

**Unidirectional Data Flow:**
```
Event → Handler → State Mutation → Storage → UI Update
```

**State Mutation Functions:**
All state changes go through named functions that:
1. Validate input
2. Update `AppState`
3. Persist to `localStorage`
4. Trigger UI updates

```javascript
function addExpense(expenseData) {
    // 1. Validate
    validateExpenseData(expenseData);
    
    // 2. Create expense object
    const expense = {
        id: generateUUID(),
        description: expenseData.description.trim(),
        amount: parseFloat(expenseData.amount),
        category: expenseData.category,
        date: expenseData.date,
        createdAt: Date.now()
    };
    
    // 3. Update state
    AppState.expenses.push(expense);
    
    // 4. Persist
    Storage.saveExpenses(AppState.expenses);
    
    // 5. Update UI
    UI.renderExpenseList();
    UI.updateBudgetDisplay();
    UI.updateMonthlySummary();
    UI.updateChart();
    
    return expense;
}
```

### Event Handling Strategy

**Event Delegation for Dynamic Content:**
```javascript
// Delete buttons are dynamically created, use delegation
document.getElementById('expense-list').addEventListener('click', (e) => {
    if (e.target.classList.contains('delete-btn')) {
        const expenseId = e.target.dataset.expenseId;
        removeExpense(expenseId);
    }
});
```

**Form Submission:**
```javascript
document.getElementById('add-expense-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = {
        description: document.getElementById('expense-description').value,
        amount: document.getElementById('expense-amount').value,
        category: document.getElementById('expense-category').value,
        date: document.getElementById('expense-date').value
    };
    
    try {
        addExpense(formData);
        UI.clearExpenseForm();
        UI.hideFormError();
    } catch (error) {
        UI.showFormError(error.message);
    }
});
```

**Optimistic UI Updates:**
Since all operations are synchronous and local, UI updates immediately without loading states. If storage fails, we show an error but keep the in-memory state updated.

### Performance Optimization

**Minimal Re-renders:**
- Only update affected UI components, not full page refresh
- Chart updates use Chart.js `.update()` instead of destroying and recreating

**Debouncing Not Needed:**
- All user actions are discrete (button clicks, form submissions)
- No continuous input that would benefit from debouncing

**Lazy Chart Initialization:**
```javascript
function getOrCreateChart() {
    if (!AppState.chartInstance) {
        const ctx = document.getElementById('spending-chart').getContext('2d');
        AppState.chartInstance = new Chart(ctx, chartConfig);
    }
    return AppState.chartInstance;
}
```

## Visualization Approach

### Chart Library Selection

**Chosen:** Chart.js v4.4.0
**Reasoning:**
- Lightweight (92 kB gzipped) ([usedatabrain.com](https://www.usedatabrain.com/blog/javascript-chart-libraries))
- MIT licensed (no commercial restrictions)
- 10.4M weekly downloads (well-maintained)
- Built-in pie/doughnut chart support
- Responsive by default
- Good documentation and TypeScript support

### Chart Type: Doughnut Chart

**Why Doughnut over Pie:**
- Center space can show total spending
- Modern, clean appearance
- Better label placement

**Chart Configuration:**
```javascript
const chartConfig = {
    type: 'doughnut',
    data: {
        labels: [],  // Category names
        datasets: [{
            data: [],  // Category totals
            backgroundColor: [],
            borderColor: 'var(--bg-primary)',
            borderWidth: 2
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    padding: 15,
                    font: { size: 14 },
                    color: 'var(--text-primary)'
                }
            },
            tooltip: {
                callbacks: {
                    label: function(context) {
                        const label = context.label || '';
                        const value = context.parsed || 0;
                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                        const percentage = ((value / total) * 100).toFixed(1);
                        return `${label}: $${value.toFixed(2)} (${percentage}%)`;
                    }
                }
            }
        }
    }
};
```


### Chart Data Update

```javascript
function updateChart() {
    const categoryTotals = getCategoryTotals();
    const categories = Object.keys(categoryTotals).filter(cat => categoryTotals[cat] > 0);
    
    // Show empty state if no data
    if (categories.length === 0) {
        UI.showEmptyChart();
        return;
    }
    
    UI.hideEmptyChart();
    const chart = getOrCreateChart();
    
    // Update data
    chart.data.labels = categories;
    chart.data.datasets[0].data = categories.map(cat => categoryTotals[cat]);
    chart.data.datasets[0].backgroundColor = categories.map(cat => 
        chartColors[AppState.theme][cat]
    );
    
    // Animate update
    chart.update('active');
}
```

### Empty State Handling

When no expenses exist:
```html
<div id="empty-chart-message" class="empty-state">
    <svg class="empty-icon" width="100" height="100">
        <!-- Simple chart icon SVG -->
    </svg>
    <p>No expenses to display</p>
    <p class="text-secondary">Add an expense above to see your spending breakdown</p>
</div>
```

## Performance Optimization Strategies

### Load Time Optimization

**1. Minimize Network Requests:**
- Single HTML file
- Single CSS file (no CSS framework)
- Single JavaScript file
- Chart.js from CDN (cached across sites)
- Total: 4 HTTP requests

**2. Resource Sizes:**
- HTML: ~5 KB
- CSS: ~10 KB
- JavaScript: ~15 KB
- Chart.js: ~92 KB (gzipped)
- **Total Page Weight: ~122 KB**

**3. Loading Strategy:**
```html
<!-- Critical CSS inline in <head> for above-the-fold -->
<style>
    /* Inline critical CSS for header and loading state */
</style>

<!-- Full CSS loaded async -->
<link rel="stylesheet" href="css/style.css">

<!-- Chart.js loaded async, non-blocking -->
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js" defer></script>

<!-- App script loaded after Chart.js -->
<script src="js/app.js" defer></script>
```

### Runtime Performance

**1. LocalStorage Read/Write Optimization:**
- Batch writes (don't save on every state mutation, debounce if needed)
- Actually, for this app, immediate persistence is required by requirements, so no debouncing
- Parse JSON once on load, keep in memory

**2. DOM Manipulation Optimization:**
```javascript
// BAD: Individual appends (causes reflow each time)
expenses.forEach(expense => {
    const item = createExpenseItem(expense);
    list.appendChild(item);
});

// GOOD: Build fragment, append once
const fragment = document.createDocumentFragment();
expenses.forEach(expense => {
    fragment.appendChild(createExpenseItem(expense));
});
list.innerHTML = '';  // Clear existing
list.appendChild(fragment);
```

**3. Chart Update Optimization:**
- Use Chart.js `.update()` with animation mode instead of destroy/recreate
- Only update chart when expense data changes, not on every state mutation

**4. Date Filtering Optimization:**
```javascript
// Cache current month string to avoid repeated Date operations
let cachedCurrentMonth = null;
let cachedMonthString = null;

function getCurrentMonthString() {
    const now = new Date();
    const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    
    if (monthKey !== cachedMonthString) {
        cachedMonthString = monthKey;
        cachedCurrentMonth = null;  // Invalidate expense cache
    }
    
    return monthKey;
}
```

### Memory Management

**1. Prevent Memory Leaks:**
- Remove event listeners when elements are deleted
- Destroy Chart.js instance before creating new one
- Clear intervals/timeouts if any are used

**2. Data Structure Efficiency:**
- Expenses array: O(n) for operations, but n is small (typical user has <1000 expenses)
- No need for complex data structures (Map, Set) for this scale

### Browser Compatibility Strategies

**1. Feature Detection:**
```javascript
// Check localStorage availability
function isLocalStorageAvailable() {
    try {
        const test = '__storage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch (e) {
        return false;
    }
}

if (!isLocalStorageAvailable()) {
    UI.showPersistentBanner(
        'warning',
        'Local storage is not available. Data will not persist across sessions.'
    );
}
```

**2. Polyfills (if needed):**
- No polyfills needed for Chrome 90+, Firefox 88+, Edge 90+, Safari 14+
- All required APIs (localStorage, fetch for Chart.js CDN, ES6 features) are supported

**3. Graceful Degradation:**
- If Chart.js fails to load, show text-based category breakdown
- If localStorage is unavailable, continue with in-memory state (warn user)

## File Structure Summary

```
project-root/
├── index.html              # Single HTML entry point
├── css/
│   └── style.css           # All styles (theme system, responsive)
├── js/
│   └── app.js              # All application logic (modules organized as sections)
└── tests/                  # Test files (not deployed)
    ├── properties/         # Property-based tests
    ├── unit/               # Unit tests
    └── integration/        # Integration tests
```

## Implementation Phases

### Phase 1: Core Structure (MVP)
1. HTML skeleton with all components
2. CSS base styles (light theme only)
3. State management module
4. Storage module with LocalStorage integration
5. Basic expense add/remove functionality

### Phase 2: Visualization
1. Integrate Chart.js
2. Implement category totals calculation
3. Implement chart rendering and updates
4. Add empty state handling

### Phase 3: Budget Tracking
1. Budget setting UI and logic
2. Monthly expense filtering
3. Budget calculations (spent, remaining)
4. Warning indicators for budget exceeded

### Phase 4: Polish
1. Dark theme implementation
2. Theme toggle and persistence
3. Responsive design refinements
4. Error handling and validation messages
5. Performance optimization

### Phase 5: Testing
1. Property-based tests for all 18 properties
2. Unit tests for validation and edge cases
3. Integration tests for user workflows
4. Browser compatibility testing
5. Performance benchmarking

## Design Decisions and Rationales

### Why No Framework?

**Decision:** Vanilla JavaScript instead of React/Vue/Svelte

**Rationale:**
- Requirements specify vanilla JavaScript
- Application is simple enough that framework overhead isn't justified
- Faster page load (no framework bundle)
- No build step required (deploy static files directly)
- Easier to understand and modify for developers learning web development

### Why Chart.js?

**Decision:** Chart.js instead of D3.js or custom SVG

**Rationale:**
- Much simpler API than D3.js (less code to maintain)
- Built-in responsiveness and animations
- Doughnut chart is a solved problem (no need for custom implementation)
- Excellent documentation and community support
- Lightweight compared to feature-rich alternatives

### Why LocalStorage Instead of IndexedDB?

**Decision:** LocalStorage for all persistence

**Rationale:**
- Simpler API (synchronous, key-value)
- 5-10MB capacity is more than sufficient ([sitepoint.com](https://www.sitepoint.com/html5-local-storage-revisited/))
- Requirements specify LocalStorage
- No need for complex queries (data is simple arrays/objects)
- Broader browser support (though both are well-supported now)

### Why Single CSS/JS Files?

**Decision:** One CSS file in css/, one JS file in js/

**Rationale:**
- Requirements specify this architecture
- Keeps project simple for educational purposes
- No build tool complexity
- Modern browsers cache files efficiently
- Easier for code review and maintenance

### Why Doughnut Chart?

**Decision:** Doughnut chart instead of pie or bar chart

**Rationale:**
- Modern, clean aesthetic
- Center space can display total spending
- Better label placement than pie chart
- Industry standard for showing parts-of-whole relationships
- Category percentages are intuitive in circular format

## Conclusion

This design provides a complete, performant, client-side expense tracking application with no external dependencies (except Chart.js). The architecture prioritizes simplicity, maintainability, and performance while meeting all functional requirements. The combination of property-based and example-based testing ensures correctness across the full range of user inputs and scenarios.

**Key Design Strengths:**
- **Zero-infrastructure**: Runs entirely in browser, no backend
- **Privacy-first**: All data stays on user's device
- **Fast**: <2s load time, <200ms interactions
- **Maintainable**: Clear module boundaries, single-file simplicity
- **Testable**: 18 correctness properties with property-based tests
- **Accessible**: Theme system, WCAG-compliant contrast, semantic HTML

The design is ready for implementation following the defined component interfaces and data models.
