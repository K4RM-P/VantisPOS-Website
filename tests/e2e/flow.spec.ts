import { expect, test, type Page, type TestInfo } from '@playwright/test'

const API = '**/api/signup-requests'
type Body = Record<string, any>
const shot = (page: Page, info: TestInfo, name: string) =>
  process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/${info.project.name}-${name}.png`, fullPage: true }) : Promise.resolve()

async function mock(page: Page, reply: { status?: number; body?: Body } | 'network'): Promise<{ sent: Body[] }> {
  const sent: Body[] = []
  await page.route(API, async (r) => {
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } })
    sent.push(r.request().postDataJSON())
    if (reply === 'network') return r.abort()
    return r.fulfill({ status: reply.status ?? 200, headers: { 'access-control-allow-origin': '*' }, json: reply.body ?? {} })
  })
  return { sent }
}
const SOFTWARE = 'Then 14 days free. After that, $60.37/month billed annually ($724.44) or $74.49/month.'
const EVERYTHING = 'You already have everything you need.'
const device = (page: Page, id: string) => page.locator(`[data-device="${id}"]`)
const next = (page: Page) => page.getByRole('button', { name: 'Next' }).click()
const ready = (page: Page) => page.locator('[data-ready]').waitFor()

async function pharmacy(page: Page) {
  await page.getByLabel('Legal business name').fill('1234 Ontario Inc.')
  await page.getByLabel('Pharmacy name').fill('Maple & Main')
  await page.getByLabel('Banner').selectOption('Independent')
  await page.getByLabel('Street address').fill('10 Main St')
  await page.getByLabel('City').fill('Markham')
  await page.getByLabel('Postal code').fill('l3r5b4')
  await page.getByLabel('Pharmacy phone').fill('905-555-0100')
  await page.getByLabel("Owner's name").fill('Sam Lee')
  await page.getByLabel('Email', { exact: true }).fill('sam@example.ca')
  await page.getByLabel('Dispensing system').selectOption('Kroll')
  await page.getByLabel(/Vantis can contact me/).check()
}

test('buy: every step, needs review', async ({ page }, info) => {
  const { sent } = await mock(page, { body: { reference: 'VR-1042', intent: 'buy', needsReview: true, estimate: {
    lineItems: [{ name: 'Cash drawer', totalCents: 11700 }, { name: 'Barcode scanner', totalCents: 35000 }, { name: 'Payment terminal', totalCents: 51900 }, { name: 'Vantis subscription, first year', totalCents: 72444 }],
    firstPaymentCents: 171044, recurring: { plan: 'annual', amountCents: 72444, interval: 'year' } } } })
  await page.goto('/get-vantis'); await ready(page)
  await shot(page, info, 'buy-0-start')
  await page.getByRole('button', { name: /Buy Vantis/ }).click()
  await expect(page.getByRole('heading', { name: 'What equipment do you have?' })).toBeFocused()

  // Next with nothing answered: errors are shown and announced
  await next(page)
  await expect(page.getByRole('alert')).toContainText('6 answers are missing')

  const pc = device(page, 'pos_terminal')
  await pc.getByText('I have my own computer', { exact: true }).click()
  await pc.getByLabel('Which system does it run?').selectOption('mac')
  await pc.getByText('8 GB or more').click()
  await pc.getByText('SSD', { exact: true }).click()
  await pc.getByText('Under 6 years').click()
  await expect(pc.locator('[data-status]')).toContainText("Won't work with Vantis")
  await expect(pc.locator('[data-status]')).toContainText('Our POS terminal is added to your order: $1,239.')
  await expect(pc.locator('[data-free-days]')).toBeVisible()
  await pc.getByLabel('Which system does it run?').selectOption('windows_11')
  await expect(pc.locator('[data-status]')).toContainText('Works with Vantis')
  await expect(page.locator('[data-free-days]')).toHaveCount(0)

  const pr = device(page, 'receipt_printer')
  await pr.getByText('I have one', { exact: true }).click()
  await pr.getByLabel(/Make and model/).fill('Star TSP143')
  await pr.getByLabel('Which brand is it?').selectOption('star_tsp143')
  await pr.getByText('80 mm receipt roll').click()
  await pr.getByText('USB', { exact: true }).click()
  await expect(pr.locator('[data-status]')).toContainText("We'll configure it for you")
  for (const d of ['cash_drawer', 'barcode_scanner', 'payment_terminal']) await device(page, d).getByText('I need one', { exact: true }).click()
  await page.getByText('1', { exact: true }).click()
  await shot(page, info, 'buy-1-equipment')
  await next(page)

  await expect(page.getByRole('radio', { name: /Annual/ })).toBeChecked()
  await shot(page, info, 'buy-2-plan')
  await next(page)
  await expect(page.locator('[data-total]')).toHaveText('$986')
  await expect(page.getByText('Configured by Vantis, no charge')).toBeVisible()
  await expect(page.locator('[data-software]')).toContainText(SOFTWARE)
  await expect(page.getByText('Nothing to pay yet.')).toBeVisible()
  await shot(page, info, 'buy-3-estimate')
  await next(page)

  await page.getByLabel('Postal code').fill('90210')
  await next(page)
  await expect(page.getByText('Enter a Canadian postal code, like L3R 5B4.')).toBeVisible()
  await shot(page, info, 'buy-4-errors')
  await pharmacy(page)
  await page.getByText('Yes, please').click()

  // Leave and come back: nothing is lost
  await page.reload(); await ready(page)
  await expect(page.getByLabel('Legal business name')).toHaveValue('1234 Ontario Inc.')
  await shot(page, info, 'buy-4-pharmacy')
  await next(page)
  await shot(page, info, 'buy-5-review')
  await page.getByRole('button', { name: 'Send my request' }).click()

  await expect(page.locator('[data-done]')).toContainText('VR-1042')
  await expect(page.locator('[data-done]')).toContainText('confirm everything before you pay')
  await expect(page.locator('dl')).not.toContainText('subscription')
  await expect(page.locator('[data-total]')).toHaveText('$986')
  await shot(page, info, 'buy-6-done')
  expect(sent).toHaveLength(1)
  expect(sent[0]).toMatchObject({ intent: 'buy', plan: 'annual', registers: 1, wantsCall: true, callTopic: 'demo', consent: true, company_website: '', pharmacy: { postalCode: 'L3R 5B4', province: 'ON' },
    devices: { pos_terminal: { choice: 'have', answers: { os: 'windows_11', ram: '8_or_more', storage: 'ssd', age: 'under_6' } }, receipt_printer: { makeModel: 'Star TSP143' }, cash_drawer: { choice: 'need' }, customer_display: { choice: 'none' } } })
  expect(await page.evaluate(() => localStorage.getItem('vantis-get-v1'))).toBeNull()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('everything from Vantis: $100 off the terminal, printer and drawer, and not with two', async ({ page }) => {
  await page.goto('/get-vantis?intent=buy'); await ready(page)
  await expect(page.locator('[data-save]')).toHaveText('Buy the terminal, printer and cash drawer together and save $100.')
  for (const d of ['pos_terminal', 'receipt_printer', 'cash_drawer', 'barcode_scanner', 'payment_terminal']) await device(page, d).getByText('I need one', { exact: true }).click()
  await expect(device(page, 'customer_display')).toHaveCount(0)
  await page.getByText('1', { exact: true }).click()
  await next(page); await next(page)
  await expect(page.locator('[data-total]')).toHaveText('$2,293')
  await expect(page.locator('dl')).toContainText('Complete set discount (terminal, printer and cash drawer)-$100')
  await expect(page.getByText('Prices in CAD. No HST is added.')).toBeVisible()
  await page.getByRole('button', { name: 'Back' }).click(); await page.getByRole('button', { name: 'Back' }).click()
  await device(page, 'cash_drawer').getByText('I have one', { exact: true }).click()
  await device(page, 'cash_drawer').getByText('Yes, with a phone-style cable').click()
  await next(page); await next(page)
  await expect(page.locator('[data-total]')).toHaveText('$2,276')
  await expect(page.locator('dl')).not.toContainText('Complete set discount')
})

const FREE_DAYS = 'You pay for your equipment first, then get 14 free days. They start when you first activate Vantis on your new terminal, and your subscription is due when they end.'
test('needs our terminal: no trial choice, equipment-only first payment, and switching back brings the trial back', async ({ page }, info) => {
  const { sent } = await mock(page, { body: { reference: 'VR-3001', intent: 'buy', needsReview: false, estimate: { lineItems: [{ name: 'POS terminal', totalCents: 123900 }], firstPaymentCents: 123900, equipmentFirst: true, recurring: { plan: 'annual', amountCents: 72444, interval: 'year' } } } })
  await trialToReview(page)
  await device(page, 'pos_terminal').getByText('I need one', { exact: true }).click()
  await expect(page.locator('[data-free-days]')).toHaveText(FREE_DAYS)
  await shot(page, info, 'terminal-1-equipment')

  // The first step no longer offers a trial
  await page.getByRole('button', { name: 'Back' }).click()
  await expect(page.locator('[data-free-days]')).toHaveText(FREE_DAYS)
  await expect(page.getByRole('button', { name: /free trial/ })).toHaveCount(0)
  await shot(page, info, 'terminal-0-start')
  await page.getByRole('button', { name: /Buy Vantis/ }).click()

  // Their own computer brings it back, and our terminal takes it away again
  await device(page, 'pos_terminal').getByText('I have my own computer', { exact: true }).click()
  await expect(page.locator('[data-free-days]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Back' }).click()
  await page.getByRole('button', { name: /14-day free trial/ }).click()
  await next(page); await next(page)
  await expect(page.locator('[data-total]')).toHaveText('$0')
  await page.getByRole('button', { name: 'Back' }).click(); await page.getByRole('button', { name: 'Back' }).click()
  await device(page, 'pos_terminal').getByText('I need one', { exact: true }).click()

  await next(page); await next(page)
  await expect(page.locator('[data-total]')).toHaveText('$1,239')
  await expect(page.getByText('First payment, equipment only')).toBeVisible()
  await expect(page.locator('[data-software]')).toContainText(SOFTWARE)
  await expect(page.getByText(EVERYTHING)).toHaveCount(0)
  await shot(page, info, 'terminal-3-estimate')
  await next(page); await pharmacy(page); await next(page)
  await shot(page, info, 'terminal-5-review')
  expect(await page.locator('main').innerText()).not.toMatch(/not eligible|unavailable|free trial/i)
  await page.getByRole('button', { name: 'Send my request' }).click()
  await expect(page.locator('[data-done]')).toContainText('Your 14 free days start when you first activate Vantis.')
  await expect(page.locator('[data-total]')).toHaveText('$1,239')
  await shot(page, info, 'terminal-6-done')
  expect(sent[0]).toMatchObject({ intent: 'buy', devices: { pos_terminal: { choice: 'need' } } })
})

async function trialToReview(page: Page) {
  await page.goto('/get-vantis?intent=trial'); await ready(page)
  const answers: [string, string, string][] = [['pos_terminal', 'Which system does it run?', 'windows_10'], ['receipt_printer', 'Which brand is it?', 'epson_tm'], ['payment_terminal', 'Which provider is it from?', 'moneris']]
  for (const [d, l, v] of answers) await device(page, d).getByLabel(l).selectOption(v)
  await device(page, 'pos_terminal').getByText('8 GB or more').click()
  await device(page, 'pos_terminal').getByText('SSD', { exact: true }).click()
  await device(page, 'pos_terminal').getByText('Under 6 years').click()
  await device(page, 'receipt_printer').getByText('80 mm receipt roll').click()
  await device(page, 'receipt_printer').getByText('USB', { exact: true }).click()
  await device(page, 'barcode_scanner').getByText('USB', { exact: true }).click()
  await device(page, 'barcode_scanner').getByText('Yes, 2D').click()
  await device(page, 'cash_drawer').getByText('Yes, with a phone-style cable').click()
  await page.getByText('1', { exact: true }).click()
}

test('trial: trial link on the confirmation', async ({ page }, info) => {
  const { sent } = await mock(page, { body: { reference: 'VR-2001', intent: 'trial', needsReview: false, trialLink: 'https://vantis-portal.vercel.app/auth/start?t=abc', estimate: { lineItems: [{ name: 'Vantis subscription, first month', totalCents: 7449 }], firstPaymentCents: 7449, recurring: { plan: 'monthly', amountCents: 7449, interval: 'month' } } } })
  await trialToReview(page)
  await expect(page.locator('[data-so-far]').filter({ visible: true })).toContainText(EVERYTHING)
  await expect(page.locator('[data-so-far]').filter({ visible: true })).toContainText(SOFTWARE)
  await shot(page, info, 'trial-1-equipment')
  await next(page)
  await page.getByRole('radio', { name: /Monthly/ }).check()
  await next(page)
  await expect(page.locator('[data-total]')).toHaveText('$0')
  await expect(page.getByText(EVERYTHING)).toBeVisible()
  await expect(page.locator('[data-software]')).toContainText(SOFTWARE)
  await expect(page.locator('[data-software]')).toContainText('$74.49 is due when they end')
  await shot(page, info, 'trial-3-estimate')
  await next(page)
  await pharmacy(page)
  await next(page)
  // Edit from the review, then come straight back
  await page.getByRole('button', { name: 'Edit plan' }).click()
  await page.getByRole('button', { name: 'Return to review' }).click()
  await page.getByRole('button', { name: 'Start my free trial' }).click()
  await expect(page.getByRole('link', { name: 'Set up your account' })).toHaveAttribute('href', 'https://vantis-portal.vercel.app/auth/start?t=abc')
  await expect(page.locator('[data-total]')).toHaveText('$0')
  await expect(page.getByText(EVERYTHING)).toBeVisible()
  await expect(page.getByText('when your free days end, if you decide to keep Vantis')).toBeVisible()
  await shot(page, info, 'trial-6-done')
  expect(sent[0]).toMatchObject({ intent: 'trial', plan: 'monthly' })
})

for (const [name, reply] of [['network', 'network'], ['503', { status: 503 }], ['no reference', { body: { ok: true } }]] as const) {
  test(`failure (${name}) offers email and keeps the answers`, async ({ page }, info) => {
    await mock(page, reply as never)
    await trialToReview(page)
    await next(page); await next(page); await next(page)
    await pharmacy(page)
    await next(page)
    await page.getByRole('button', { name: 'Start my free trial' }).click()
    await expect(page.getByText("We couldn't send your request. Email it to us instead.")).toBeVisible()
    const body = new URL((await page.getByRole('link', { name: 'Email my request' }).getAttribute('href'))!).searchParams.get('body')!
    for (const t of ['1234 Ontario Inc.', 'Maple & Main', 'L3R 5B4', 'sam@example.ca', 'Kroll', 'Moneris', 'First payment (equipment only): $0', EVERYTHING, SOFTWARE]) expect(body).toContain(t)
    if (name === '503') await shot(page, info, 'fail-5-fallback')
    await page.reload(); await ready(page)
    await expect(page.getByText('sam@example.ca')).toBeVisible()
  })
}

test('contact form preselects the topic', async ({ page }, info) => {
  await page.goto('/contact?topic=equipment')
  await expect(page.getByLabel('What can we help with?')).toHaveValue('Help choosing equipment')
  await shot(page, info, 'contact')
})

for (const intent of ['buy', 'trial'] as const) test(`first payment is equipment only on the ${intent} path, whatever the plan`, async ({ page }) => {
  await trialToReview(page)
  if (intent === 'buy') { await page.goto('/get-vantis?intent=buy'); await ready(page) }
  const cases: [string[], string][] = [[[], '$0'], [['receipt_printer'], '$168'], [['cash_drawer'], '$285'], [['pos_terminal'], '$1,424'], [['barcode_scanner', 'payment_terminal'], '$2,293']]
  for (const [add, total] of cases) {
    for (const d of add) await device(page, d).getByText('I need one', { exact: true }).click()
    await expect(page.locator('[data-so-far]').filter({ visible: true })).toContainText(total)
    await next(page)
    for (const plan of [/Monthly/, /Annual/]) {
      await page.getByRole('radio', { name: plan }).check()
      await next(page)
      await expect(page.locator('[data-total]')).toHaveText(total)
      await expect(page.locator('[data-software]')).toContainText(SOFTWARE)
      await expect(page.getByText(EVERYTHING)).toHaveCount(total === '$0' ? 1 : 0)
      await page.getByRole('button', { name: 'Back' }).click()
    }
    await page.getByRole('button', { name: 'Back' }).click()
  }
})

test('every page tells the same story', async ({ page }) => {
  for (const path of ['/', '/pricing', '/equipment', '/get-started', '/help/getting-started']) {
    await page.goto(path)
    await expect(page.locator('main')).toContainText('Your first payment is only the equipment you order from us. If you already have everything, it is $0.')
    await expect(page.locator('main')).toContainText(SOFTWARE)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await page.goto('/faq')
  await expect(page.locator('main')).toContainText(SOFTWARE)
  await page.goto('/terms')
  await expect(page.locator('main')).toContainText('$724.44 a year on the annual plan, or $74.49 a month on the monthly plan')
})

const demo = 'https://vantis-demo.vercel.app/**'
test('demo: a page that is not Vantis is never shown', async ({ page }, info) => {
  await page.route(demo, (r) => r.fulfill({ headers: { 'access-control-allow-origin': '*' }, contentType: 'text/html', body: '<title>Vantis Travel</title>' }))
  await page.goto('/demo')
  await expect(page.locator('#demo-video')).toBeVisible()
  await expect(page.locator('#demo iframe')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Open full screen' })).toBeHidden()
  await shot(page, info, 'demo-fallback')
})
test('demo: the real one loads in the frame', async ({ page }, info) => {
  await page.route(demo, (r) => r.fulfill({ headers: { 'access-control-allow-origin': '*' }, contentType: 'text/html', body: '<title>VantisPOS</title><h1>Checkout</h1>' }))
  await page.goto('/demo')
  await expect(page.frameLocator('#demo iframe').getByRole('heading', { name: 'Checkout' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Open full screen' })).toBeVisible()
  await shot(page, info, 'demo-live')
})

test('quick fill sets every sold device, and the running total follows', async ({ page }) => {
  await page.goto('/get-vantis?intent=buy'); await ready(page)
  await page.getByRole('button', { name: 'I need all five' }).click()
  for (const d of ['pos_terminal', 'receipt_printer', 'cash_drawer', 'barcode_scanner', 'payment_terminal']) await expect(device(page, d).getByRole('radio', { name: 'I need one' })).toBeChecked()
  await expect(page.getByText('$2,293', { exact: true }).filter({ visible: true })).toHaveCount(1)
  await device(page, 'pos_terminal').getByText('I have my own computer', { exact: true }).click()
  await expect(page.getByText('$2,293', { exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'I have all five' }).click()
  await expect(device(page, 'payment_terminal').getByRole('radio', { name: 'I have one' })).toBeChecked()
})

test('phone menu: opens, closes with Escape, and gives focus back', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile')
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'Menu' })
  await menu.focus(); await page.keyboard.press('Enter')
  await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeVisible()
  await shot(page, info, 'menu')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: 'Features' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeHidden()
})
