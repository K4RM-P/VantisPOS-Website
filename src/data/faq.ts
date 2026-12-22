import { pricing } from './pricing'
import { annualPerMonth, money, taxNote, yearlySaving } from '../lib/getvantis/pricing'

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
    { q: 'Can I buy equipment from Vantis?', a: 'Yes. You can add a computer, receipt printer, barcode scanner, cash drawer or payment terminal to your order. Pick only what you need.', help: { href: '/pricing', label: 'Equipment prices' } },
    { q: 'How does delivery work?', a: `We order your equipment once your payment arrives, then ship it to your pharmacy or another address you give us. ${pricing.shippingNote}` },
    { q: 'Does Vantis work with more than one register?', a: 'Tell us how many registers you have when you send your request. We will talk through how it would work in your store before you pay.' },
    { q: 'Which payment terminals does it work with?', a: 'Any terminal. With most, you type the amount on the terminal and confirm it in Vantis. Square Terminal, Helcim Smart Terminal, Stripe Reader S700 and Clover can connect to Vantis, so the amount is sent for you.' },
    { q: 'Does Vantis handle prescriptions?', a: 'No. Vantis covers the front store and customer credit. Prescription dispensing stays in the software you already use for it.' },
  ]},
  { group: 'Plans and paying', items: [
    { q: 'What does Vantis cost?', a: `The annual plan is ${money(annualPerMonth(pricing))} a month, billed annually at ${money(pricing.annualCents)}. The monthly plan is ${money(pricing.monthlyCents)} a month. ${taxNote(pricing)}`, help: { href: '/pricing', label: 'See pricing' } },
    { q: 'What is the difference between the plans?', a: `Only how you pay. Both include every feature, updates and support. The annual plan saves you ${money(yearlySaving(pricing))} a year.` },
    { q: 'How does the free trial work?', a: `You use Vantis on your own computer free for ${pricing.trialDays} days. Then you choose a plan if you want to keep it. You can add equipment when you buy.`, help: { href: '/get-vantis?intent=trial', label: 'Start a free trial' } },
    { q: 'How do I pay?', a: 'By Interac e-Transfer. We send you the details. If your bank limits how much you can send at once, you can pay in parts.' },
    { q: 'What happens after I send my request?', a: 'We review it and contact you within one business day. Then we email a link to your Vantis account. You pay by Interac e-Transfer, create your license key, download Vantis and set it up. If you ordered equipment, we ship it to you.' },
    { q: 'Is there a setup fee?', a: 'No. Set it up yourself in about 20 minutes. Prefer a hand? Book a call and we\'ll walk you through it.' },
    { q: 'Can I cancel?', a: 'Contact us and we will go through it with you. Your data lives on your own computer, so your records and backups stay with you.' },
  ]},
  { group: 'Support', items: [
    { q: 'Who do I call when something goes wrong?', a: 'Press Report a problem in Vantis, or email us. Vantis is built and supported by the same team in Markham, so you talk to the people who know the code.', help: { href: '/help/get-help', label: 'Ways to get help' } },
  ]},
]

export const allFaq = faqGroups.flatMap((g) => g.items)
