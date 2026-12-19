export interface QA { q: string; a: string }
export interface FaqGroup { group: string; items: QA[] }

export const faqGroups: FaqGroup[] = [
  { group: 'Switching', items: [
    { q: 'How long does switching take?', a: 'Most of the work happens before go-live day. We load your catalogue and check your hardware ahead of time. On the day, we set everything up in your store and train your staff for two hours.' },
    { q: 'Do I have to close the store to switch?', a: 'No. Setup and training are planned around your hours, so you keep serving customers.' },
    { q: 'Can I keep my existing customer tabs?', a: 'Bring us your list of balances and we will go through it together before go-live, so the numbers on day one match what your customers expect.' },
  ]},
  { group: 'Your data', items: [
    { q: 'Where is my data stored?', a: 'On your own computer in the store. Vantis runs there, and your sales are saved there as you go.' },
    { q: 'What happens if the internet goes down?', a: 'You keep selling. Vantis does not need the internet to ring up a sale. Card payments depend on your payment terminal\'s own connection.' },
    { q: 'How do backups work?', a: 'Vantis saves a copy and then checks that it can be read back. You can keep copies on a USB drive, Google Drive, or any folder you choose, such as a synced OneDrive folder.' },
  ]},
  { group: 'Hardware and payments', items: [
    { q: 'Do I need to buy new hardware?', a: 'In most cases, no. Vantis runs on Windows PCs and works with common barcode scanners and ESC/POS receipt printers. We check your setup before go-live and tell you if anything needs replacing.' },
    { q: 'Which payment terminals does it work with?', a: 'Vantis works with Moneris payment terminals. Ask us if you use a different provider and we will tell you honestly whether it fits.' },
    { q: 'Does Vantis handle prescriptions?', a: 'No. Vantis covers the front store and customer credit. Prescription dispensing stays in the software you already use for it.' },
  ]},
  { group: 'Pricing and support', items: [
    { q: 'What does it cost?', a: 'Plans start at $30 a month on annual billing for a single register, or $50 monthly. Prices are in CAD. Setup and training are included. See the pricing page for the full list.' },
    { q: 'Who do I call when something goes wrong?', a: 'You call us. Vantis is built and supported by the same team in Markham, so you talk to the people who know the code.' },
    { q: 'Can I cancel?', a: 'We go through the cancellation terms with you before you sign anything. Your data lives on your own computer, so your records and backups stay with you.' },
  ]},
]

export const allFaq = faqGroups.flatMap((g) => g.items)
