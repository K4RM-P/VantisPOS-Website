import { EQUIPMENT_IDS } from '../../src/lib/getvantis/pricing'
import { emptyForm, type Form } from '../../src/lib/getvantis/state'

/** A complete form that orders everything. */
export function filled(over: Partial<Form> = {}): Form {
  const f = { ...emptyForm(), intent: 'buy' as const, registers: '1' as const, consent: true, ...over }
  for (const d of EQUIPMENT_IDS) f.devices[d].choice = 'need'
  f.pharmacy = { legalName: '1234 Ontario Inc.', pharmacyName: 'Maple & Main', banner: 'Independent', street: '10 Main St', unit: '2', city: 'Markham', province: 'ON', postalCode: 'l3r5b4', phone: '905 555 0100' }
  f.contact = { ownerName: 'Sam Lee', email: 'sam@example.ca', role: 'Owner', bestTimeToReach: 'Mornings' }
  f.setup.dispensingSystem = 'Kroll'
  f.setup.notes = 'Line one\nLine two & more?'
  return f
}
