// ===========================
// Expenses & Budget Visualiser
// ===========================

// ===========================
// State Manager Module
// ===========================

/**
 * Central application state object
 * Contains all runtime data for the application
 */
const AppState = {
    expenses: [],        // Array of expense objects
    budget: 0,           // Monthly budget amount
    theme: 'light',      // Current theme ('light' or 'dark')
    chartInstance: null  // Chart.js instance reference
};

/**
 * Generates a UUID v4 for expense IDs
 * Uses crypto.randomUUID() if available, otherwise falls back to Math.random()
 * @returns {string} UUID v4 format string
 */
function generateUUID() {
    // Use crypto.randomUUID() if available (modern browsers)
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    
    // Fallback to pseudo-random UUID generation for older browsers
    // Format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

/**
 * Validates expense data before creating an expense object
 * @param {Object} expenseData - The expense data to validate
 * @param {string} expenseData.description - Expense description
 * @param {number|string} expenseData.amount - Expense amount
 * @param {string} expenseData.category - Expense category
 * @param {string} expenseData.date - Expense date (ISO format YYYY-MM-DD)
 * @throws {Error} If validation fails
 */
function validateExpenseData(expenseData) {
    // Validate description: must be non-empty after trimming
    if (!expenseData.description || typeof expenseData.description !== 'string') {
        throw new Error('Description is required');
    }
    
    const trimmedDescription = expenseData.description.trim();
    if (trimmedDescription.length === 0) {
        throw new Error('Description cannot be empty or whitespace only');
    }
    
    if (trimmedDescription.length > 200) {
        throw new Error('Description must be 200 characters or less');
    }
    
    // Validate amount: must be a positive number
    const amount = typeof expenseData.amount === 'string' 
        ? parseFloat(expenseData.amount) 
        : expenseData.amount;
    
    if (isNaN(amount) || amount <= 0) {
        throw new Error('Amount must be a positive number');
    }
    
    // Check for valid decimal places (max 2)
    if (!Number.isInteger(amount * 100)) {
        throw new Error('Amount must have at most 2 decimal places');
    }
    
    // Validate category: must be one of predefined categories
    const validCategories = ['Food', 'Transport', 'Entertainment', 'Utilities', 'Healthcare', 'Shopping', 'Other'];
    if (!expenseData.category || !validCategories.includes(expenseData.category)) {
        throw new Error('Category must be one of: ' + validCategories.join(', '));
    }
    
    // Validate date: must be a valid date string and not in the future
    if (!expenseData.date || typeof expenseData.date !== 'string') {
        throw new Error('Date is required');
    }
    
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(expenseData.date)) {
        throw new Error('Date must be in YYYY-MM-DD format');
    }
    
    // Parse date in local timezone to avoid timezone offset issues
    const [year, month, day] = expenseData.date.split('-').map(Number);
    const expenseDate = new Date(year, month - 1, day);
    if (isNaN(expenseDate.getTime())) {
        throw new Error('Date is not a valid date');
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day for fair comparison
    
    if (expenseDate > today) {
        throw new Error('Date cannot be in the future');
    }
}



// ===========================
// Storage Module
// ===========================

/**
 * Storage module for Local Storage persistence
 * Handles all interactions with browser Local Storage API
 * Provides error handling for quota exceeded and disabled storage
 */
const Storage = {
    /**
     * Storage key constants
     */
    KEYS: {
        EXPENSES: 'expenses_data',
        BUDGET: 'budget_amount',
        THEME: 'theme_preference'
    },

    /**
     * Saves expenses array to Local Storage
     * @param {Array} expenses - Array of expense objects to save
     * @throws {Error} If storage operation fails
     */
    saveExpenses(expenses) {
        try {
            // Validate input
            if (!Array.isArray(expenses)) {
                throw new Error('Expenses must be an array');
            }

            // Serialize to JSON and save
            const json = JSON.stringify(expenses);
            localStorage.setItem(this.KEYS.EXPENSES, json);
        } catch (error) {
            // Handle quota exceeded error
            if (error.name === 'QuotaExceededError' || error.code === 22) {
                console.error('Storage quota exceeded:', error);
                throw new Error('Storage quota exceeded. Please delete some expenses or clear browser storage.');
            }
            
            // Handle storage disabled or other errors
            if (error.message && error.message.includes('localStorage')) {
                console.error('localStorage is disabled:', error);
                throw new Error('Local Storage is disabled. Please enable it in your browser settings.');
            }
            
            // Re-throw other errors
            console.error('Failed to save expenses:', error);
            throw error;
        }
    },

    /**
     * Loads expenses array from Local Storage
     * @returns {Array} Array of expense objects, or empty array if none exist
     */
    loadExpenses() {
        try {
            const json = localStorage.getItem(this.KEYS.EXPENSES);
            
            // Return empty array if no data exists
            if (!json) {
                return [];
            }

            // Parse JSON
            const expenses = JSON.parse(json);

            // Validate that result is an array
            if (!Array.isArray(expenses)) {
                console.warn('Stored expenses data is not an array, returning empty array');
                return [];
            }

            // Validate each expense object has required fields
            const validExpenses = expenses.filter(expense => {
                return expense &&
                       typeof expense === 'object' &&
                       expense.id &&
                       expense.description &&
                       typeof expense.amount === 'number' &&
                       expense.category &&
                       expense.date;
            });

            // Warn if some expenses were invalid
            if (validExpenses.length !== expenses.length) {
                console.warn(`Filtered out ${expenses.length - validExpenses.length} invalid expense(s)`);
            }

            return validExpenses;
        } catch (error) {
            // Handle JSON parse errors or corrupted data
            console.error('Failed to load expenses:', error);
            console.warn('Returning empty expenses array due to corrupted data');
            return [];
        }
    },

    /**
     * Saves budget amount to Local Storage
     * @param {number} amount - Budget amount to save (must be positive)
     * @throws {Error} If validation fails or storage operation fails
     */
    saveBudget(amount) {
        try {
            // Validate budget amount
            if (typeof amount !== 'number' || isNaN(amount)) {
                throw new Error('Budget must be a valid number');
            }

            if (amount < 0) {
                throw new Error('Budget cannot be negative');
            }

            // Create budget object with metadata
            const budgetData = {
                amount: amount,
                updatedAt: Date.now()
            };

            // Serialize and save
            const json = JSON.stringify(budgetData);
            localStorage.setItem(this.KEYS.BUDGET, json);
        } catch (error) {
            // Handle quota exceeded error
            if (error.name === 'QuotaExceededError' || error.code === 22) {
                console.error('Storage quota exceeded:', error);
                throw new Error('Storage quota exceeded. Unable to save budget.');
            }
            
            // Handle storage disabled
            if (error.message && error.message.includes('localStorage')) {
                console.error('localStorage is disabled:', error);
                throw new Error('Local Storage is disabled. Please enable it in your browser settings.');
            }
            
            // Re-throw validation or other errors
            console.error('Failed to save budget:', error);
            throw error;
        }
    },

    /**
     * Loads budget amount from Local Storage
     * @returns {number} Budget amount, or 0 if none exists or data is invalid
     */
    loadBudget() {
        try {
            const json = localStorage.getItem(this.KEYS.BUDGET);
            
            // Return 0 if no data exists
            if (!json) {
                return 0;
            }

            // Parse JSON
            const budgetData = JSON.parse(json);

            // Validate structure
            if (!budgetData || typeof budgetData !== 'object') {
                console.warn('Stored budget data is invalid, returning 0');
                return 0;
            }

            // Extract and validate amount
            const amount = budgetData.amount;
            if (typeof amount !== 'number' || isNaN(amount) || amount < 0) {
                console.warn('Stored budget amount is invalid, returning 0');
                return 0;
            }

            return amount;
        } catch (error) {
            // Handle JSON parse errors or corrupted data
            console.error('Failed to load budget:', error);
            console.warn('Returning 0 budget due to corrupted data');
            return 0;
        }
    },

    /**
     * Saves theme preference to Local Storage
     * @param {string} theme - Theme to save ('light' or 'dark')
     * @throws {Error} If validation fails or storage operation fails
     */
    saveTheme(theme) {
        try {
            // Validate theme value
            if (!theme || typeof theme !== 'string') {
                throw new Error('Theme must be a string');
            }

            const validThemes = ['light', 'dark'];
            if (!validThemes.includes(theme)) {
                throw new Error('Theme must be either "light" or "dark"');
            }

            // Save as plain string (no need for JSON for simple string)
            localStorage.setItem(this.KEYS.THEME, theme);
        } catch (error) {
            // Handle quota exceeded error (unlikely for small string, but possible)
            if (error.name === 'QuotaExceededError' || error.code === 22) {
                console.error('Storage quota exceeded:', error);
                throw new Error('Storage quota exceeded. Unable to save theme preference.');
            }
            
            // Handle storage disabled
            if (error.message && error.message.includes('localStorage')) {
                console.error('localStorage is disabled:', error);
                throw new Error('Local Storage is disabled. Please enable it in your browser settings.');
            }
            
            // Re-throw validation or other errors
            console.error('Failed to save theme:', error);
            throw error;
        }
    },

    /**
     * Loads theme preference from Local Storage
     * @returns {string} Theme preference ('light' or 'dark'), defaults to 'light' if none exists
     */
    loadTheme() {
        try {
            const theme = localStorage.getItem(this.KEYS.THEME);
            
            // Return default 'light' if no data exists
            if (!theme) {
                return 'light';
            }

            // Validate theme value
            const validThemes = ['light', 'dark'];
            if (!validThemes.includes(theme)) {
                console.warn(`Invalid theme value "${theme}" in storage, defaulting to "light"`);
                return 'light';
            }

            return theme;
        } catch (error) {
            // Handle any errors gracefully
            console.error('Failed to load theme:', error);
            console.warn('Defaulting to "light" theme due to error');
            return 'light';
        }
    },

    /**
     * Clears all application data from Local Storage
     * Useful for testing and reset scenarios
     */
    clearAll() {
        try {
            localStorage.removeItem(this.KEYS.EXPENSES);
            localStorage.removeItem(this.KEYS.BUDGET);
            localStorage.removeItem(this.KEYS.THEME);
            console.log('All application data cleared from Local Storage');
        } catch (error) {
            console.error('Failed to clear storage:', error);
            throw new Error('Unable to clear storage. Please check browser settings.');
        }
    },

    /**
     * Checks if Local Storage is available and working
     * @returns {boolean} True if storage is available, false otherwise
     */
    isAvailable() {
        try {
            const testKey = '__storage_test__';
            localStorage.setItem(testKey, 'test');
            localStorage.removeItem(testKey);
            return true;
        } catch (error) {
            console.warn('Local Storage is not available:', error);
            return false;
        }
    }
};

// ===========================
// Budget Calculation Module
// ===========================

/**
 * Filters expenses to return only those from the current calendar month
 * @returns {Array} Array of expense objects from current month
 */
function getMonthlyExpenses() {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-indexed (0 = January)
    
    return AppState.expenses.filter(expense => {
        // Parse the expense date (ISO format YYYY-MM-DD)
        const expenseDate = new Date(expense.date);
        const expenseYear = expenseDate.getFullYear();
        const expenseMonth = expenseDate.getMonth();
        
        // Check if expense is from current month and year
        return expenseYear === currentYear && expenseMonth === currentMonth;
    });
}

/**
 * Calculates the total amount spent in the current month
 * Sums all expense amounts from current month expenses
 * @returns {number} Total spent amount (rounded to 2 decimal places)
 */
function getTotalSpent() {
    const monthlyExpenses = getMonthlyExpenses();
    
    // Sum all amounts from monthly expenses
    const total = monthlyExpenses.reduce((sum, expense) => {
        return sum + expense.amount;
    }, 0);
    
    // Round to 2 decimal places to avoid floating point precision issues
    return Math.round(total * 100) / 100;
}

/**
 * Calculates the remaining budget (budget minus spent)
 * @returns {number} Remaining budget amount (can be negative if over budget)
 */
function getRemainingBudget() {
    const spent = getTotalSpent();
    const remaining = AppState.budget - spent;
    
    // Round to 2 decimal places
    return Math.round(remaining * 100) / 100;
}

// ===========================
// State Mutation Functions
// ===========================

/**
 * Sets the monthly budget amount
 * Validates input, updates state, persists to storage, and triggers UI update
 * @param {number|string} amount - Budget amount to set (must be positive)
 * @throws {Error} If validation fails
 * @returns {number} The validated budget amount that was set
 */
function setBudget(amount) {
    // Convert string to number if needed
    const budgetAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    
    // Validate budget amount
    if (typeof budgetAmount !== 'number' || isNaN(budgetAmount)) {
        throw new Error('Budget must be a valid number');
    }
    
    if (budgetAmount <= 0) {
        throw new Error('Budget must be a positive number');
    }
    
    // Check for valid decimal places (max 2)
    if (!Number.isInteger(budgetAmount * 100)) {
        throw new Error('Budget must have at most 2 decimal places');
    }
    
    // Update AppState
    AppState.budget = budgetAmount;
    
    // Persist to Local Storage
    try {
        Storage.saveBudget(budgetAmount);
    } catch (error) {
        // If storage fails, log error but keep in-memory state updated
        console.error('Failed to persist budget to storage:', error);
        // Re-throw to let caller handle the error
        throw error;
    }
    
    // Trigger UI update for budget display
    // Note: UI module functions will be implemented in later tasks
    // For now, we'll check if they exist before calling
    if (typeof UI !== 'undefined' && typeof UI.updateBudgetDisplay === 'function') {
        UI.updateBudgetDisplay();
    }
    
    return budgetAmount;
}

// ===========================
// State Mutation Functions
// ===========================

/**
 * Adds a new expense to the application state
 * Validates expense data, generates UUID and timestamp, persists to storage
 * @param {Object} expenseData - The expense data to add
 * @param {string} expenseData.description - Expense description
 * @param {number|string} expenseData.amount - Expense amount
 * @param {string} expenseData.category - Expense category
 * @param {string} expenseData.date - Expense date (ISO format YYYY-MM-DD)
 * @returns {Object} The created expense object with generated id and createdAt
 * @throws {Error} If validation fails or storage operation fails
 */
function addExpense(expenseData) {
    // 1. Validate input data
    validateExpenseData(expenseData);
    
    // 2. Create expense object with generated ID and timestamp
    const expense = {
        id: generateUUID(),
        description: expenseData.description.trim(),
        amount: typeof expenseData.amount === 'string' 
            ? parseFloat(expenseData.amount) 
            : expenseData.amount,
        category: expenseData.category,
        date: expenseData.date,
        createdAt: Date.now()
    };
    
    // 3. Add expense to AppState.expenses array
    AppState.expenses.push(expense);
    
    // 4. Persist to Local Storage
    try {
        Storage.saveExpenses(AppState.expenses);
    } catch (error) {
        // If storage fails, remove the expense from state to maintain consistency
        const index = AppState.expenses.findIndex(e => e.id === expense.id);
        if (index !== -1) {
            AppState.expenses.splice(index, 1);
        }
        // Re-throw the error so caller can handle it
        throw error;
    }
    
    // 5. Return created expense object
    return expense;
}

/**
 * Removes an expense from the application state
 * @param {string} expenseId - The ID of the expense to remove
 * @throws {Error} If expenseId is invalid or expense not found
 * @returns {boolean} True if expense was removed successfully
 */
function removeExpense(expenseId) {
    // Validate expenseId
    if (!expenseId || typeof expenseId !== 'string') {
        throw new Error('Invalid expense ID');
    }
    
    // Find expense index
    const index = AppState.expenses.findIndex(e => e.id === expenseId);
    
    if (index === -1) {
        throw new Error('Expense not found');
    }
    
    // Remove from AppState
    AppState.expenses.splice(index, 1);
    
    // Persist to Local Storage
    try {
        Storage.saveExpenses(AppState.expenses);
    } catch (error) {
        console.error('Failed to persist expense removal to storage:', error);
        throw error;
    }
    
    // Trigger UI updates
    if (typeof UI !== 'undefined') {
        if (typeof UI.renderExpenseList === 'function') UI.renderExpenseList();
        if (typeof UI.updateBudgetDisplay === 'function') UI.updateBudgetDisplay();
        if (typeof UI.updateMonthlySummary === 'function') UI.updateMonthlySummary();
        if (typeof UI.updateChart === 'function') UI.updateChart();
    }
    
    return true;
}

/**
 * Sets the application theme
 * @param {string} theme - The theme to set ('light' or 'dark')
 * @throws {Error} If theme is invalid
 */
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
    if (icon) {
        icon.textContent = theme === 'light' ? '🌙' : '☀️';
    }
    
    // Persist to storage
    try {
        Storage.saveTheme(theme);
    } catch (error) {
        console.error('Failed to persist theme to storage:', error);
    }
    
    // Update Chart.js theme if chart exists
    if (AppState.chartInstance && typeof updateChartTheme === 'function') {
        updateChartTheme(theme);
    }
}

/**
 * Toggles between light and dark themes
 */
function toggleTheme() {
    const newTheme = AppState.theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
}

/**
 * Calculates category totals from all expenses
 * @returns {Object} Object mapping category names to total amounts
 */
function getCategoryTotals() {
    const totals = {
        'Food': 0,
        'Transport': 0,
        'Entertainment': 0,
        'Utilities': 0,
        'Healthcare': 0,
        'Shopping': 0,
        'Other': 0
    };
    
    AppState.expenses.forEach(expense => {
        if (totals.hasOwnProperty(expense.category)) {
            totals[expense.category] += expense.amount;
        }
    });
    
    // Round to 2 decimal places
    Object.keys(totals).forEach(category => {
        totals[category] = Math.round(totals[category] * 100) / 100;
    });
    
    return totals;
}

/**
 * Gets the top spending category for current month
 * @returns {string} Category name with highest spending, or '--' if no expenses
 */
function getTopCategory() {
    const monthlyExpenses = getMonthlyExpenses();
    
    if (monthlyExpenses.length === 0) {
        return '--';
    }
    
    const categoryTotals = {};
    monthlyExpenses.forEach(expense => {
        if (!categoryTotals[expense.category]) {
            categoryTotals[expense.category] = 0;
        }
        categoryTotals[expense.category] += expense.amount;
    });
    
    let topCategory = '';
    let maxAmount = 0;
    
    Object.keys(categoryTotals).forEach(category => {
        if (categoryTotals[category] > maxAmount) {
            maxAmount = categoryTotals[category];
            topCategory = category;
        }
    });
    
    return topCategory || '--';
}

// ===========================
// UI Module
// ===========================

const UI = {
    /**
     * Formats a number as currency (USD)
     * @param {number} amount - Amount to format
     * @returns {string} Formatted currency string
     */
    formatCurrency(amount) {
        return `$${amount.toFixed(2)}`;
    },
    
    /**
     * Formats a date string for display
     * @param {string} dateString - ISO date string (YYYY-MM-DD)
     * @returns {string} Formatted date string
     */
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    },
    
    /**
     * Renders the expense list
     */
    renderExpenseList() {
        const listContainer = document.getElementById('expense-list');
        const emptyMessage = document.getElementById('empty-list-message');
        
        if (!listContainer) return;
        
        // Show empty message if no expenses
        if (AppState.expenses.length === 0) {
            listContainer.innerHTML = '';
            if (emptyMessage) emptyMessage.style.display = 'block';
            return;
        }
        
        // Hide empty message
        if (emptyMessage) emptyMessage.style.display = 'none';
        
        // Sort expenses by date (newest first)
        const sortedExpenses = [...AppState.expenses].sort((a, b) => {
            return new Date(b.date) - new Date(a.date);
        });
        
        // Build expense items
        const fragment = document.createDocumentFragment();
        
        sortedExpenses.forEach(expense => {
            const item = document.createElement('div');
            item.className = 'expense-item';
            item.setAttribute('role', 'listitem');
            
            item.innerHTML = `
                <div class="expense-info">
                    <div class="expense-description">${this.escapeHtml(expense.description)}</div>
                    <div class="expense-meta">
                        <span class="expense-category">${expense.category}</span>
                        <span class="expense-date">${this.formatDate(expense.date)}</span>
                    </div>
                </div>
                <div class="expense-amount">${this.formatCurrency(expense.amount)}</div>
                <button class="delete-btn" data-expense-id="${expense.id}" aria-label="Delete expense">
                    <span>×</span>
                </button>
            `;
            
            fragment.appendChild(item);
        });
        
        listContainer.innerHTML = '';
        listContainer.appendChild(fragment);
    },
    
    /**
     * Updates the budget display panel
     */
    updateBudgetDisplay() {
        const budgetAmountEl = document.getElementById('budget-amount');
        const spentAmountEl = document.getElementById('spent-amount');
        const remainingAmountEl = document.getElementById('remaining-amount');
        
        const totalSpent = getTotalSpent();
        const remaining = getRemainingBudget();
        
        if (budgetAmountEl) {
            budgetAmountEl.textContent = this.formatCurrency(AppState.budget);
        }
        
        if (spentAmountEl) {
            spentAmountEl.textContent = this.formatCurrency(totalSpent);
        }
        
        if (remainingAmountEl) {
            remainingAmountEl.textContent = this.formatCurrency(remaining);
            
            // Add warning class if over budget
            if (remaining < 0) {
                remainingAmountEl.classList.add('warning');
            } else {
                remainingAmountEl.classList.remove('warning');
            }
        }
    },
    
    /**
     * Updates the monthly summary panel
     */
    updateMonthlySummary() {
        const totalEl = document.getElementById('summary-total');
        const countEl = document.getElementById('summary-count');
        const topCategoryEl = document.getElementById('summary-top-category');
        
        const monthlyExpenses = getMonthlyExpenses();
        const totalSpent = getTotalSpent();
        const topCategory = getTopCategory();
        
        if (totalEl) {
            totalEl.textContent = this.formatCurrency(totalSpent);
        }
        
        if (countEl) {
            countEl.textContent = monthlyExpenses.length.toString();
        }
        
        if (topCategoryEl) {
            topCategoryEl.textContent = topCategory;
        }
    },
    
    /**
     * Updates or creates the Chart.js spending chart
     */
    updateChart() {
        const canvas = document.getElementById('spending-chart');
        const emptyMessage = document.getElementById('empty-chart-message');
        
        if (!canvas) return;
        
        const categoryTotals = getCategoryTotals();
        const categories = Object.keys(categoryTotals).filter(cat => categoryTotals[cat] > 0);
        
        // Show empty state if no expenses
        if (categories.length === 0) {
            if (emptyMessage) emptyMessage.style.display = 'block';
            canvas.style.display = 'none';
            return;
        }
        
        // Hide empty message and show canvas
        if (emptyMessage) emptyMessage.style.display = 'none';
        canvas.style.display = 'block';
        
        // Create or update chart
        if (!AppState.chartInstance) {
            this.createChart();
        }
        
        if (AppState.chartInstance) {
            // Update chart data
            AppState.chartInstance.data.labels = categories;
            AppState.chartInstance.data.datasets[0].data = categories.map(cat => categoryTotals[cat]);
            AppState.chartInstance.data.datasets[0].backgroundColor = categories.map(cat => this.getCategoryColor(cat));
            AppState.chartInstance.update('active');
        }
    },
    
    /**
     * Creates a new Chart.js instance
     */
    createChart() {
        const canvas = document.getElementById('spending-chart');
        if (!canvas || typeof Chart === 'undefined') return;
        
        const ctx = canvas.getContext('2d');
        
        const chartConfig = {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{
                    data: [],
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
                            color: AppState.theme === 'dark' ? '#e0e0e0' : '#333333'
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
        
        AppState.chartInstance = new Chart(ctx, chartConfig);
    },
    
    /**
     * Gets the color for a category
     * @param {string} category - Category name
     * @returns {string} Hex color code
     */
    getCategoryColor(category) {
        const colors = {
            'Food': '#FF6384',
            'Transport': '#36A2EB',
            'Entertainment': '#FFCE56',
            'Utilities': '#4BC0C0',
            'Healthcare': '#9966FF',
            'Shopping': '#FF9F40',
            'Other': '#C9CBCF'
        };
        return colors[category] || '#C9CBCF';
    },
    
    /**
     * Clears the expense form inputs
     */
    clearExpenseForm() {
        const form = document.getElementById('add-expense-form');
        if (form) {
            form.reset();
        }
    },
    
    /**
     * Shows form error message
     * @param {string} message - Error message to display
     */
    showFormError(message) {
        const errorDiv = document.getElementById('form-error');
        if (errorDiv) {
            errorDiv.textContent = message;
            errorDiv.style.display = 'block';
        }
    },
    
    /**
     * Hides form error message
     */
    hideFormError() {
        const errorDiv = document.getElementById('form-error');
        if (errorDiv) {
            errorDiv.style.display = 'none';
        }
    },
    
    /**
     * Escapes HTML to prevent XSS
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },
    
    /**
     * Renders all UI components
     */
    renderAll() {
        this.renderExpenseList();
        this.updateBudgetDisplay();
        this.updateMonthlySummary();
        this.updateChart();
    }
};

// ===========================
// Event Module
// ===========================

const Events = {
    /**
     * Initializes all event listeners
     */
    init() {
        this.setupExpenseFormListener();
        this.setupBudgetFormListener();
        this.setupThemeToggleListener();
        this.setupDeleteExpenseListeners();
    },
    
    /**
     * Sets up expense form submission listener
     */
    setupExpenseFormListener() {
        const form = document.getElementById('add-expense-form');
        if (!form) return;
        
        form.addEventListener('submit', (e) => {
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
                UI.renderAll();
            } catch (error) {
                UI.showFormError(error.message);
            }
        });
    },
    
    /**
     * Sets up budget set button listener
     */
    setupBudgetFormListener() {
        const button = document.getElementById('budget-set-btn');
        const input = document.getElementById('budget-input');
        
        if (!button || !input) return;
        
        button.addEventListener('click', () => {
            const amount = input.value;
            
            try {
                setBudget(amount);
                UI.updateBudgetDisplay();
                input.value = '';
            } catch (error) {
                alert(error.message);
            }
        });
    },
    
    /**
     * Sets up theme toggle button listener
     */
    setupThemeToggleListener() {
        const button = document.getElementById('theme-toggle');
        if (!button) return;
        
        button.addEventListener('click', () => {
            toggleTheme();
        });
    },
    
    /**
     * Sets up delete button listeners using event delegation
     */
    setupDeleteExpenseListeners() {
        const listContainer = document.getElementById('expense-list');
        if (!listContainer) return;
        
        listContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('delete-btn') || e.target.parentElement.classList.contains('delete-btn')) {
                const button = e.target.classList.contains('delete-btn') ? e.target : e.target.parentElement;
                const expenseId = button.dataset.expenseId;
                
                if (expenseId && confirm('Are you sure you want to delete this expense?')) {
                    try {
                        removeExpense(expenseId);
                    } catch (error) {
                        alert('Failed to delete expense: ' + error.message);
                    }
                }
            }
        });
    }
};

// ===========================
// Initialization Module
// ===========================

const App = {
    /**
     * Initializes the application
     */
    init() {
        console.log('Initializing Expenses & Budget Visualiser...');
        
        // Check if localStorage is available
        if (!Storage.isAvailable()) {
            alert('Warning: Local Storage is not available. Data will not persist across sessions.');
        }
        
        // Load data from Local Storage
        this.loadPersistedData();
        
        // Apply theme
        setTheme(AppState.theme);
        
        // Set default date to today
        const dateInput = document.getElementById('expense-date');
        if (dateInput) {
            const today = new Date().toISOString().split('T')[0];
            dateInput.value = today;
            dateInput.max = today;
        }
        
        // Render initial UI
        UI.renderAll();
        
        // Set up event listeners
        Events.init();
        
        console.log('Application initialized successfully');
    },
    
    /**
     * Loads persisted data from Local Storage
     */
    loadPersistedData() {
        try {
            // Load expenses
            const expenses = Storage.loadExpenses();
            AppState.expenses = expenses;
            console.log(`Loaded ${expenses.length} expense(s) from storage`);
            
            // Load budget
            const budget = Storage.loadBudget();
            AppState.budget = budget;
            console.log(`Loaded budget: $${budget.toFixed(2)}`);
            
            // Load theme
            const theme = Storage.loadTheme();
            AppState.theme = theme;
            console.log(`Loaded theme: ${theme}`);
        } catch (error) {
            console.error('Error loading persisted data:', error);
            // Continue with default empty state
        }
    }
};

// ===========================
// Bootstrap Application
// ===========================

// Wait for DOM to be ready and Chart.js to load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        // Wait a bit for Chart.js to load from CDN
        setTimeout(() => {
            App.init();
        }, 100);
    });
} else {
    // DOM already loaded
    setTimeout(() => {
        App.init();
    }, 100);
}
