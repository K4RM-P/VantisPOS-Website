// One source for /equipment and /help/system-requirements, so they always match.
import type { DeviceId } from '../lib/getvantis/pricing'

export interface Item { id: string; device?: DeviceId; h: string; needs: string; recommended?: string; wont?: string; different: string; note?: string }

export const equipment: Item[] = [
  { id: 'computer', device: 'pos_computer', h: 'Computer',
    needs: 'Windows 10 or 11 (64-bit), an Intel Core i3 (8th gen or newer) or AMD Ryzen 3, 8 GB of RAM, an SSD with 20 GB free, 3 free USB ports, and internet.',
    recommended: 'A mini PC with a Core i3 or i5, 16 GB of RAM, an SSD and Windows 11 Pro, plus a 15.6" touchscreen. Touch is optional.',
    wont: 'A Mac, a Chromebook, Windows 7 or 8, under 8 GB of RAM, or a hard drive instead of an SSD.',
    different: 'Tell us the make and model. We can check it and configure Vantis for it.' },
  { id: 'screen', h: 'Screen', needs: '1366 x 768 or larger.',
    different: 'Most screens from the last ten years are fine. Send us the model and we can configure Vantis for it.' },
  { id: 'printer', device: 'receipt_printer', h: 'Receipt printer',
    needs: 'An 80 mm thermal printer that uses ESC/POS (Epson, Bixolon, Citizen, Rongta, Xprinter, or Star in ESC/POS mode), with USB or Ethernet and an auto-cutter. It needs a cash drawer port if you use a drawer.',
    recommended: 'Epson TM-m30III.', wont: '58 mm, inkjet or laser printers.',
    different: 'Another brand of 80 mm thermal printer can often work. We can check it and configure Vantis for it.' },
  { id: 'scanner', device: 'barcode_scanner', h: 'Barcode scanner',
    needs: 'A USB scanner that works as a keyboard, with no driver. We suggest 2D, because it reads the 2D codes on Rx labels.',
    recommended: 'Zebra DS2208.', different: 'Bluetooth or serial scanner? We can check it and configure it for you.' },
  { id: 'drawer', device: 'cash_drawer', h: 'Cash drawer',
    needs: 'A drawer that plugs into the receipt printer with a phone-style cable.',
    recommended: 'APG Vasario 16 x 16.', different: 'USB or serial drawer? We can check how it connects and configure Vantis for it.' },
  { id: 'terminal', device: 'payment_terminal', h: 'Payment terminal',
    needs: 'Any terminal works. With most, the cashier types the amount on the terminal and confirms in Vantis.',
    recommended: 'Square Terminal. The pharmacy opens its own free Square account.',
    note: 'Integrated card payments: Square Terminal, Helcim Smart Terminal, Stripe Reader S700 and Clover.',
    different: 'Keep the terminal you have. We can configure Vantis for it.' },
  { id: 'internet', h: 'Internet', needs: 'Needed to activate, update and back up online. Sales keep working offline.',
    different: 'Slow or patchy internet? Tell us and we will go over what to expect.' },
]
export const DIFFERENT = 'Have different equipment? We can often set Vantis up to work with it. Tell us the make and model and we\'ll configure it for you, or let you know before you buy anything if it won\'t work.'
