export interface Feature {
  slug: string
  nav: string
  title: string
  lead: string
  problem: string
  how: { h: string; p: string }[]
  shots: { file: string; alt: string; caption: string }[]
  details: { h: string; p: string }[]
  seo: string
  cardShot: string
  cardAlt: string
}

export const features: Feature[] = [
  {
    slug: 'checkout',
    nav: 'Checkout',
    title: 'Split a sale any way the customer wants',
    lead: 'Cash, debit, credit, e-transfer and store credit, in any mix. Two cards on one sale is fine, and the 2% credit surcharge only applies to the card being charged.',
    problem: 'A customer wants to put $20 on cash and the rest on two different cards. My old system made me ring it up three times, or told me it could not be done.',
    how: [
      { h: 'Add tenders one at a time', p: 'Take part of the total in cash, part on a debit card, and the rest on credit. The balance left to pay updates after every line.' },
      { h: 'The surcharge stays with the card', p: 'The 2% credit surcharge is worked out on the amount going on that credit card, and nowhere else. Cash and debit lines never carry it.' },
      { h: 'The customer sees the real number', p: 'The customer-facing second screen shows the exact total the terminal is about to charge, and it changes as each tender is added.' },
    ],
    shots: [
      { file: 'checkout-split', alt: 'Vantis checkout screen with a sale split across cash and two credit cards, each card showing its own surcharge', caption: 'A sale split across cash and two cards' },
      { file: 'checkout-cart', alt: 'Vantis checkout screen with a cart of four front-store items and a running total', caption: 'The cart at the front counter' },
    ],
    details: [
      { h: 'How the surcharge is calculated', p: 'The surcharge is floor(cents × 0.02), worked in whole cents and applied to credit tenders only. There is no rounding drift across a split sale, because each card line is calculated on its own.' },
      { h: 'One transaction ID per card', p: 'Each card line keeps its own transaction ID, so a refund can go back to the right card.' },
      { h: 'Store credit and e-transfer', p: 'Both are tender types like any other. Store credit draws down the customer balance and is recorded on their tab.' },
    ],
    seo: 'Split a sale across cash, debit, credit, e-transfer and store credit. The 2% credit surcharge applies only to the card being charged.',
    cardShot: 'checkout-split',
    cardAlt: 'Split-tender payment screen in Vantis',
  },
  {
    slug: 'customer-tabs',
    nav: 'Customer tabs',
    title: 'Customer tabs you can explain',
    lead: 'Every charge and payment is its own line, with the date and who rang it in. When someone asks why they owe $42, show them the exact sales and items.',
    problem: 'A regular says she only owes twenty dollars. I say forty-two. Neither of us can prove it, so I write off the difference to keep the peace.',
    how: [
      { h: 'One line per event', p: 'A charge, a payment and an applied credit each get their own line. Nothing is overwritten and nothing disappears.' },
      { h: 'Who and when', p: 'Each line shows the date, the time and the staff member who rang it in, plus the station it came from.' },
      { h: 'Show the sales behind the balance', p: 'Open any balance and see which past sales and which items make it up. You can hand the customer the answer at the counter.' },
    ],
    shots: [{ file: 'customer-tab', alt: 'Vantis customer tab showing separate charge and payment lines with dates and staff names, ending in a balance of $42.00', caption: 'A customer tab, line by line' }],
    details: [
      { h: 'A ledger, not a running number', p: 'The balance is the sum of the ledger lines. It is always rebuilt from them, so the number on screen and the lines underneath cannot drift apart.' },
      { h: 'Full breakdown on demand', p: 'Vantis can reconstruct the full list of sales and items behind any balance whenever you ask.' },
      { h: 'Short-pays and applied balances', p: 'Part-payments and balances brought into a later sale are separate ledger events with their own timestamps.' },
    ],
    seo: 'Customer tabs where every charge and payment is its own dated line. Show a customer exactly which sales make up what they owe.',
    cardShot: 'customer-tab',
    cardAlt: 'Customer tab ledger in Vantis',
  },
  {
    slug: 'catalogue',
    nav: 'Catalogue',
    title: 'Your McKesson catalogue, loaded in minutes',
    lead: 'Upload the file and 52,000+ products are searchable and scannable. When a new file comes in, you see what will change first, your hand-set prices stay put, and nothing on your shelf gets deleted.',
    problem: 'Every catalogue update wiped out the prices I set by hand. Now I check a few hundred items after each one, and I still miss some.',
    how: [
      { h: 'Load the whole catalogue', p: 'Upload your McKesson file and every product is there to search or scan, including items you do not stock yet, so a scan always finds something.' },
      { h: 'Preview before anything changes', p: 'A new file shows you how many items would be repriced and which ones dropped out of the file. You approve it, or you walk away.' },
      { h: 'Your prices stay yours', p: 'Fields you edited by hand are left alone. Discontinued items are flagged and stay sellable while there is stock on the shelf.' },
    ],
    shots: [{ file: 'catalogue-refresh', alt: 'Vantis catalogue refresh preview listing added, changed and unchanged products before the import is applied', caption: 'The refresh preview, before anything is saved' }],
    details: [
      { h: 'Reads the WEBCAT file as it comes', p: 'The import reads McKesson\'s WEBCAT file byte for byte, with no spreadsheet step in between that could mangle a barcode or a leading zero.' },
      { h: 'Per-field overrides', p: 'Overrides are tracked per field. A price you set by hand survives a refresh while the cost beside it still updates.' },
      { h: 'Flag, never delete', p: 'An item that leaves the file is marked discontinued. It is never removed, and it remains sellable if stock is on hand.' },
    ],
    seo: 'Load your McKesson catalogue in minutes. Preview every change before it saves, keep your hand-set prices, and never lose an item.',
    cardShot: 'catalogue-refresh',
    cardAlt: 'Catalogue refresh preview in Vantis',
  },
  {
    slug: 'pricing-engine',
    nav: 'Pricing engine',
    title: 'Set your markups once',
    lead: 'Give each cost range its own markup. Prices update themselves when costs change, and you can pin any item to a price of your own.',
    problem: 'One flat markup is too thin on cheap items and too heavy on expensive ones. I end up fixing prices one at a time.',
    how: [
      { h: 'A markup for each cost range', p: 'Set one markup for items that cost under $5, another for $5 to $20, and so on. You choose the ranges.' },
      { h: 'Prices follow costs', p: 'When a new catalogue changes a cost, the shelf price is recalculated for you. No item-by-item work.' },
      { h: 'Pin the exceptions', p: 'Matching a competitor, or selling something at a loss to bring people in? Pin that item to a price and the tiers leave it alone.' },
    ],
    shots: [{ file: 'pricing-tiers', alt: 'Vantis pricing tiers screen with a markup percentage set for each cost range and a pinned item', caption: 'Markup tiers by cost range' }],
    details: [
      { h: 'Tiers set the default', p: 'A tier gives the starting price from supplier cost. A pinned price overrides it for that one item and survives every catalogue refresh.' },
      { h: 'Works with the catalogue', p: 'Costs come from the McKesson file. When it updates, only items without a pinned price are repriced, and the preview tells you how many.' },
    ],
    seo: 'Set markups by cost range once. Shelf prices update when costs change, and any item can be pinned to a price of your own.',
    cardShot: 'pricing-tiers',
    cardAlt: 'Pricing tiers in Vantis',
  },
  {
    slug: 'reports',
    nav: 'Reports',
    title: 'End-of-day numbers that match the till',
    lead: 'Refunds and discounts come off the totals, and a tab paid off today shows up today.',
    problem: 'My report says one thing and the till says another. I spend Sunday evenings with a spreadsheet working out why.',
    how: [
      { h: 'Refunds and discounts are netted', p: 'Totals reflect what you kept. A refunded item comes off the sales number, and a discount comes off the line it applied to.' },
      { h: 'Tab payments land on the right day', p: 'When a customer pays off a tab, the money shows on the day it was paid, and the original sale stays on its own day.' },
      { h: 'Tax worked out per line', p: 'Each line carries its own tax, so the report adds up even on a mixed sale.' },
    ],
    shots: [{ file: 'reports', alt: 'Vantis end-of-day report with sales, refunds and discounts netted into a single total', caption: 'The end-of-day report' }],
    details: [
      { h: 'Product sales report', p: 'The product report rebuilds tax per line item and nets out refunds and discounts before totalling.' },
      { h: 'Settlement date', p: 'A product paid for through a customer tab is reported on the date the debt was settled.' },
    ],
    seo: 'End-of-day reports that match the till. Refunds and discounts come off the totals, and tab payments show on the day they were made.',
    cardShot: 'reports',
    cardAlt: 'End-of-day report in Vantis',
  },
  {
    slug: 'backups-and-staff',
    nav: 'Backups and staff',
    title: 'Backups you can count on',
    lead: 'Vantis saves a copy, then checks it can be read back. Keep copies on a USB drive, Google Drive, or any folder you choose, such as a synced OneDrive folder. Cashiers can\'t do manager things, and every override is logged.',
    problem: 'I have no idea if our backup would restore. And any cashier can open the screens I would rather they never touched.',
    how: [
      { h: 'Save, then check', p: 'Each backup is written and then read back to make sure it is whole. You are prompted at logout, so it does not depend on anyone remembering.' },
      { h: 'Places to keep copies', p: 'Back up to a USB drive, Google Drive, or any folder you choose, such as a synced OneDrive folder. Old copies are cleared after 30 days at each destination.' },
      { h: 'Cashiers can\'t do manager things', p: 'Manager screens are closed to cashier logins. Refunds and overrides need a manager\'s login, even mid-shift, and every one is logged with a name and time.' },
    ],
    shots: [
      { file: 'backups', alt: 'Vantis backup screen showing a verified backup and a USB drive destination and the Google Drive option', caption: 'Verified backups' },
      { file: 'login-roles', alt: 'Vantis sign-in and staff roles screen showing manager and cashier accounts', caption: 'Manager and cashier roles' },
    ],
    details: [
      { h: 'What a backup contains', p: 'Each backup writes a SQLite copy and readable JSON exports side by side. A SHA-256 checksum is computed for every file before Vantis reports the backup as done.' },
      { h: 'Retention', p: 'Backups age out on a 30-day clock per destination, so a drive does not fill up.' },
      { h: 'Roles are enforced in the app', p: 'Manager-only screens are gated in the app\'s own navigation. A cashier has no route to them.' },
      { h: 'The audit trail', p: 'Every void, discount and override is tied to a user and a timestamp.' },
    ],
    seo: 'Backups that are checked after saving, to USB, Google Drive or a folder you choose. Manager and cashier roles, with every override logged.',
    cardShot: 'backups',
    cardAlt: 'Verified backups in Vantis',
  },
]

export const featureBySlug = Object.fromEntries(features.map((f) => [f.slug, f]))
