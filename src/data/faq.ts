import { pricing } from './pricing'
import { annualPerMonth, FIRST_PAYMENT_TEXT, FREE_DAYS_START, money, priceNote, TAX_NOTE, yearlySaving } from '../lib/getvantis/pricing'

export interface QA { q: string; a: string; help?: { href: string; label: string } }
export interface FaqGroup { group: string; items: QA[] }

export const faqGroups: FaqGroup[] = [
  { group: 'Switching', items: [
    { q: 'How long does switching take?', a: 'Set it up yourself in about 20 minutes. Prefer a hand? Book a call and we\'ll walk you through it.', help: { href: '/help/getting-started', label: 'Getting started guide' } },
    { q: 'Do I have to close the store to switch?', a: 'No. Set Vantis up when it suits you, and keep using your current till until you are ready.', help: { href: '/help/getting-started', label: 'Getting started guide' } },
    { q: 'Can I keep my existing customer tabs?', a: 'Yes. You can carry each balance over as an opening balance on the tab.', help: { href: '/help/import-customers', label: 'Bringing your customers over' } },
    { q: 'What does my computer need?', a: 'Windows 10 or 11 (64-bit), an Intel Core i3 (8th gen or newer) or AMD Ryzen 3, 8 GB of RAM and an SSD with 20 GB free. A Mac or Chromebook won\'t work.', help: { href: '/help/system-requirements', label: 'System requirements' } },
    { q: 'Windows showed a blue warning. Is that normal?', a: 'Yes, for now. The installer is not code-signed yet. Only ever download Vantis from the Vantis portal.', help: { href: '/help/windows-warning', label: 'What to do' } },
  ]},
  { group: 'Your data', items: [
    { q: 'Where is my data stored?', a: 'On your own computer in the store. Vantis runs there, and your sales are saved there as you go.' },
    { q: 'What happens if the internet goes down?', a: 'You keep selling. Vantis does not need the internet to ring up a sale. Card payments depend on your payment terminal\'s own connection.' },
    { q: 'How do backups work?', a: 'Vantis saves a copy and then checks that it can be read back. You can keep copies on a USB drive, Google Drive, or any folder you choose, such as a synced OneDrive folder.', help: { href: '/help/backups', label: 'Set up backups' } },
  ]},
  { group: 'Equipment', items: [
    { q: 'Can I use the equipment I have?', a: 'Often, yes. Tell us what you have in Get Vantis and you will see right away what works. We can configure a lot of other equipment too, and we tell you before you pay if something won\'t work.', help: { href: '/equipment', label: 'What Vantis needs' } },
    { q: 'Can I buy equipment from Vantis?', a: `Yes. We sell a POS terminal for ${money(pricing.equipment.pos_terminal)}, a receipt printer for ${money(pricing.equipment.receipt_printer)}, a cash drawer for ${money(pricing.equipment.cash_drawer)}, a barcode scanner for ${money(pricing.equipment.barcode_scanner)} and a payment terminal for ${money(pricing.equipment.payment_terminal)}. Pick only what you need. ${pricing.discount ? `${pricing.discount.note} ` : ''}${TAX_NOTE}`, help: { href: '/pricing', label: 'Equipment prices' } },
    { q: 'What comes with the POS terminal?', a: 'A 15.6" touchscreen for the cashier with the computer built in, an 11.6" customer display that faces the counter, and a wired keyboard and mouse. The receipt printer and cash drawer are sold on their own.', help: { href: '/equipment', label: 'See the POS terminal' } },
    { q: 'Do I need a second screen for customers?', a: 'No, but we recommend one. If you use your own computer, any monitor Windows sees as a second display can be the customer display. The POS terminal comes with one.' },
    { q: 'How does delivery work?', a: `We order your equipment once your payment arrives, then ship it to your pharmacy or another address you give us. ${pricing.shippingNote}` },
    { q: 'Does Vantis work with more than one register?', a: 'Tell us how many registers you have when you send your request. We will talk through how it would work in your store before you pay.' },
    { q: 'Which payment terminals does it work with?', a: 'Any terminal. With most, you type the amount on the terminal and confirm it in Vantis. Square Terminal, Helcim Smart Terminal, Stripe Reader S700 and Clover can connect to Vantis, so the amount is sent for you.' },
    { q: 'Does Vantis handle prescriptions?', a: 'No. Vantis covers the front store and customer credit. Prescription dispensing stays in the software you already use for it.' },
  ]},
  { group: 'Plans and paying', items: [
    { q: 'What does Vantis cost?', a: `The annual plan is ${money(annualPerMonth(pricing))} a month, billed annually at ${money(pricing.annualCents)}. The monthly plan is ${money(pricing.monthlyCents)} a month. Everyone gets ${pricing.trialDays} free days first. ${TAX_NOTE}`, help: { href: '/pricing', label: 'See pricing' } },
    { q: 'What is my first payment?', a: `${priceNote(pricing)} The plan you pick does not change your first payment.`, help: { href: '/get-vantis', label: 'See your price' } },
    { q: 'What is the difference between the plans?', a: `Only how you pay. Both include every feature, updates and support. The annual plan saves you ${money(yearlySaving(pricing))} a year.` },
    { q: 'How does the free trial work?', a: `Everyone gets ${pricing.trialDays} free days, on your own Windows computer or on our terminal. ${FREE_DAYS_START} That is not when you sign up or when your equipment arrives. If you order equipment, you pay for that first. Your subscription is due when your free days end, if you decide to keep Vantis.`, help: { href: '/get-vantis?intent=trial', label: 'Start a free trial' } },
    { q: 'How do I pay?', a: `By Interac e-Transfer. We send you the details. ${FIRST_PAYMENT_TEXT} Your subscription is due when your ${pricing.trialDays} free days end. If your bank limits how much you can send at once, you can pay in parts.` },
    { q: 'What happens after I send my request?', a: 'We review it and contact you within one business day. Then we email a link to your Vantis account. If you ordered equipment, you pay for it by Interac e-Transfer and we ship it to you. Then you create your license key, download Vantis and set it up. Your subscription is due when your free days end.' },
    { q: 'Is there a setup fee?', a: 'No. Set it up yourself in about 20 minutes. Prefer a hand? Book a call and we\'ll walk you through it.' },
    { q: 'Can I cancel?', a: 'Contact us and we will go through it with you. Your data lives on your own computer, so your records and backups stay with you.' },
  ]},
  { group: 'Support', items: [
    { q: 'Who do I call when something goes wrong?', a: 'Press Report a problem in Vantis, or email us. Vantis is built and supported by the same team in Markham, so you talk to the people who know the code.', help: { href: '/help/get-help', label: 'Ways to get help' } },
  ]},
]

export const allFaq = faqGroups.flatMap((g) => g.items)
