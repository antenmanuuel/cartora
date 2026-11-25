# Cartora — AI Shopping & Spending Intelligence

## 1. Product objective

Design and build a premium, interactive, mobile-first application prototype named Cartora.

**Name:** Cartora

**Subtitle:** AI Shopping & Spending Intelligence

**Tagline:** Scan. Understand. Shop smarter.

Cartora is an AI-powered receipt scanner, spending analytics platform, purchase history manager, and personalized shopping assistant.

Users can scan receipts from any store, merchant, restaurant, or independent business, automatically extract purchase information, analyze spending, track frequently purchased products, compare historical prices, and generate customized shopping lists through a conversational AI assistant.

The prototype will serve as the visual and interaction reference for a production React Native application built with Expo and TypeScript.

Do not create a marketing website. Build the actual interactive application experience.

## 2. Technology

Use:

- React
- TypeScript
- Tailwind CSS
- Lucide icons
- Recharts
- Reusable UI components
- Local mock services
- Local state persistence

The production application will use React Native, Expo, Expo Router, NativeWind, Zustand, TanStack Query, and Victory Native.

Design interactions that can be reproduced using native React Native components.

Do not implement paid cloud services, real authentication, a production backend, or actual AI integrations.

Clearly identify simulated OCR and AI functionality.

Separate mock service logic from presentation components.

## 3. Design direction

Create a premium consumer application inspired by native Apple applications and modern personal finance products.

The interface should feel refined, functional, and approachable.

### Color palette

- Primary forest green: #164E3E
- Accent emerald: #10B981
- Light background: #F7F8FA
- Light card background: #FFFFFF
- Primary text: #17211D
- Secondary text: #6B7280
- Dark background: #101714
- Dark card background: #1C2721

Use semantic colors for warnings, errors, and positive indicators.

### Typography

Use a system font stack resembling Apple's native typography.

Include:

- Large financial figures
- Clear section headings
- Medium-weight labels
- Readable supporting text
- Consistent typography scales

### Visual principles

- Minimalist layouts
- Generous whitespace
- Consistent 8-point spacing system
- Rounded cards
- Subtle borders
- Restrained shadows
- Accessible contrast
- Smooth micro-interactions
- Touch-friendly controls
- Native-looking navigation
- Light and dark modes

Avoid:

- Generic SaaS dashboard layouts
- Desktop-first sidebars
- Excessive gradients
- Excessive glassmorphism
- Oversized headings
- Hover-dependent interactions
- Decorative elements that do not improve usability

Design primarily for modern iPhone screens.

Adapt gracefully to desktop widths.

## 4. Navigation

Create five persistent bottom navigation tabs:

1. Home
2. Receipts
3. Analytics
4. Shopping Lists
5. AI Assistant

Include a prominent Scan Receipt action on Home and Receipts.

Include a profile button that opens Settings.

Use native-looking navigation bars, bottom sheets, segmented controls, modal screens, and safe area spacing.

All major navigation links and buttons must work.

## 5. Onboarding

Create three polished onboarding screens.

### Scan

Title: Every receipt, organized.

Explain that users can scan receipts from any merchant and automatically extract purchase information.

### Understand

Title: Know where your money goes.

Explain spending trends, merchant comparisons, category breakdowns, and historical prices.

### Shop smarter

Title: Your shopping habits, understood.

Explain personalized shopping lists and conversational AI recommendations.

Include:

- Get started
- Sign in
- Create account
- Demo mode

Authentication should be simulated.

## 6. Home dashboard

Create a personalized overview.

### Header

- Greeting
- Current date
- Profile button
- Notification icon

### Spending summary

Display:

- Monthly spending
- Weekly spending
- Previous-period comparison
- Mini spending trend chart
- Number of receipts
- Number of merchants visited

Include a weekly/monthly toggle.

### Quick actions

- Scan receipt
- Ask AI
- Create shopping list
- View analytics

### Recent receipts

Show:

- Merchant name
- Merchant initials or icon
- Purchase date
- Number of products
- Receipt total

Selecting a receipt must open its detail screen.

### Frequently purchased products

Display a compact collection showing:

- Product name
- Purchase frequency
- Last recorded price
- Preferred merchant

### Suggested restock items

Show recommendations derived from mock purchase history.

Example:

"Milk — usually purchased every seven days. Last purchased nine days ago."

Allow users to add suggested items to a shopping list.

### Budget overview

Show monthly budget progress and remaining amount.

### AI assistant preview

Include suggested prompts:

- Create my usual shopping list
- How much did I spend this month?
- What should I consider restocking?

Keep Home concise and avoid duplicating the entire Analytics screen.

## 7. Universal receipt scanning

Support a simulated scanning workflow for receipts from any merchant.

Do not require users to select a predefined merchant before scanning.

### Scanner screen

Include:

- Camera preview area
- Receipt positioning guide
- Capture button
- Flash control
- Photo library import
- Close button
- Scanning instructions

Use image upload or simulated capture.

Do not claim actual OCR is connected.

### Processing screen

Display progress stages:

- Reading receipt
- Identifying merchant
- Extracting products
- Categorizing items
- Validating totals

### Receipt review screen

Display:

- Receipt image preview
- Detected merchant name
- Editable merchant information
- Merchant location
- Purchase date
- Purchase time
- Currency
- Product rows
- Product quantities
- Unit prices
- Categories
- Line totals
- Discounts
- Subtotal
- Tax
- Tips when applicable
- Total amount

Allow users to edit fields, add products, remove products, and correct uncertain information.

Include Save Receipt and Rescan buttons.

When a receipt is saved, update the mock receipt history, merchant list, product history, and spending analytics.

## 8. Dynamic merchant support

Cartora must support any merchant.

Examples of Costco, Walmart, Target, Aldi, or Trader Joe's are synthetic data examples only.

Include independent businesses such as:

- Local supermarkets
- Indian grocery stores
- Cafés
- Restaurants
- Pharmacies
- Gas stations
- Clothing stores
- International retailers

Demonstrate this workflow:

1. Scan a receipt from a previously unknown merchant.
2. Display the detected merchant name.
3. Allow the merchant name to be corrected.
4. Save the receipt.
5. Automatically add the merchant to receipt filters.
6. Automatically include it in spending analytics.
7. Allow users to generate a shopping list for that merchant.

Support merchant brands and individual store locations.

Use merchant initials or category icons rather than requiring retailer logos.

Do not hardcode merchant options in filters or shopping list generation.

## 9. Receipt library

Create a searchable receipt history screen.

### Search

Support searching by:

- Merchant
- Product
- Receipt contents

### Filters

Include:

- Exact date
- Date range
- Merchant
- Store location
- Category
- Product
- Minimum amount
- Maximum amount
- Currency

Date presets:

- Today
- Yesterday
- This week
- Last week
- This month
- Last month
- Last 30 days
- Last 90 days
- This year
- Custom date range

Merchant options must populate dynamically from saved receipt data.

### Sorting

- Newest first
- Oldest first
- Highest amount
- Lowest amount

Display:

- Matching receipt count
- Total filtered spending
- Active filter indicators

Group receipts by purchase date where appropriate.

### Receipt detail screen

Show:

- Merchant details
- Location
- Purchase date and time
- Original receipt image
- Products
- Categories
- Quantities
- Unit prices
- Discounts
- Subtotal
- Tax
- Total

Include actions for:

- Edit
- Delete
- Share
- Export

Selecting a product should open its product detail page.

## 10. Analytics dashboard

Create a comprehensive mobile spending analytics experience.

### Global filters

- Weekly
- Monthly
- Quarterly
- Yearly
- Custom date range
- Merchant
- Category
- Product

All relevant charts and metrics must update from the same underlying mock receipt dataset.

### Spending overview

Display:

- Total spending
- Average daily spending
- Average transaction amount
- Number of receipts
- Number of merchant visits
- Unique merchants
- Total products purchased
- Unique products purchased
- Previous-period spending comparison

### Spending trends

Create interactive:

- Bar charts
- Line charts
- Daily spending trends
- Weekly spending trends
- Monthly spending trends
- Yearly spending trends
- Previous-period comparisons

Include chart tooltips and selectable data points.

### Spending by merchant

Create a ranked horizontal bar chart showing:

- Merchant name
- Total spending
- Percentage of spending
- Visit count
- Average transaction amount

Selecting a merchant opens its analytics page.

### Spending by category

Create an interactive donut chart and category breakdown.

Include:

- Groceries
- Produce
- Dairy
- Meat
- Beverages
- Household
- Personal care
- Pharmacy
- Electronics
- Dining
- Transportation
- Other

Show total spending and percentage breakdown.

Selecting a category opens category-specific purchases and analytics.

### Spending by product

Create a ranked list displaying:

- Product name
- Total spending
- Purchase count
- Total quantity
- Last recorded price

### Frequently purchased products

Display:

- Product name
- Purchase count
- Total quantity
- Total spending
- Average price
- Last recorded price
- Preferred merchant
- Last purchase date
- Typical purchase interval

Support sorting by frequency, spending, quantity, and recency.

### Price intelligence

Display:

- Products with increasing historical prices
- Products with decreasing historical prices
- Historical merchant price comparisons
- Frequently purchased product price trends

Clearly label historical prices.

### Budget tracking

Display progress for:

- Monthly overall budget
- Grocery budget
- Household budget
- Personal care budget
- Merchant-specific budgets

Allow budgets to be created and edited.

## 11. Merchant detail screen

Display:

- Merchant name
- Merchant category
- Locations
- Total spending
- Total visits
- Average transaction amount
- Spending trend
- Frequently purchased products
- Recent receipts
- Historical product prices
- Typical shopping frequency

Include a Generate Shopping List button.

The generated list must use the selected merchant's mock purchase history.

Support merchants added during the scanning workflow.

## 12. Product detail screen

Display:

- Product name
- Brand when available
- Category
- Package size
- Purchase frequency
- Total quantity
- Total product spending
- Last recorded price
- Average historical price
- Lowest historical price
- Highest historical price
- Last purchase date
- Estimated next purchase date

Include:

- Historical price line chart
- Merchant price comparison
- Purchase history
- Related receipts
- Add to Shopping List button

Clearly distinguish historical prices from current prices.

## 13. Category detail screen

Display:

- Category name
- Total spending
- Percentage of overall spending
- Spending trends
- Frequently purchased products
- Merchant breakdown
- Related receipts
- Budget progress

Allow users to generate a shopping list for the selected category.

## 14. Shopping Lists

Create a dedicated Shopping Lists tab.

Display:

- Active lists
- AI-generated lists
- Recently completed lists
- Archived lists

Include actions to:

- Create a new list
- Generate with AI
- Open an existing list
- Duplicate a list
- Archive a list
- Delete a list

### Shopping list detail

Display:

- List name
- Merchant or merchants
- Estimated total
- Budget
- Remaining budget
- Completion progress

Each product row should support:

- Checkbox
- Product name
- Quantity
- Estimated price
- Merchant
- Category
- Editing
- Removal

Users should be able to:

- Add items manually
- Change quantities
- Check off items
- Remove items
- Reorder items
- Group by category
- Group by merchant
- Share lists
- Copy lists
- Mark lists as completed

Totals must update dynamically.

## 15. AI Assistant

Create a dedicated conversational shopping and spending assistant.

The interface should feel purpose-built rather than like a generic chatbot.

### Empty state

Display:

"Your shopping history, made useful."

Include suggested prompts organized into:

- Shopping lists
- Spending insights
- Purchase history
- Product prices
- Merchant comparisons

### Chat interface

Include:

- Conversation history
- User messages
- Assistant messages
- Text input
- Send button
- New conversation button
- Suggested follow-up questions
- Simulated streaming states
- Loading indicators

### Example AI requests

- Create my usual shopping list.
- Create a shopping list for my local grocery store.
- Create a shopping list under $100.
- Make a high-protein grocery list.
- Create a list without dairy products.
- Create a list from products I bought last month.
- What are my most frequently purchased products?
- How much did I spend last month?
- Show my receipts from last week.
- Compare spending across my two most frequently visited merchants.
- When did I last buy eggs?
- What should I consider restocking?
- Add bananas and remove bread.
- Reduce this shopping list to $50.

Use deterministic mock services to demonstrate representative requests.

Clearly explain that the prototype does not contain a real LLM or RAG pipeline.

## 16. Interactive AI-generated shopping lists

When a user requests a shopping list, render a structured shopping list card directly inside the conversation.

Example request:

"Create a grocery shopping list under $75 based on my usual purchases, excluding dairy."

Example list:

- Chicken breast — $19.99
- Eggs — $7.49
- Basmati rice — $18.99
- Bananas — $1.99
- Avocados — $6.99
- Mixed vegetables — $8.49
- Bread — $4.99

Estimated subtotal: $68.93

Remaining budget before tax: $6.07

Include:

- Interactive checkboxes
- Editable quantities
- Product removal
- Merchant information
- Estimated prices
- Estimated total
- Budget progress
- Remaining budget
- Historical price disclaimer
- Save Shopping List button
- Modify with AI button

Saved lists must immediately appear in the Shopping Lists tab.

Allow the user to modify a generated list through representative conversational follow-ups.

Example:

User: Create my usual shopping list under $100.

Assistant: Generates a shopping list.

User: Remove dairy and reduce the budget to $75.

Assistant: Updates the list and recalculates the total.

User: Save this list.

Assistant: Saves the list.

Merchant-specific lists must work for dynamically created merchants.

Do not imply that historical prices represent current merchant prices or availability.

## 17. AI analytics responses

Allow simulated assistant responses to render structured content such as:

- Spending summaries
- Interactive charts
- Merchant comparisons
- Product price comparisons
- Frequently purchased products
- Receipt cards
- Product cards
- Shopping list cards

Include clickable receipt references with:

- Merchant name
- Purchase date
- Receipt amount

Selecting a receipt reference should open its detail screen.

Support representative conversational context.

For unsupported requests, clearly indicate that the prototype uses simulated responses.

## 18. Settings

Create a settings screen containing:

- Profile
- Preferred merchants
- Shopping preferences
- Dietary preferences
- Currency
- Budgets
- Notification preferences
- Appearance
- Light mode
- Dark mode
- System appearance
- Data export
- Privacy settings
- Receipt data management
- AI conversation management
- Account deletion
- Sign out

Use confirmation dialogs for destructive actions.

## 19. Synthetic data

Create a consistent synthetic dataset covering approximately six months.

Include:

- At least 60 receipts
- At least 50 distinct products
- Multiple merchants
- Independent stores
- Multiple retailer locations
- Multiple categories
- Recurring purchases
- Historical price changes
- Discounts
- Taxes
- Refunds
- Shopping lists
- Monthly budgets

Use a shared underlying dataset rather than independently hardcoding analytics.

Ensure:

- Receipt totals reconcile.
- Merchant totals match receipt history.
- Category totals match the underlying product records and explicitly account for tax and adjustments.
- Product frequency matches distinct purchase occasions.
- Historical prices match receipt line items.
- Filters work consistently.
- Shopping list totals update dynamically.
- Newly added merchants appear throughout the application.

## 20. Functional interaction requirements

Implement:

- Working navigation
- Simulated authentication
- Simulated receipt scanning
- Receipt creation
- Receipt editing
- Receipt deletion
- Dynamic merchant registration
- Merchant search
- Receipt search
- Date filtering
- Merchant filtering
- Product filtering
- Category filtering
- Sorting
- Interactive charts
- Product detail navigation
- Merchant detail navigation
- Category detail navigation
- Shopping list creation
- Shopping list editing
- Shopping list completion
- AI response simulation
- AI shopping list generation
- Saving AI-generated lists
- Budget editing
- Theme switching

Persist appropriate mock data locally so interactions survive a page refresh.

Include loading states, empty states, error states, and confirmation dialogs.

## 21. React Native design handoff

Maintain a design reference that can be used to implement the production application with Claude Code.

Document:

- Color tokens
- Typography scales
- Spacing tokens
- Border radii
- Component variants
- Screen layouts
- Navigation structure
- Interaction patterns
- Bottom sheet behavior
- Chart specifications
- Light and dark themes
- TypeScript interfaces
- Mock API response structures

Prefer UI patterns that map naturally to React Native, Expo Router, NativeWind, and native mobile components.

Do not require browser-specific functionality for essential mobile interactions.

## 22. Final deliverables

Build:

1. Complete interactive mobile-first prototype.
2. Premium design system.
3. Reusable components.
4. Onboarding and authentication screens.
5. Home dashboard.
6. Universal receipt scanning workflow.
7. Receipt management.
8. Dynamic merchant recognition demonstration.
9. Comprehensive spending analytics.
10. Frequently purchased products.
11. Historical price intelligence.
12. Merchant, product, and category detail screens.
13. Shopping list management.
14. Conversational AI assistant.
15. Interactive AI-generated shopping lists.
16. Budget tracking.
17. Light and dark modes.
18. Consistent synthetic data.
19. React Native design handoff documentation.

Start building immediately.

Prioritize a polished, intuitive, functional consumer application rather than a generic dashboard or landing page.