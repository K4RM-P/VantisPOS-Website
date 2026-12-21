export interface QA { q: string; a: string; help?: { href: string; label: string } }
export interface FaqGroup { group: string; items: QA[] }

export const faqGroups: FaqGroup[] = [
  { group: 'Switching', items: [
    { q: 'How long does switching take?', a: 'Set it up yourself in about 20 minutes. Prefer a hand? We\'ll walk you through it on a call.', help: { href: '/help/getting-started', label: 'Getting started guide' } },
    { q: 'Do I have to close the store to switch?', a: 'No. Set Vantis up when it suits you, and keep using your current till until you are ready.', help: { href: '/help/getting-started', label: 'Getting started guide' } },
    { q: 'Can I keep my existing customer tabs?', a: 'Yes. You can carry each balance over as an opening balance on the tab. A spreadsheet import for this is coming soon.', help: { href: '/help/import-customers', label: 'Bringing your customers over' } },
    { q: 'What does my computer need?', a: 'A Windows 10 or 11 computer (64-bit), with internet to turn on your licence and get updates.', help: { href: '/help/system-requirements', label: 'System requirements' } },
    { q: 'Windows showed a blue warning. Is that normal?', a: 'Yes, for now. The installer is not code-signed yet. Only ever download Vantis from the Vantis portal.', help: { href: '/help/windows-warning', label: 'What to do' } },
  ]},
  { group: 'Your data', items: [
    { q: 'Where is my data stored?', a: 'On your own computer in the store. Vantis runs there, and your sales are saved there as you go.' },
    { q: 'What happens if the internet goes down?', a: 'You keep selling. Vantis does not need the internet to ring up a sale. Card payments depend on your payment terminal\'s own connection.' },
    { q: 'How do backups work?', a: 'Vantis saves a copy and then checks that it can be read back. You can keep copies on a USB drive, Google Drive, or any folder you choose, such as a synced OneDrive folder.', help: { href: '/help/backups', label: 'Set up backups' } },
  ]},
  { group: 'Hardware and payments', items: [
    { q: 'Do I need to buy new hardware?', a: 'In most cases, no. Vantis runs on Windows PCs and works with common barcode scanners and ESC/POS receipt printers. If you are not sure about a device, send us the make and model.', help: { href: '/help/hardware-setup', label: 'Set up your hardware' } },
    { q: 'Which payment terminals does it work with?', a: 'Keep the card terminal you have. Vantis shows the exact amount to key in, then you confirm it was approved. Terminals that connect straight to Vantis are coming soon.' },
    { q: 'Does Vantis handle prescriptions?', a: 'No. Vantis covers the front store and customer credit. Prescription dispensing stays in the software you already use for it.' },
  ]},
  { group: 'Pricing and support', items: [
    { q: 'What does it cost?', a: 'Plans start at $30 a month on annual billing for a single register, or $50 monthly. Prices are in CAD. See the pricing page for the full list.' },
    { q: 'Who do I call when something goes wrong?', a: 'Press Report a problem in Vantis, or email us. Vantis is built and supported by the same team in Markham, so you talk to the people who know the code.', help: { href: '/help/get-help', label: 'Ways to get help' } },
    { q: 'Can I cancel?', a: 'We go through the cancellation terms with you before you sign anything. Your data lives on your own computer, so your records and backups stay with you.' },
  ]},
]

export const allFaq = faqGroups.flatMap((g) => g.items)
