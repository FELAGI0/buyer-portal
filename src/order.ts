import source from './data/order.json' with { type: 'json' }

export const order = source
export type Item = (typeof order.items)[number]

export const steps = ['Получена', 'В обработке', 'Подобрано частично', 'Счёт готов'] as const
// Payment is a separate state. Releasing the invoice for payment does not
// complete the search for the remaining product.
export const scenarios = [
  {
    label: steps[0],
    step: 0,
    payment: 'none',
    hint: 'Заявка получена. Дождитесь начала подбора товаров.',
  },
  {
    label: steps[1],
    step: 1,
    payment: 'none',
    hint: 'Проверяем наличие и цены у поставщиков. От вас пока ничего не требуется.',
  },
  {
    label: steps[2],
    step: 2,
    payment: 'none',
    hint: 'Готовим счёт на подобранные товары. Проверьте предложение.',
  },
  {
    label: steps[3],
    step: 3,
    payment: 'review',
    hint: 'Скачайте счёт и проверьте товары и реквизиты.',
  },
  {
    label: 'Ожидает оплаты',
    step: 3,
    payment: 'unpaid',
    hint: 'Скачайте и проверьте счёт на подобранные товары.',
  },
] as const
export type Scenario = (typeof scenarios)[number]
export const initialScenario = order.paymentStatus === 'unpaid' ? scenarios[4] : scenarios[3]

const money = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: order.currency,
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})
export function rub(kopecks: number) {
  return money.format(kopecks / 100)
}

export function isMatched(item: Item) {
  return (
    item.status === 'matched' &&
    item.unitPriceKopecks !== null &&
    item.lineTotalKopecks !== null &&
    item.supplierName !== null
  )
}

export function snapshot(scenario: Scenario) {
  const items: Item[] =
    scenario.step >= 2
      ? order.items
      : order.items.map((item) => ({
          ...item,
          status: 'pending',
          supplierName: null,
          supplierSku: null,
          unitPriceKopecks: null,
          lineTotalKopecks: null,
          shippingEta: null,
        }))
  const matched = items.filter(isMatched)
  const total = matched.length
    ? matched.reduce((sum, item) => sum + item.lineTotalKopecks!, 0)
    : null
  return {
    items,
    total,
    matched: matched.length,
    pending: items.length - matched.length,
    canDownload: scenario.step === 3,
  }
}

export type Snapshot = ReturnType<typeof snapshot>
export type Filter = 'all' | 'matched' | 'pending'
export function selectItems(items: Item[], filter: Filter, query: string) {
  const needle = query.trim().toLowerCase()
  return items.filter(
    (item) =>
      (filter === 'all' || isMatched(item) === (filter === 'matched')) &&
      [item.clientName, item.supplierName, item.supplierSku].some((name) =>
        name?.toLowerCase().includes(needle),
      ),
  )
}
