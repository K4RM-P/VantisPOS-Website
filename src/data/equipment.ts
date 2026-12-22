import type { EquipmentId } from '../lib/getvantis/pricing'

/** What Vantis sells, for /equipment and /pricing. */
export const forSale: { id: EquipmentId; h: string; short: string; p: string; parts?: [string, string][] }[] = [
  { id: 'pos_set', h: 'POS set', short: 'Dual-screen touchscreen terminal with customer display, receipt printer, cash drawer, keyboard and mouse',
    p: 'Everything for one till, set up to work with Vantis. You plug it in and follow the setup.',
    parts: [
      ['Cashier touchscreen', 'A 15.6" touchscreen with the computer built in: Intel Core i5, 16 GB of RAM, a 256 GB SSD and Windows 11 Pro.'],
      ['Customer screen', 'An 11.6" screen that faces the counter, so customers see their items and the exact total.'],
      ['Receipt printer', 'Prints on 80 mm thermal paper, so there is no ink to replace. Connects by USB or network cable.'],
      ['Cash drawer', 'Plugs into the receipt printer and opens when you take cash.'],
      ['Keyboard and mouse', 'Both wired, for typing and for work away from the touchscreen.'],
    ] },
  { id: 'barcode_scanner', h: 'Barcode scanner', short: 'Reads regular and 2D codes', p: 'It plugs in by USB and reads regular barcodes and the square 2D codes on Rx labels.' },
  { id: 'payment_terminal', h: 'Payment terminal', short: 'Square Terminal', p: 'Square Terminal. It connects to Vantis, so the amount is sent to it for you. The pharmacy opens its own free Square account.' },
]

// What a pharmacy's own equipment needs. One source for /equipment and /help/system-requirements, so they always match.
export interface Item { id: string; h: string; needs: string; recommended?: string; wont?: string; different: string; note?: string }

export const equipment: Item[] = [
  { id: 'computer', h: 'Computer',
    needs: 'Windows 10 or 11 (64-bit), an Intel Core i3 (8th gen or newer) or AMD Ryzen 3, 8 GB of RAM, an SSD with 20 GB free, 3 free USB ports, and internet.',
    recommended: 'A Core i5, 16 GB of RAM, an SSD and Windows 11 Pro, with a touchscreen. Touch is optional.',
    wont: 'A Mac, a Chromebook, Windows 7 or 8, under 8 GB of RAM, or a hard drive instead of an SSD.',
    different: 'Tell us the make and model. We can check it and configure Vantis for it.' },
  { id: 'screen', h: 'Screen', needs: '1366 x 768 or larger.',
    different: 'Most screens from the last ten years are fine. Send us the model and we can configure Vantis for it.' },
  { id: 'customer-display', h: 'Customer display (optional)', needs: 'Nothing. Vantis works with one screen.',
    recommended: 'A second screen that faces the customer. Any monitor Windows sees as a second display works.',
    different: 'Not sure if yours will work? Send us the model and we can check it.' },
  { id: 'printer', h: 'Receipt printer',
    needs: 'An 80 mm thermal printer that uses ESC/POS (Epson, Bixolon, Citizen, Rongta, Xprinter, or Star in ESC/POS mode), with USB or Ethernet and an auto-cutter. It needs a cash drawer port if you use a drawer.',
    wont: '58 mm, inkjet or laser printers.',
    different: 'Another brand of 80 mm thermal printer can often work. We can check it and configure Vantis for it.' },
  { id: 'scanner', h: 'Barcode scanner',
    needs: 'A USB scanner that works as a keyboard, with no driver. We suggest 2D, because it reads the 2D codes on Rx labels.',
    different: 'Bluetooth or serial scanner? We can check it and configure it for you.' },
  { id: 'drawer', h: 'Cash drawer',
    needs: 'A drawer that plugs into the receipt printer with a phone-style cable.',
    different: 'USB or serial drawer? We can check how it connects and configure Vantis for it.' },
  { id: 'terminal', h: 'Payment terminal',
    needs: 'Any terminal works. With most, the cashier types the amount on the terminal and confirms in Vantis.',
    recommended: 'Square Terminal. The pharmacy opens its own free Square account.',
    note: 'Integrated card payments: Square Terminal, Helcim Smart Terminal, Stripe Reader S700 and Clover.',
    different: 'Keep the terminal you have. We can configure Vantis for it.' },
  { id: 'internet', h: 'Internet', needs: 'Needed to activate, update and back up online. Sales keep working offline.',
    different: 'Slow or patchy internet? Tell us and we will go over what to expect.' },
]
export const DIFFERENT = 'Have different equipment? We can often set Vantis up to work with it. Tell us the make and model and we\'ll configure it for you, or let you know before you buy anything if it won\'t work.'
