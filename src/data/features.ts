export interface Marker { x: number; y: number }
export interface Feature {
  slug: string
  nav: string
  icon: 'split' | 'tab' | 'catalogue' | 'pricing' | 'ordering' | 'discounts' | 'reports' | 'backups'
  /** Six words or fewer. */
  headline: string
  /** One plain sentence. */
  sentence: string
  steps: [string, string, string]
  shot: { file: string; alt: string; markers: [Marker, Marker, Marker] }
  before: string[]
  after: string[]
  tech: { h: string; p: string }[]
  seo: string
  /** Related things that are not released yet. Shown with a "Coming soon" pill. */
  soon?: string[]
  help?: { href: string; label: string }
  /** Bento tile: short headline and CSS object-position for the screenshot crop. */
  cardShot: string
  cardAlt: string
  crop: string
}

export const features: Feature[] = [
  {
    slug: 'checkout',
    nav: 'Checkout',
    icon: 'split',
    headline: 'Split one sale across any payments',
    sentence: 'Cash, debit, credit, e-transfer, store credit or a mix. The 2% fee is on credit only.',
    steps: [
      'Type how much goes on this payment.',
      'Pick debit or credit. A credit fee shows right there.',
      'Charge it, then repeat for the rest of the bill.',
    ],
    shot: {
      file: 'checkout-split',
      alt: 'Vantis payment window with 25.00 entered, Credit selected, a 2% credit card surcharge of 50 cents shown and a Charge $25.50 button',
      markers: [{ x: 50, y: 45 }, { x: 50, y: 61 }, { x: 64, y: 70 }],
    },
    before: ['Ring it up three times, or say it can\'t be done.', 'Work out the card fee on a calculator.'],
    after: ['One sale, any mix of payments.', 'The fee is worked out for you, card by card.', 'Scan an item and it goes straight into the cart.', 'For prescriptions, type the Rx number and price. HST stays off.', 'The customer\'s screen shows the real total.'],
    soon: ['Card terminals that connect straight to Vantis'],
    help: { href: '/help/hardware-setup', label: 'Set up your hardware' },
    tech: [
      { h: 'How the credit fee is calculated', p: 'The fee is floor(cents × 0.02), worked in whole cents and applied to credit payments only. Each card line is calculated on its own, so a split sale never drifts by a cent.' },
      { h: 'One transaction ID per card', p: 'Each card line keeps its own transaction ID, so a refund can go back to the right card.' },
      { h: 'Store credit and e-transfer', p: 'Both are payment types like any other. Store credit draws down the customer balance and is recorded on their tab.' },
    ],
    seo: 'Split a sale across cash, debit, credit, e-transfer and store credit. The 2% credit surcharge applies only to the card being charged.',
    cardShot: 'checkout-split',
    cardAlt: 'Split payment window in Vantis',
    crop: '50% 55%',
  },
  {
    slug: 'customer-tabs',
    nav: 'Customer tabs',
    icon: 'tab',
    headline: 'Customer tabs that settle arguments',
    sentence: 'Put it on the tab, take payment later, and show every charge and payment.',
    steps: [
      'Open the customer and see what they owe.',
      'Read each charge and payment, with date and staff name.',
      'Open the purchase history to show the sales behind it.',
    ],
    shot: {
      file: 'customer-tab',
      alt: 'Vantis customer tab showing separate charge and payment lines with dates and staff names, and a balance of $42.00 owed',
      markers: [{ x: 45, y: 16.5 }, { x: 94, y: 41 }, { x: 41, y: 89 }],
    },
    before: ['"I only owe twenty dollars." Nobody can prove it.', 'You write off the difference to keep the peace.'],
    after: ['Every line is dated and has a name on it.', 'What they owe right now is at the top.', 'You show the exact sales at the counter.'],
    help: { href: '/help/import-customers', label: 'Bring your tab balances over' },
    tech: [
      { h: 'A ledger, not a running number', p: 'The balance is the sum of the ledger lines. It is rebuilt from them, so the number on screen and the lines underneath cannot drift apart.' },
      { h: 'Full breakdown on demand', p: 'Vantis can list the sales and items behind any balance whenever you ask.' },
      { h: 'Part-payments and applied balances', p: 'These are separate ledger events with their own timestamps.' },
    ],
    seo: 'Customer tabs where every charge and payment is its own dated line. Show a customer exactly which sales make up what they owe.',
    cardShot: 'customer-tab',
    cardAlt: 'Customer tab ledger in Vantis',
    crop: '40% 12%',
  },
  {
    slug: 'catalogue',
    nav: 'Catalogue',
    icon: 'catalogue',
    headline: 'Load your McKesson catalogue fast',
    sentence: 'Upload the file and 52,000+ products are ready to search and scan.',
    steps: [
      'Choose the McKesson file from your computer.',
      'See how many items are new, repriced or discontinued.',
      'Scan any barcode at the counter and it is found.',
    ],
    shot: {
      file: 'catalogue-refresh',
      alt: 'Vantis McKesson catalogue import showing a successful import of 52,418 products with 1846 repriced and 27 discontinued, and a list of new items with cost and retail price',
      markers: [{ x: 50, y: 40 }, { x: 33, y: 58 }, { x: 78.5, y: 69 }],
    },
    before: ['Each update wipes out prices you set by hand.', 'You check hundreds of items afterwards.'],
    after: ['Your hand-set prices stay put.', 'Items that leave the file are flagged, never deleted.', 'Discontinued items stay sellable while stock lasts.', 'A Kohl & Frisch price file can update costs on products you already carry.'],
    soon: ['Loading the full Kohl & Frisch catalogue as new products'],
    help: { href: '/help/catalogue-file', label: 'Get your catalogue file' },
    tech: [
      { h: 'Reads the WEBCAT file as it comes', p: 'The import reads McKesson\'s WEBCAT file byte for byte, with no spreadsheet step in between that could mangle a barcode or a leading zero.' },
      { h: 'Per-field overrides', p: 'Overrides are tracked per field. A price you set by hand survives a refresh while the cost beside it still updates.' },
      { h: 'Flag, never delete', p: 'An item that leaves the file is marked discontinued. It is never removed, and it remains sellable if stock is on hand.' },
    ],
    seo: 'Load your McKesson catalogue in minutes. Keep your hand-set prices, flag discontinued items, and never lose a product.',
    cardShot: 'catalogue-refresh',
    cardAlt: 'McKesson catalogue import in Vantis',
    crop: '50% 75%',
  },
  {
    slug: 'pricing-engine',
    nav: 'Pricing engine',
    icon: 'pricing',
    headline: 'Set your markups once',
    sentence: 'Pick a markup for each cost range. Prices follow when costs change.',
    steps: [
      'Set a markup percentage for each cost range.',
      'Save, and every shelf price is recalculated.',
      'Check the preview of what will change first.',
    ],
    shot: {
      file: 'pricing-tiers',
      alt: 'Vantis pricing tiers screen with a markup percentage for each cost range, a save button, and a preview of price changes',
      markers: [{ x: 64, y: 19 }, { x: 85.7, y: 55 }, { x: 18.6, y: 66 }],
    },
    before: ['One flat markup is too thin on cheap items.', 'You fix prices one at a time.'],
    after: ['Each cost range gets its own markup.', 'Prices update by themselves.', 'Any item can be set to a price of your own.'],
    soon: ['Using your supplier\'s retail price instead of a markup'],
    help: { href: '/help/pricing-setup', label: 'Set your prices' },
    tech: [
      { h: 'The formula', p: 'Retail = cost × (1 + markup%), applied exactly with no rounding in between.' },
      { h: 'Tiers set the default', p: 'A tier gives the starting price from supplier cost. A price you set by hand on one item overrides it and survives every catalogue refresh.' },
      { h: 'Works with the catalogue', p: 'Costs come from the McKesson file. When it updates, only items without a hand-set price are repriced.' },
    ],
    seo: 'Set markups by cost range once. Shelf prices update when costs change, and any item can be set to a price of your own.',
    cardShot: 'pricing-tiers',
    cardAlt: 'Markup tiers in Vantis',
    crop: '50% 20%',
  },
  {
    slug: 'ordering',
    nav: 'Ordering',
    icon: 'ordering',
    headline: 'Reorders built for you',
    sentence: 'Vantis suggests what to reorder and builds your McKesson or Kohl & Frisch order.',
    steps: [
      'Turn on stock tracking and set your reorder rules.',
      'Check the suggested order, then approve it.',
      'Export it, place it with your supplier, and receive it in Vantis.',
    ],
    shot: { file: 'ordering', alt: 'Vantis ordering screen with suggested reorders for McKesson Canada and Kohl & Frisch, with order quantities and a Create draft order button', markers: [{ x: 10.7, y: 31.5 }, { x: 68.6, y: 44 }, { x: 88.3, y: 66 }] },
    before: ['You walk the shelves with a notepad.', 'You find out you are out when a customer asks.'],
    after: ['Suggestions come from what you sell.', 'Cashiers can flag "we\'re out of this".', 'Controlled substances are never ordered automatically.'],
    soon: ['Sending orders straight to McKesson or Kohl & Frisch from inside Vantis'],
    tech: [
      { h: 'How quantities are worked out', p: 'Use minimum and maximum levels, or let Vantis use recent sales (28 days by default), delivery lead time and safety days. Quantities round up to whole selling units.' },
      { h: 'Sending an order', p: 'Today you export a PDF, CSV or quick-order list, place it with your supplier and mark it sent. Nothing is sent without a person.' },
      { h: 'Stock tracking is your choice', p: 'It is off until you turn it on. Enter your starting counts first so suggestions make sense.' },
    ],
    seo: 'Suggested reorders for McKesson and Kohl & Frisch, built from what you sell. Approve, export and receive orders inside Vantis.',
    cardShot: 'ordering',
    cardAlt: 'Suggested reorders in Vantis',
    crop: '0% 0%',
  },
  {
    slug: 'discounts',
    nav: 'Discounts',
    icon: 'discounts',
    headline: 'Discounts without the mental math',
    sentence: 'Take dollars or percent off one item or the whole bill, with a reason.',
    steps: [
      'Choose one item, or the whole bill.',
      'Enter a dollar amount or a percentage.',
      'Add a reason and apply. The total updates right away.',
    ],
    shot: { file: 'checkout-cart', alt: 'Vantis checkout with a Disc. button on every item and a Disc. button for the whole bill beside the Pay button', markers: [{ x: 80.6, y: 33.8 }, { x: 27.7, y: 73.4 }, { x: 90.5, y: 68 }] },
    before: ['You work it out on a calculator.', 'Nobody remembers why the price was lower.'],
    after: ['Vantis does the math.', 'The reason and the staff name are saved with the sale.', 'Need an item that is not in the catalogue? Add it at your own price.'],
    tech: [
      { h: 'What is saved', p: 'Each discount records the original amount, the final amount, the reason if you typed one, and who applied it.' },
      { h: 'Tax follows the discount', p: 'HST is worked out after discounts, so you never charge tax on money you took off.' },
    ],
    seo: 'Discount one item or the whole bill in dollars or percent. The reason and staff name are saved with the sale.',
    cardShot: 'checkout-cart',
    cardAlt: 'Discount buttons at checkout in Vantis',
    crop: '50% 90%',
  },
  {
    slug: 'reports',
    nav: 'Reports',
    icon: 'reports',
    headline: 'Reports that match the till',
    sentence: 'Refunds come off your sales, so the number you see is the number you kept.',
    steps: [
      'Open Reports to see today and this month.',
      'Check that returns are taken off the gross.',
      'Look at what customers still owe on tabs.',
    ],
    shot: {
      file: 'reports',
      alt: 'Vantis dashboard showing gross, returns and net sales for today and this month, with tab balances outstanding',
      markers: [{ x: 45.7, y: 37 }, { x: 46, y: 41.5 }, { x: 94, y: 90 }],
    },
    before: ['The report says one thing and the till says another.', 'Sunday evenings go to a spreadsheet.'],
    after: ['Gross, returns and net, side by side.', 'Payment types and profit, by day, date range or product.', 'A tab paid off today shows up today.'],
    tech: [
      { h: 'Per-line tax', p: 'The product report works out tax line by line, and nets out refunds and discounts before totalling.' },
      { h: 'Settlement date', p: 'A product paid for through a customer tab is reported on the date the debt was settled.' },
    ],
    seo: 'End-of-day reports that match the till. Refunds come off the totals, and tab payments show on the day they were made.',
    cardShot: 'reports',
    cardAlt: 'Dashboard report in Vantis',
    crop: '50% 40%',
  },
  {
    slug: 'backups-and-staff',
    nav: 'Backups and staff',
    icon: 'backups',
    headline: 'Backups you can trust',
    sentence: 'Vantis saves a copy, checks it, and keeps cashiers out of manager screens.',
    steps: [
      'Plug in a USB drive and pick it as your destination.',
      'Press Manual Backup Now. Vantis also asks at logout.',
      'Read the green note to confirm it worked.',
    ],
    shot: {
      file: 'backups',
      alt: 'Vantis backup settings showing a successful backup to a USB drive, a Manual Backup Now button, and a prompt to back up on logout',
      markers: [{ x: 10, y: 61 }, { x: 9, y: 82.5 }, { x: 29, y: 42 }],
    },
    before: ['No idea if a backup would restore.', 'Any cashier can open any screen.'],
    after: ['Every backup is checked after it is saved.', 'Copies go to USB, Google Drive or a folder you choose.', 'Refunds need a manager and are logged with a name and time.', 'Updates install on their own after hours, never mid-sale.'],
    help: { href: '/help/backups', label: 'Set up backups' },
    tech: [
      { h: 'What a backup contains', p: 'Each backup writes a SQLite copy and readable JSON exports side by side. A SHA-256 checksum is computed for every file before Vantis reports the backup as done.' },
      { h: 'Retention', p: 'Old backups are cleared after 30 days at each destination, so a drive does not fill up.' },
      { h: 'Roles are enforced in the app', p: 'Manager-only screens are closed to cashier logins. Every refund, void and discount is tied to a user and a timestamp.' },
    ],
    seo: 'Backups that are checked after saving, to USB, Google Drive or a folder you choose. Manager and cashier roles, and refunds that need approval.',
    cardShot: 'backups',
    cardAlt: 'Backup settings in Vantis',
    crop: '30% 40%',
  },
]

export const featureBySlug = Object.fromEntries(features.map((f) => [f.slug, f]))
