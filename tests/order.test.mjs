import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { order, scenarios, initialScenario, snapshot, selectItems, rub } from '../src/order.ts'

const original = snapshot(initialScenario)
test('JSON matches the supplied CSV, including empty fields', () => {
  const keys = Object.keys(order.items[0])
  const encode = (value) => {
    const field = String(value ?? '')
    return /[,"\n]/.test(field) ? '"' + field.replaceAll('"', '""') + '"' : field
  }
  const csv = readFileSync('src/data/positions.csv', 'utf8').trim().split(/\r?\n/)
  assert.deepEqual(csv, [
    keys.join(','),
    ...order.items.map((item) => keys.map((k) => encode(item[k])).join(',')),
  ])
})

test('Only priced lines contribute to the invoice', () => {
  assert.equal(original.total, 13178600)
  assert.equal(original.total, order.totalKopecks)
  assert.equal(original.matched, order.processedCount)
  assert.equal(original.items.length, order.totalCount)
  assert.equal(original.pending, 1)
  for (const line of selectItems(original.items, 'matched', '')) {
    assert.equal(line.unitPriceKopecks * line.quantity, line.lineTotalKopecks)
    assert.ok(line.shippingEta)
  }
  const [pending] = selectItems(original.items, 'pending', '')
  assert.equal(pending.id, 10)
  assert.equal(pending.lineTotalKopecks, null)
  assert.equal(rub(13178600).replace(/\s/g, ''), '131786₽')
})
test('Switching scenarios does not mutate the source or expose prices too early', () => {
  scenarios.forEach((s, i) => {
    const view = snapshot(s)
    assert.equal(view.canDownload, i >= 3)
    assert.equal(view.total, i < 2 ? null : original.total)
    if (i < 2)
      assert.ok(
        view.items.every((line) =>
          [
            line.supplierName,
            line.supplierSku,
            line.unitPriceKopecks,
            line.lineTotalKopecks,
            line.shippingEta,
          ].every((field) => field === null),
        ),
      )
  })
  assert.deepEqual(snapshot(initialScenario), original)
  assert.equal(initialScenario.payment, 'unpaid')
  assert.equal(initialScenario.step, scenarios[3].step)
})
test('Search combines the status filter, names and SKU', () => {
  const find = (text, filter = 'all') => selectItems(original.items, filter, text).map((i) => i.id)
  assert.deepEqual(find(' НПвх '), [1, 2])
  assert.deepEqual(find('sinikon'), [1])
  assert.deepEqual(find('DEMO-009'), [9])
  assert.deepEqual(find('тройник', 'pending'), [10])
  assert.deepEqual(find('тройник', 'matched'), [5])
  assert.deepEqual(find('unknown'), [])
})
test('Download path points to the supplied PDF', () => {
  const bytes = readFileSync('public' + order.invoice.url)
  assert.equal(bytes.subarray(0, 5).toString(), '%PDF-')
  assert.equal(bytes.length, 79481)
  assert.ok(order.invoice.url.endsWith('/' + order.invoice.filename))
})
