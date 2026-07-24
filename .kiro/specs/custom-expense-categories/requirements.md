# Requirements Document: Custom Expense Categories

## Introduction

The Custom Expense Categories feature extends the existing Expenses & Budget Visualiser application by allowing users to create, manage, and use their own expense categories beyond the seven predefined categories (Food, Transport, Entertainment, Utilities, Healthcare, Shopping, Other). This enhancement provides users with flexibility to track expenses in categories that match their personal spending patterns, while maintaining full compatibility with the existing expense tracking, budget management, and visualization features.

## Glossary

- **Application**: The Expenses & Budget Visualiser web application
- **User**: A person using the application in their web browser
- **Category**: A classification type for expenses, either predefined or custom
- **Predefined_Category**: One of the original seven categories (Food, Transport, Entertainment, Utilities, Healthcare, Shopping, Other)
- **Custom_Category**: A user-created category with a custom name and color
- **Category_Manager**: The UI component that allows users to create, edit, and delete custom categories
- **Category_List**: The collection of all available categories (both predefined and custom)
- **Expense**: A record of money spent, containing description, amount, category, and date
- **Orphaned_Expense**: An expense whose category has been deleted but the expense record remains valid
- **Local_Storage**: Browser's Local Storage API for client-side data persistence
- **Category_Color**: A hexadecimal color code associated with a category for visualization

## Requirements

### Requirement 1: Create Custom Categories

**User Story:** As a user, I want to create custom expense categories, so that I can track expenses in categories that match my spending patterns.

#### Acceptance Criteria

1. WHEN a user enters a category name and selects a color, THE Category_Manager SHALL create a new custom category
2. WHEN a user attempts to create a category with an empty name, THE Category_Manager SHALL prevent the creation and display an error message
3. WHEN a user attempts to create a category with a name that matches an existing predefined or custom category (case-insensitive), THE Category_Manager SHALL prevent the creation and display a duplicate name error
4. WHEN a user attempts to create a category with a name longer than 30 characters, THE Category_Manager SHALL prevent the creation and display an error message
5. IF Local_Storage persistence fails, THEN THE Category_Manager SHALL prevent the category creation and display an error message to the user
6. WHEN a custom category is created, THE Application SHALL persist it to Local_Storage immediately
7. WHEN a custom category is created, THE Application SHALL update the category dropdown in the expense form to include the new category

### Requirement 2: Display Custom Categories

**User Story:** As a user, I want to see both predefined and custom categories in the expense form, so that I can select any category when adding an expense.

#### Acceptance Criteria

1. THE Application SHALL display all predefined categories in the category dropdown
2. THE Application SHALL display all custom categories in the category dropdown after the predefined categories
3. WHEN custom categories exist, THE Application SHALL visually separate predefined and custom categories with a divider or label
4. THE Application SHALL sort custom categories alphabetically by name within their section
5. WHEN displaying categories with color indicators, THE Application SHALL sort custom categories alphabetically by name
6. THE Application SHALL display the category color indicator next to each custom category name in the dropdown

### Requirement 3: Edit Custom Categories

**User Story:** As a user, I want to edit custom category names and colors, so that I can correct mistakes or update my categorization system.

#### Acceptance Criteria

1. WHEN a user selects a custom category and updates its name or color, THE Category_Manager SHALL update the category
2. WHEN a user attempts to update a custom category with an empty name, THE Category_Manager SHALL prevent the update and display an error message
3. WHEN a user attempts to update a custom category with a name that matches another existing category (case-insensitive), THE Category_Manager SHALL prevent the update and display a duplicate name error
4. WHEN a custom category passes validation, THE Application SHALL persist the changes to Local_Storage immediately
5. WHEN a custom category name is updated, THE Application SHALL update all expenses that use that category to reflect the new name
6. WHEN validation fails for a custom category edit, THE Category_Manager SHALL display an error message and keep the editing interface active
7. THE Application SHALL not allow editing of predefined category names or colors

### Requirement 4: Delete Custom Categories

**User Story:** As a user, I want to delete custom categories I no longer need, so that I can keep my category list organized.

#### Acceptance Criteria

1. WHEN a user selects a custom category and confirms deletion, THE Category_Manager SHALL remove the category from the Category_List
2. WHEN a custom category is deleted, THE Application SHALL persist the change to Local_Storage immediately
3. WHEN a custom category is deleted, THE Application SHALL remove it from the category dropdown in the expense form
4. WHEN a custom category is deleted, THE Application SHALL preserve all expenses that used that category as Orphaned_Expenses
5. WHEN displaying an Orphaned_Expense, THE Application SHALL show the original category name with a visual indicator that the category no longer exists
6. WHEN a custom category is deleted, THE Category_Manager SHALL allow immediate deletion without special warnings about associated expenses
7. THE Application SHALL not allow deletion of predefined categories

### Requirement 5: Manage Category Colors

**User Story:** As a user, I want to assign colors to custom categories, so that I can easily identify them in visualizations.

#### Acceptance Criteria

1. WHEN creating a custom category, THE Category_Manager SHALL allow the user to select a color from a color picker
2. WHEN a user does not select a color, THE Category_Manager SHALL assign a default color from a predefined palette
3. THE Application SHALL validate that the selected color is a valid hexadecimal color code
4. WHEN displaying a custom category in the chart, THE Application SHALL use the category's assigned color
5. IF the assigned category color is unavailable, THEN THE Application SHALL fall back to a default color
6. WHEN two custom categories have the same color, THE Application SHALL allow it without warning or error

### Requirement 6: Persist Custom Categories

**User Story:** As a user, I want my custom categories to persist across browser sessions, so that I don't lose my customization.

#### Acceptance Criteria

1. WHEN the application loads, THE Application SHALL retrieve all custom categories from Local_Storage
2. WHEN the application loads, THE Application SHALL validate custom category data and remove invalid entries
3. IF custom category data is corrupted or invalid, THE Application SHALL initialize with only predefined categories and notify the user
4. IF a storage-related error affects custom categories, THEN THE Application SHALL notify the user
5. IF Local_Storage persistence takes longer than 200 milliseconds, THEN THE Application SHALL fail the operation and display an error message to the user
6. WHEN a custom category is created, updated, or deleted, THE Application SHALL persist the change within 200 milliseconds
7. THE Application SHALL store custom categories separately from expenses in Local_Storage

### Requirement 7: Category Manager UI

**User Story:** As a user, I want a dedicated interface to manage my custom categories, so that I can easily create, edit, and delete categories.

#### Acceptance Criteria

1. THE Application SHALL provide a "Manage Categories" button or link accessible from the main interface
2. WHEN a user clicks "Manage Categories", THE Application SHALL display the Category_Manager interface
3. THE Category_Manager SHALL display all custom categories in a list with their names and colors
4. THE Category_Manager SHALL display predefined categories in a separate section marked as non-editable
5. THE Category_Manager SHALL provide a form to create new custom categories with name and color inputs
6. THE Category_Manager SHALL provide edit and delete buttons for each custom category

### Requirement 8: Visualization Integration

**User Story:** As a user, I want custom categories to appear in the spending breakdown chart, so that I can visualize my spending across all categories.

#### Acceptance Criteria

1. WHEN expenses exist in custom categories, THE Application SHALL include those categories in the spending breakdown chart
2. THE Application SHALL use the custom category's assigned color in the chart
3. WHEN an Orphaned_Expense exists, THE Application SHALL include it in the chart with its original category name and a default color
4. THE Application SHALL sort chart categories with predefined categories first, then custom categories alphabetically
5. THE Application SHALL calculate percentages for custom categories using the same logic as predefined categories

### Requirement 9: Monthly Summary Integration

**User Story:** As a user, I want custom categories to be included in monthly summary calculations, so that I can see accurate spending statistics.

#### Acceptance Criteria

1. WHEN calculating the top spending category for the month, THE Application SHALL consider both predefined and custom categories
2. WHEN the top spending category is a custom category, THE Application SHALL display the custom category name immediately
3. THE Application SHALL calculate total monthly expenses including expenses in custom categories
4. WHEN an Orphaned_Expense exists, THE Application SHALL include its amount in the monthly total calculation

### Requirement 10: Data Migration and Compatibility

**User Story:** As a developer, I want the custom categories feature to be backward compatible with existing data, so that users don't lose their expense history.

#### Acceptance Criteria

1. WHEN the application loads with existing expense data that uses only predefined categories, THE Application SHALL continue to work without requiring data migration
2. WHEN a user creates the first custom category, THE Application SHALL not affect existing expenses
3. WHEN maintaining data structures, THE Application SHALL allow data structure maintenance to succeed independently of application compatibility
4. IF an expense references a category name that no longer exists, THE Application SHALL treat it as an Orphaned_Expense
5. THE Application SHALL preserve the original createdAt timestamp and ID for all existing expenses during any category operations

### Requirement 11: Category Validation

**User Story:** As a user, I want clear validation messages when creating or editing categories, so that I understand what went wrong.

#### Acceptance Criteria

1. WHEN a user enters an invalid category name, THE Application SHALL display a specific error message explaining the validation rule
2. WHEN a user attempts to create a duplicate category, THE Application SHALL display the existing category name in the error message
3. WHEN a user enters a valid keystroke in a category name or color field, THE Application SHALL clear any previous error messages immediately
4. THE Application SHALL validate category names to allow letters, numbers, spaces, and common punctuation (hyphens, apostrophes)
5. WHEN a user enters disallowed special characters in a category name, THE Application SHALL display an error message listing allowed characters

### Requirement 12: Category Limits

**User Story:** As a user, I want to understand any limits on custom categories, so that I can plan my categorization system appropriately.

#### Acceptance Criteria

1. THE Application SHALL allow users to create up to 50 custom categories
2. WHEN a user attempts to create a custom category beyond the limit, THE Application SHALL prevent the creation and display a message indicating the maximum number reached
3. WHEN approaching the category limit (at 45 custom categories), THE Application SHALL display a warning message showing remaining slots
4. THE Application SHALL display the current count of custom categories in the Category_Manager interface
5. THE Application SHALL calculate the category limit based only on custom categories, not including predefined categories

