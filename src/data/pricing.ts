export interface Plan {
  id: string
  name: string
  monthly?: number
  annual?: number
  blurb: string
  features: string[]
  popular?: boolean
  custom?: boolean
}

const core = [
  'Split-tender checkout',
  'McKesson catalogue import',
  'Customer tabs with a full ledger',
  'Reports that match the till',
  'Cost-range pricing engine',
  'Verified backups',
  'Manager and cashier roles',
]

export const plans: Plan[] = [
  { id: 'unlimited', name: 'Unlimited Terminals', monthly: 70, annual: 50, blurb: 'For stores with more than one register.', features: [...core, 'Unlimited terminals'] },
  { id: 'subscription', name: 'Subscription', monthly: 50, annual: 30, blurb: 'For a single register.', features: [...core, '1 terminal'], popular: true },
  { id: 'onetime', name: 'One-Time Purchase', custom: true, blurb: 'Own your licence outright, with no subscription.', features: ['Same core features as the subscription', 'Priced to your pharmacy\'s setup', 'Talk to us for a quote'] },
]

export const savings = (p: Plan) => {
  const yearly = ((p.monthly ?? 0) - (p.annual ?? 0)) * 12
  const pct = Math.round((((p.monthly ?? 0) - (p.annual ?? 0)) / (p.monthly ?? 1)) * 100)
  return { yearly, pct }
}

export const inclusions = [
  'Set it up yourself in about 20 minutes',
  'Guided setup and remote help',
  'Free live demo',
  'Runs on the hardware you already have',
]
