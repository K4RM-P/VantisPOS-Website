import { equipment } from './equipment'
import { pricing } from './pricing'
import { trialNote } from '../lib/getvantis/pricing'

export interface HelpStep { h: string; p: string; shot?: { file: string; alt: string }; warning?: boolean }
export interface HelpPage {
  slug: string
  title: string
  group: 'Getting started' | 'Setting up' | 'Running the store' | 'Getting help'
  summary: string
  steps: HelpStep[]
  whatIf: { q: string; a: string }[]
  next: string
  shot?: string
}

export const helpGroups = ['Getting started', 'Setting up', 'Running the store', 'Getting help'] as const

export const helpPages: HelpPage[] = [
  {
    slug: 'getting-started', title: 'Getting started', group: 'Getting started',
    summary: 'The whole way from your request to your first sale.',
    steps: [
      { h: 'Send your request', p: 'Press Get Vantis on this site. Choose to buy, or start a free trial on your own Windows computer. Tell us what equipment you have, and see your price. There is nothing to pay yet.' },
      { h: 'Hear from us', p: 'We review your request and contact you within one business day. Then we email a link to your Vantis account.' },
      { h: 'Pay by Interac e-Transfer', p: `We send you the details. You can pay in parts if your bank has a limit. On a free trial, you pay after ${pricing.trialDays} days, if you decide to keep Vantis. If you buy our terminal, you pay for the equipment first, and for your subscription after your ${pricing.trialDays} free days.` },
      { h: 'Sign in to the portal', p: 'Open the link we email you and choose a password. The portal is where you create your license key and download Vantis.' },
      { h: 'Create a license key', p: 'On the Get started page in the portal, press Create key. Keep the page open. You will paste the key into Vantis.' },
      { h: 'Download and install', p: 'Still in the portal, download Vantis for Windows and run it. Windows may show a blue warning. That is expected for now.' },
      { h: 'Follow the setup in Vantis', p: 'Vantis walks you through your license key, pharmacy details, owner login, catalogue, prices, hardware, backups and customers. It takes about 20 minutes. You can skip a step and come back to it.' },
      { h: 'Ring your first sale', p: 'Scan an item, press Pay, and you are selling. Try a practice sale first if you want to get comfortable.' },
    ],
    whatIf: [
      { q: 'I have not got my account link.', a: 'Check your spam folder, then email us. We will send it again.' },
      { q: 'I would like someone to guide me.', a: 'Book a call and we\'ll walk you through it. We can use remote help if you like.' },
      { q: 'I ordered equipment. When does it arrive?', a: 'We order it once your payment arrives, then ship it to the address you gave us.' },
    ],
    next: 'system-requirements',
  },
  {
    slug: 'system-requirements', title: 'What your computer and equipment need', group: 'Getting started',
    summary: 'What Vantis needs from your own computer, screens, printer, scanner, cash drawer, payment terminal and internet.',
    steps: equipment.map((e) => ({ h: e.h, p: [e.needs, e.note, e.recommended && `We recommend: ${e.recommended}`, e.wont && `Won't work: ${e.wont}`].filter(Boolean).join(' ') })),
    whatIf: [
      { q: 'I ordered from Vantis.', a: 'Anything you order from us already meets what is listed here.' },
      { q: 'I use a Mac.', a: 'Vantis runs on Windows only for now.' },
      { q: 'How do I check my computer?', a: 'In Windows, open Settings, then System, then About. It shows your Windows version, processor and memory.' },
      { q: 'My equipment is different.', a: 'We can often set Vantis up to work with it. Send us the make and model and we\'ll configure it for you, or let you know before you buy anything if it won\'t work.' },
      { q: 'My card terminal does not connect.', a: 'You type the amount on the terminal, then confirm the payment in Vantis.' },
    ],
    next: 'install-windows',
  },
  {
    slug: 'install-windows', title: 'Installing on Windows', group: 'Getting started',
    summary: 'Download from the portal, run the installer, and you are done in a minute or two.',
    steps: [
      { h: 'Sign in to the portal', p: 'Go to the Vantis portal and sign in.' },
      { h: 'Download Vantis', p: 'On the Get started page, press Download Vantis for Windows. Only ever download Vantis from the Vantis portal.' },
      { h: 'Run Vantis-Setup.exe', p: 'Open the file from your Downloads folder. If Windows shows a blue warning, follow the steps on the next page.' },
      { h: 'Wait for it to finish', p: 'Vantis installs for your Windows user only. You do not need administrator rights. It opens when it is done, and puts a shortcut on your desktop.' },
    ],
    whatIf: [
      { q: 'Windows asks for an administrator password.', a: 'It should not. Vantis installs for the current user only. Stop and contact us.' },
      { q: 'The download is missing from the portal.', a: 'Contact us and we will send it to you.' },
      { q: 'My antivirus blocked it.', a: 'Contact us before changing any antivirus settings.' },
    ],
    next: 'windows-warning',
  },
  {
    slug: 'windows-warning', title: 'The Windows warning when you install', group: 'Getting started',
    summary: 'Windows shows a blue warning because the installer is not code-signed yet. Two clicks get past it.',
    steps: [
      { h: 'Click More info', p: 'On the blue "Windows protected your PC" screen, click the More info link.', warning: true },
      { h: 'Click Run anyway', p: 'A Run anyway button appears. Click it. The warning only shows for the first install. Updates do not show it.' },
      { h: 'Check where it came from', p: 'Only run an installer you downloaded from the Vantis portal. If it came from an email, a message or any other website, do not run it.' },
    ],
    whatIf: [
      { q: 'There is no More info link.', a: 'Your computer may be set up to block unsigned apps. Contact us and we will help.' },
      { q: 'Is it safe?', a: 'Windows shows this for any program from a publisher it has not seen before. It is not a sign of a problem when the file came from the Vantis portal. We are working on code signing.' },
    ],
    next: 'license-key',
  },
  {
    slug: 'license-key', title: 'Your license key', group: 'Setting up',
    summary: 'One key per computer, created in the portal.',
    steps: [
      { h: 'Create the key', p: 'In the portal, open Get started and press Create key. It looks like VNTS followed by six groups of letters and numbers.' },
      { h: 'Paste it into Vantis', p: 'Paste the key where Vantis asks for it. In Vantis, you can also open Settings, then License, and press Activate with a license key. Capitals, dashes and spaces do not matter.', shot: { file: 'settings-license', alt: 'The License card in Vantis Settings showing an active license, the last four characters of the key, and a box to replace the license key' } },
      { h: 'Check it worked', p: 'Settings, License shows your license state. Vantis checks in with the portal every few hours.' },
      { h: 'If you have free days', p: `${trialNote(pricing)} Your ${pricing.trialDays} days start when you first activate your key. To keep Vantis, choose a plan and pay by Interac e-Transfer. You keep the same key and all your data.` },
      { h: 'Moving to a new computer', p: 'In the portal, open your list of computers and revoke the old one. Then activate the key on the new computer.' },
    ],
    whatIf: [
      { q: 'Vantis says the key is already in use.', a: 'Each key works on one computer. Revoke the old computer in the portal, or create a new key.' },
      { q: 'Activation fails.', a: 'Check the internet connection and try again. Vantis keeps working while you sort it out, for a grace period.' },
      { q: 'What happens if my trial ends?', a: 'Vantis switches to read-only mode until you choose a plan. You can still look things up and back up your data. Nothing is deleted.' },
      { q: 'Can I skip this and do it later?', a: 'For a short time, yes. After that Vantis switches to read-only mode until a key is activated.' },
    ],
    next: 'catalogue-file',
  },
  {
    slug: 'catalogue-file', title: 'Getting your supplier catalogue file', group: 'Setting up',
    summary: 'Load your McKesson catalogue so every product is ready to search and scan.',
    steps: [
      { h: 'Get your catalogue file', p: 'Ask your McKesson or K&F rep for your catalogue file. For McKesson, Vantis reads the WEBCAT file.' },
      { h: 'Import it in Vantis', p: 'Open Products, then the McKesson Catalogue tab, and choose the file. Vantis shows how many items are new, repriced or discontinued before it saves anything.', shot: { file: 'catalogue-refresh', alt: 'Vantis McKesson catalogue import showing new, repriced and discontinued items' } },
      { h: 'Check the preview, then save', p: 'Look it over, then confirm. Prices you set by hand stay put.' },
      { h: 'Kohl & Frisch', p: 'A K&F price file can update costs on products you already carry.' },
    ],
    whatIf: [
      { q: 'I do not have a catalogue file.', a: 'Ask your McKesson or K&F rep for your catalogue file. Tell them you need it to load into your point of sale.' },
      { q: 'The import says the file is not valid.', a: 'Make sure you picked the WEBCAT file itself, not a spreadsheet saved from it.' },
    ],
    next: 'pricing-setup',
  },
  {
    slug: 'pricing-setup', title: 'Setting your prices', group: 'Setting up',
    summary: 'Pick a markup for each cost range, and shelf prices follow your costs.',
    steps: [
      { h: 'Open the markup tiers', p: 'Open Products, then Tiered Markup Engine.', shot: { file: 'pricing-tiers', alt: 'Vantis pricing tiers with a markup percentage for each cost range' } },
      { h: 'Set a percentage for each cost range', p: 'Cheap items usually need a bigger markup than expensive ones. Vantis shows examples as you type.' },
      { h: 'Check the preview', p: 'See which prices will change, then save.' },
      { h: 'Set a price by hand when you need to', p: 'Any item can have its own price. It stays put when the catalogue updates.' },
    ],
    whatIf: [
      { q: 'A price changed and I did not expect it.', a: 'Prices follow costs unless you set that item by hand. Set the price yourself on that item to lock it.' },
    ],
    next: 'hardware-setup',
  },
  {
    slug: 'hardware-setup', title: 'Printers, scanners and other hardware', group: 'Setting up',
    summary: 'Connect a receipt printer and scanner, then run a test sale.',
    steps: [
      { h: 'Plug everything in', p: 'Connect the scanner by USB. Connect the receipt printer by network cable or USB, and install its Windows driver if it has one.' },
      { h: 'Choose your receipt printer', p: 'Open Settings, then Receipt Printer. Pick Network and enter the printer\'s address, or pick System and choose the printer from the list. Press the test button.', shot: { file: 'settings-printer', alt: 'The Receipt Printer card in Vantis Settings with Network Thermal selected, an IP address, port 9100 and a Test Network Printer button' } },
      { h: 'Test the scanner', p: 'Go to Checkout and scan any product. It should land in the cart. A scanner works like a very fast keyboard.', shot: { file: 'checkout-cart', alt: 'Vantis checkout with items in the cart, which is where a scanned item appears' } },
      { h: 'Card terminal', p: 'With most terminals, Vantis shows the exact amount to key in, and you confirm Approved or Declined. Square Terminal, Helcim Smart Terminal, Stripe Reader S700 and Clover can connect in Settings.' },
      { h: 'Customer display', p: 'The POS terminal from Vantis comes with a customer display. With your own computer, connect any monitor that Windows sees as a second display. Then turn on the customer display in Settings. It shows your customer their items and the total.' },
    ],
    whatIf: [
      { q: 'The printer prints nothing.', a: 'Check the address or the Windows printer name, then press the test button again. A receipt printer that is a label printer needs the label option.' },
      { q: 'The scanner types into the wrong place.', a: 'Click away from the search box and scan again, or press Escape.' },
      { q: 'The cash drawer does not open.', a: 'Check that it is plugged into the receipt printer. Then open the Cash Drawer card in Settings and press the test button.' },
    ],
    next: 'backups',
  },
  {
    slug: 'backups', title: 'Backups', group: 'Running the store',
    summary: 'Vantis saves a copy of your data and checks it can be read back.',
    steps: [
      { h: 'Choose where copies go', p: 'Open Settings, then Data Backup. Pick a USB drive, or a folder you choose, such as a synced OneDrive folder.', shot: { file: 'backups', alt: 'Vantis backup settings with a USB destination and a Manual Backup Now button' } },
      { h: 'Run one now', p: 'Press Manual Backup Now. Wait for the green note. That means the copy was saved and checked.' },
      { h: 'Back up when you log out', p: 'Vantis can ask you to back up each time you log out.' },
      { h: 'Add Google Drive', p: 'Connect Google Drive in the same settings, and copies run on their own. Old copies are cleared after 30 days.', shot: { file: 'backups-google-drive', alt: 'Vantis Google Drive backup settings' } },
    ],
    whatIf: [
      { q: 'The USB drive is not listed.', a: 'Plug it in again and press Rescan. Make sure it is not full.' },
      { q: 'I need to restore.', a: 'Contact us before you restore. We will walk you through it.' },
    ],
    next: 'import-customers',
  },
  {
    slug: 'import-customers', title: 'Bringing your customers and tab balances', group: 'Setting up',
    summary: 'Import your customers from a spreadsheet, with what they owe today.',
    steps: [
      { h: 'Get the template', p: 'Download the template. Its columns are first name, last name, phone, email, current tab balance and notes.' },
      { h: 'Fill it in', p: 'One customer per row. Leave the balance blank if they owe nothing. Phone numbers need 10 digits.' },
      { h: 'Import it', p: 'Choose the file. Vantis matches your columns and shows a preview. Rows with a problem are listed and left out.' },
      { h: 'Check the tabs', p: 'Each balance becomes an "Opening balance carried over" line on that customer\'s tab, so the numbers match on day one.' },
    ],
    whatIf: [
      { q: 'A row was left out.', a: 'The preview says why, for example a phone number that is not 10 digits or a customer that already exists. Fix the row and import again.' },
      { q: 'I imported by mistake.', a: 'You can undo the import. Contact us if you are not sure.' },
    ],
    next: 'practice-mode',
  },
  {
    slug: 'practice-mode', title: 'Practice mode', group: 'Running the store',
    summary: 'Ring up pretend sales without changing real records.',
    steps: [
      { h: 'Turn it on', p: 'Choose Practice at the end of the setup, or turn it on again from Settings.' },
      { h: 'Ring up a sale', p: 'Scan items, split a payment, add a discount. It all works the same way.' },
      { h: 'Know what is blocked', p: 'Anything that would change real records is refused, such as refunds, customer tabs, stock or sending orders. Receipts say PRACTICE - NOT A SALE.' },
      { h: 'Turn it off', p: 'Turn practice mode off before your first real sale.' },
    ],
    whatIf: [
      { q: 'Vantis says something is not available in practice mode.', a: 'That is on purpose. It would change real records. Turn practice mode off first.' },
    ],
    next: 'get-help',
  },
  {
    slug: 'get-help', title: 'Getting help', group: 'Getting help',
    summary: 'Report a problem, book a call, or let us help you remotely.',
    steps: [
      { h: 'Report a problem', p: 'In Vantis, press Report a problem at the top, or use the Help menu. Say what happened and how serious it is. You can see exactly what will be sent first. You can also report from the portal. Please leave out patient names.', shot: { file: 'report-problem', alt: 'The Report a problem window in Vantis' } },
      { h: 'Book a call', p: 'Use Book a call on this site, or send us a message. We can help with a demo, equipment, your order or your setup. That includes help during a free trial.' },
      { h: 'Remote help with Quick Assist', p: 'On your Windows computer, press the Windows key, type Quick Assist and open it.' },
      { h: 'Enter our code', p: 'We give you a six-digit code on the call. Type it in and choose Allow so we can see and control your screen. We cannot see anything before you allow it.' },
      { h: 'End it any time', p: 'Press the Leave or Stop button at the top of the screen. Remote help only runs while you say it can.' },
    ],
    whatIf: [
      { q: 'Quick Assist is missing.', a: 'Search the Microsoft Store for Quick Assist and install it. It is free.' },
      { q: 'Vantis will not open.', a: 'Restart the computer. If it still will not open, contact us. Your data is stored on the computer and is not lost.' },
    ],
    next: 'getting-started',
  },
]

export const helpBySlug = Object.fromEntries(helpPages.map((h) => [h.slug, h]))
