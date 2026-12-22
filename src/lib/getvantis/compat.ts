/**
 * Compatibility rules for equipment a pharmacy already owns.
 * An exact mirror of docs/compatibility-rules.md in the portal repo. The portal checks every request again.
 * Change both together: tests/unit/parity.test.ts compares them when the portal repo is on this computer.
 */
import type { DeviceId } from './pricing'

/** Everything a pharmacy can own. The POS set itself has no questions. */
export type OwnedId = Exclude<DeviceId, 'pos_set'>

export type Status = 'compatible' | 'configure' | 'not_compatible'
export interface Result { status: Status; reason: string }
export type Answers = Record<string, string>

export const STATUS_LABEL: Record<Status, string> = {
  compatible: 'Works with Vantis',
  configure: 'We\'ll configure it for you',
  not_compatible: 'Won\'t work with Vantis',
}

export interface Question { id: string; label: string; options: { v: string; l: string }[]; when?: (a: Answers) => boolean }
const unsure = { v: 'unsure', l: 'Not sure' }

export const QUESTIONS: Record<OwnedId, Question[]> = {
  pos_computer: [
    { id: 'os', label: 'Which system does it run?', options: [
      { v: 'windows_11', l: 'Windows 11' }, { v: 'windows_10', l: 'Windows 10 (64-bit)' }, { v: 'windows_10_32bit', l: 'Windows 10 (32-bit)' },
      { v: 'windows_8', l: 'Windows 8' }, { v: 'windows_7', l: 'Windows 7' }, { v: 'mac', l: 'Mac' }, { v: 'chromebook', l: 'Chromebook' }, unsure] },
    { id: 'ram', label: 'How much memory (RAM)?', options: [{ v: '8_or_more', l: '8 GB or more' }, { v: 'under_8', l: 'Under 8 GB' }, unsure] },
    { id: 'storage', label: 'SSD or hard drive?', options: [{ v: 'ssd', l: 'SSD' }, { v: 'hdd', l: 'Hard drive' }, unsure] },
    { id: 'age', label: 'Roughly how old is it?', options: [{ v: 'under_6', l: 'Under 6 years' }, { v: '6_or_more', l: '6 years or more' }, unsure] },
  ],
  customer_display: [
    { id: 'second_display', label: 'Does Windows see it as a second display?', options: [{ v: 'yes', l: 'Yes' }, { v: 'no', l: 'No' }, unsure] },
  ],
  receipt_printer: [
    { id: 'brand', label: 'Which brand is it?', options: [
      { v: 'epson_tm', l: 'Epson TM' }, { v: 'bixolon', l: 'Bixolon' }, { v: 'citizen', l: 'Citizen' }, { v: 'rongta', l: 'Rongta' }, { v: 'xprinter', l: 'Xprinter' },
      { v: 'star_tsp100', l: 'Star TSP100' }, { v: 'star_tsp143', l: 'Star TSP143' }, { v: 'other', l: 'Another brand' }, unsure] },
    { id: 'type', label: 'What does it print on?', options: [
      { v: 'thermal_80mm', l: '80 mm receipt roll' }, { v: 'thermal_58mm', l: '58 mm receipt roll' }, { v: 'inkjet', l: 'Paper (inkjet)' }, { v: 'laser', l: 'Paper (laser)' }, unsure] },
    { id: 'connection', label: 'How does it connect?', options: [{ v: 'usb', l: 'USB' }, { v: 'ethernet', l: 'Network cable' }, { v: 'bluetooth', l: 'Bluetooth only' }, unsure] },
  ],
  barcode_scanner: [
    { id: 'connection', label: 'How does it connect?', options: [{ v: 'usb', l: 'USB' }, { v: 'bluetooth', l: 'Bluetooth only' }, { v: 'serial', l: 'Serial' }, unsure] },
    { id: 'type', label: 'Does it read square 2D codes?', options: [{ v: '2d', l: 'Yes, 2D' }, { v: '1d', l: 'No, 1D only' }, unsure] },
    { id: 'rx_labels_2d', label: 'Do your Rx labels use 2D codes?', options: [{ v: 'yes', l: 'Yes' }, { v: 'no', l: 'No' }, unsure], when: (a) => a.type === '1d' },
  ],
  cash_drawer: [
    { id: 'connection', label: 'Does it plug into the receipt printer?', options: [
      { v: 'printer_cable', l: 'Yes, with a phone-style cable' }, { v: 'usb', l: 'No, it uses USB' }, { v: 'serial', l: 'No, it uses serial' }, unsure] },
  ],
  payment_terminal: [
    { id: 'provider', label: 'Which provider is it from?', options: [
      { v: 'square_terminal', l: 'Square Terminal' }, { v: 'helcim_smart_terminal', l: 'Helcim Smart Terminal' }, { v: 'stripe_s700', l: 'Stripe Reader S700' }, { v: 'clover', l: 'Clover' },
      { v: 'moneris', l: 'Moneris' }, { v: 'global_payments', l: 'Global Payments' }, { v: 'chase', l: 'Chase' }, { v: 'td', l: 'TD' }, { v: 'other', l: 'Another provider' }, unsure] },
  ],
}

export const questionsFor = (d: OwnedId, a: Answers) => QUESTIONS[d].filter((q) => !q.when || q.when(a))
export const answered = (d: OwnedId, a: Answers) => questionsFor(d, a).every((q) => a[q.id])

const ok = (reason: string): Result => ({ status: 'compatible', reason })
const configure = (reason: string): Result => ({ status: 'configure', reason })
const no = (reason: string): Result => ({ status: 'not_compatible', reason })

const PRINTERS = ['epson_tm', 'bixolon', 'citizen', 'rongta', 'xprinter']
const INTEGRATED: Record<string, string> = {
  square_terminal: 'Square Terminal', helcim_smart_terminal: 'Helcim Smart Terminal', stripe_s700: 'Stripe Reader S700', clover: 'Clover',
}

/** A missing answer counts as "unsure". Rules run top to bottom and the first match wins. */
export function check(device: OwnedId, answers: Answers): Result {
  const get = (k: string) => answers[k] || 'unsure'
  switch (device) {
    case 'pos_computer': {
      const os = get('os'), ram = get('ram'), storage = get('storage'), age = get('age')
      if (os === 'mac') return no('Vantis runs on Windows, not on a Mac. We\'ll help you choose a Windows computer.')
      if (os === 'chromebook') return no('Vantis runs on Windows, not on a Chromebook. We\'ll help you choose a Windows computer.')
      if (os === 'windows_7' || os === 'windows_8') return no('Vantis needs Windows 10 or 11. We\'ll help you choose a newer computer.')
      if (ram === 'under_8') return no('Vantis needs at least 8 GB of memory. We\'ll help you upgrade or choose another computer.')
      if (storage === 'hdd') return no('Vantis needs a solid-state drive (SSD). We\'ll help you upgrade or choose another computer.')
      if (os === 'windows_10_32bit') return configure('Vantis needs 64-bit Windows. We\'ll check whether yours can be switched.')
      if ((os === 'windows_10' || os === 'windows_11') && ram === '8_or_more' && storage === 'ssd') {
        if (age === 'under_6') return ok('Your computer is ready for Vantis.')
        if (age === '6_or_more') return configure('Your computer is a little older. We\'ll check it with you and set Vantis up on it.')
      }
      return configure('We\'ll check your computer with you and set Vantis up on it.')
    }
    case 'customer_display':
      if (get('second_display') === 'yes') return ok('Your second screen works as the customer display.')
      return configure('We\'ll check that Windows sees your screen as a second display and set it up.')
    case 'receipt_printer': {
      const type = get('type'), connection = get('connection'), brand = get('brand')
      if (type === 'thermal_58mm') return no('Vantis prints on 80 mm paper, and this printer uses 58 mm. We\'ll suggest one that fits.')
      if (type === 'inkjet' || type === 'laser') return no('Vantis needs a thermal receipt printer. We\'ll suggest one that fits.')
      if (brand === 'star_tsp100' || brand === 'star_tsp143') return configure('We\'ll set up the cash drawer through your Star printer\'s driver.')
      if (connection === 'bluetooth') return configure('We\'ll check whether your printer can also connect by USB or Ethernet, and set it up.')
      if (type === 'thermal_80mm' && (connection === 'usb' || connection === 'ethernet') && PRINTERS.includes(brand)) return ok('Your printer works with Vantis.')
      return configure('We\'ll check your printer model and set it up with Vantis.')
    }
    case 'barcode_scanner': {
      const connection = get('connection'), type = get('type'), rx = get('rx_labels_2d')
      if (connection === 'bluetooth') return configure('We\'ll pair your Bluetooth scanner and set it up with Vantis.')
      if (connection === 'serial') return configure('We\'ll check how your serial scanner connects and set it up with Vantis.')
      if (connection !== 'usb') return configure('We\'ll check your scanner with you and set it up with Vantis.')
      if (type === '2d') return ok('Your scanner works with Vantis.')
      if (type === '1d' && rx === 'no') return ok('Your scanner works with Vantis for standard barcodes.')
      if (type === '1d' && rx === 'yes') return configure('Your Rx labels use 2D codes, which a 1D scanner can\'t read. We\'ll go over your options.')
      return configure('We\'ll check that your scanner can read your Rx labels.')
    }
    case 'cash_drawer': {
      const connection = get('connection')
      if (connection === 'printer_cable') return ok('Your cash drawer opens through the receipt printer.')
      if (connection === 'usb' || connection === 'serial') return configure('We\'ll set up how your cash drawer connects to Vantis.')
      return configure('We\'ll check how your cash drawer connects and set it up.')
    }
    case 'payment_terminal': {
      const provider = get('provider')
      if (Object.hasOwn(INTEGRATED, provider)) return ok(`${INTEGRATED[provider]} connects to Vantis, so the total is sent to it for you.`)
      const manual = 'Works in manual mode: you type the total on your terminal.'
      return ok(['moneris', 'global_payments', 'chase', 'td'].includes(provider) ? `${manual} Integrated card payments for this provider are coming.` : manual)
    }
  }
}
