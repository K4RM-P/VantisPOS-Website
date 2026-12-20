export interface Marker { x: number; y: number }
export interface Feature {
  slug: string
  nav: string
  icon: 'split' | 'tab' | 'catalogue' | 'pricing' | 'reports' | 'backups'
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
    sentence: 'Take cash, debit and credit on the same sale. The 2% credit fee only applies to the card being charged.',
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
    after: ['One sale, any mix of payments.', 'The fee is worked out for you, card by card.', 'The customer\'s screen shows the real total.'],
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
    sentence: 'Every charge and payment is its own line, with the date and who rang it in.',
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
    after: ['Every line is dated and has a name on it.', 'You show the exact sales at the counter.'],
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
    after: ['Your hand-set prices stay put.', 'Items that leave the file are flagged, never deleted.', 'Discontinued items stay sellable while stock lasts.'],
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
    after: ['Gross, returns and net, side by side.', 'A tab paid off today shows up today.'],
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
    after: ['Every backup is checked after it is saved.', 'Copies go to USB, Google Drive or a folder you choose.', 'Overrides need a manager and are logged with a name and time.'],
    tech: [
      { h: 'What a backup contains', p: 'Each backup writes a SQLite copy and readable JSON exports side by side. A SHA-256 checksum is computed for every file before Vantis reports the backup as done.' },
      { h: 'Retention', p: 'Old backups are cleared after 30 days at each destination, so a drive does not fill up.' },
      { h: 'Roles are enforced in the app', p: 'Manager-only screens are closed to cashier logins. Every void, discount and override is tied to a user and a timestamp.' },
    ],
    seo: 'Backups that are checked after saving, to USB, Google Drive or a folder you choose. Manager and cashier roles, with every override logged.',
    cardShot: 'backups',
    cardAlt: 'Backup settings in Vantis',
    crop: '30% 40%',
  },
]

export const featureBySlug = Object.fromEntries(features.map((f) => [f.slug, f]))
