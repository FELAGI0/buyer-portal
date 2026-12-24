import { Clock3, Search, SearchX, X } from 'lucide-react'
import { isMatched, rub, selectItems, type Snapshot, type Filter, type Item } from './order'
import ProductArt from './ProductArt'

type Props = {
  data: Snapshot
  filter: Filter
  setFilter: (value: Filter) => void
  query: string
  setQuery: (value: string) => void
}

function productName(name: string) {
  return name.replace(/(\d) (мм|м)$/, '$1\u00a0$2')
}

function Row({ item }: { item: Item }) {
  const matched = isMatched(item)
  return (
    <tr>
      <td className="index">{item.id}</td>
      <th scope="row" className="requested">
        <div className="flex items-center gap-3.5">
          <ProductArt id={item.id} />
          <div>
            <span className="mobile-label">В заявке · № {item.id}</span>
            {productName(item.clientName)}
          </div>
        </div>
      </th>
      <td className="proposal">
        <span className="mobile-label">Предложение поставщика</span>
        {matched ? (
          <>
            {productName(item.supplierName!)}
            <span className="sku">Арт. {item.supplierSku}</span>
          </>
        ) : (
          <span className="badge amber">
            <Clock3 size={15} />
            Ожидает подбора
          </span>
        )}
      </td>
      <td className="qty">
        <span className="mobile-label">Кол-во</span>
        {item.quantity} {item.unit}
      </td>
      <td className="price">
        <span className="mobile-label">Цена</span>
        {matched ? rub(item.unitPriceKopecks!) : <Missing />}
      </td>
      <td className="sum">
        <span className="mobile-label">Сумма</span>
        {matched ? rub(item.lineTotalKopecks!) : <Missing />}
      </td>
      <td className="shipping">
        <span className="mobile-label">Отгрузка</span>
        {matched && item.shippingEta ? (
          <>
            {item.shippingEta.replace(' после оплаты', '')}
            <span className="shipping-note">после оплаты</span>
          </>
        ) : (
          <span className="text-muted">Уточняется</span>
        )}
      </td>
    </tr>
  )
}

function Missing() {
  return (
    <>
      <span aria-hidden="true" className="text-muted font-normal">
        -
      </span>
      <span className="sr-only">Пока неизвестна</span>
    </>
  )
}

export default function Products({ data, filter, setFilter, query, setQuery }: Props) {
  const rows = selectItems(data.items, filter, query)
  const filters = [
    ['all', 'Все', data.items.length],
    ['matched', 'Подобраны', data.matched],
    ['pending', 'В подборе', data.pending],
  ] as const
  return (
    <>
      <div className="toolbar flex items-center">
        <h2 id="products-heading">Товары</h2>
        <div className="filters" role="group" aria-label="Фильтр по статусу">
          {filters.map(([id, name, count]) => (
            <button key={id} aria-pressed={id === filter} onClick={() => setFilter(id)}>
              {name} <span>{count}</span>
            </button>
          ))}
        </div>
        <div className="searchbox flex items-center gap-2.5">
          <Search size={18} className="text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Поиск по названию или артикулу"
            placeholder="Поиск по товарам"
            className="w-full min-w-0 outline-none"
          />
          {query && (
            <button aria-label="Очистить поиск" onClick={() => setQuery('')}>
              <X size={17} />
            </button>
          )}
        </div>
      </div>
      <p className="sr-only" role="status">
        Найдено позиций: {rows.length}
      </p>
      {rows.length ? (
        <table>
          <caption className="sr-only">
            Сопоставление запрошенных и предложенных товаров. Все суммы в рублях.
          </caption>
          <thead>
            <tr>
              <th scope="col" className="index">
                №
              </th>
              <th scope="col" className="requested">
                В вашей заявке
              </th>
              <th scope="col" className="proposal">
                Предложение поставщика
              </th>
              <th scope="col" className="qty">
                Кол-во
              </th>
              <th scope="col" className="price">
                Цена
              </th>
              <th scope="col" className="sum">
                Сумма
              </th>
              <th scope="col" className="shipping">
                Отгрузка
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <Row key={item.id} item={item} />
            ))}
          </tbody>
        </table>
      ) : (
        <div className="text-center py-12 border-t border-line">
          <SearchX size={32} className="mx-auto text-muted mb-3" />
          <p>
            {!query && filter === 'matched' ? 'Подобранных товаров пока нет' : 'Товары не найдены'}
          </p>
          <button
            className="text-green font-semibold text-sm p-3 hover:underline"
            onClick={() => {
              setFilter('all')
              setQuery('')
            }}
          >
            Показать все товары
          </button>
        </div>
      )}
    </>
  )
}
