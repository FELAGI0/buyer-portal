import { useRef, useState } from 'react'
import {
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  Download,
  FileText,
  Hourglass,
  Info,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import {
  initialScenario,
  order,
  rub,
  scenarios,
  snapshot,
  steps,
  type Filter,
  type Scenario,
  type Snapshot,
} from './order'
import Products from './Products'

function Header() {
  const dialog = useRef<HTMLDialogElement>(null)
  const { payer } = order
  return (
    <header className="bg-white border-b border-line">
      <div className="wrap flex items-center justify-between h-[74px] gap-3">
        <div className="flex items-center gap-2">
          <img src="/mark.svg" alt="" width="34" height="34" />
          <span className="text-[1.4rem] tracking-[-.05em] font-[760]">СнабПро</span>
          <span className="hidden md:block ml-3 pl-5 border-l border-line text-sm text-muted font-medium">
            Кабинет покупателя
          </span>
        </div>
        <button
          className="account flex items-center gap-3 text-left"
          aria-label="Реквизиты покупателя и плательщика"
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        >
          <span className="rounded-full size-10 bg-mint grid place-items-center text-green">
            <Building2 size={21} />
          </span>
          <span className="hidden sm:grid gap-0.5">
            <strong className="text-sm font-semibold">{payer.name}</strong>
            <span className="text-muted text-[.8125rem]">ИНН {payer.inn}</span>
          </span>
          <span className="sm:hidden text-sm font-medium">Реквизиты</span>
          <ChevronDown size={16} className="text-muted" />
        </button>
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="payer-title"
        className="m-auto rounded-2xl p-6 w-[min(94%,460px)] text-ink shadow-xl"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            const r = e.currentTarget.getBoundingClientRect()
            if (
              e.clientX < r.left ||
              e.clientX > r.right ||
              e.clientY < r.top ||
              e.clientY > r.bottom
            )
              dialog.current?.close()
          }
        }}
      >
        <div className="flex justify-between items-center gap-4 mb-5">
          <h2 id="payer-title">Покупатель и плательщик</h2>
          <button
            className="close"
            aria-label="Закрыть реквизиты"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <dl className="details">
          {Object.entries({
            Организация: payer.name,
            ИНН: payer.inn,
            КПП: payer.kpp,
            Адрес: payer.address,
            'Эл. почта': payer.email,
          }).map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm text-muted mt-5">{payer.note}</p>
      </dialog>
    </header>
  )
}

function DemoSwitch({
  current,
  change,
}: {
  current: Scenario
  change: (scenario: Scenario) => void
}) {
  return (
    <label className="demo inline-flex items-center gap-2 relative bg-white border border-line rounded-[10px] font-medium text-sm">
      <SlidersHorizontal size={17} />
      <span>
        <span className="hidden sm:inline">Демо: </span>
        <span className="change-label">сменить </span>статус
      </span>
      <ChevronDown size={16} />
      <select
        className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
        aria-label="Демо: сменить статус"
        value={current.label}
        onChange={(event) => {
          const target = scenarios.find((s) => s.label === event.target.value)
          if (target) change(target)
        }}
      >
        {scenarios.map((s) => (
          <option key={s.label}>{s.label}</option>
        ))}
      </select>
    </label>
  )
}

type SummaryProps = { scenario: Scenario; data: Snapshot }

function Timeline({ scenario, data, showPending }: SummaryProps & { showPending: () => void }) {
  return (
    <section className="panel timeline flex flex-col" aria-label="Ход заявки">
      <div className="flex items-center justify-between gap-2">
        <h2>Ход заявки</h2>
        <span className="text-muted text-sm">
          Подобрано{' '}
          <b className="font-semibold text-ink">
            {data.matched} из {data.items.length}
          </b>
        </span>
      </div>
      <ol className="steps">
        {steps.map((step, index) => {
          const done = index < scenario.step,
            current = index === scenario.step
          return (
            <li
              key={step}
              data-state={done ? 'done' : current ? 'now' : 'future'}
              aria-current={current ? 'step' : undefined}
            >
              <span className="node" aria-hidden="true">
                {done ? (
                  <Check size={17} strokeWidth={2.8} />
                ) : current && index === 3 ? (
                  <FileText size={17} />
                ) : (
                  index + 1
                )}
              </span>
              {done && <span className="sr-only">Пройдено. </span>}
              <span className="step-name">{step}</span>
            </li>
          )
        })}
      </ol>
      <div className="notice">
        {scenario.step >= 2 ? (
          <button onClick={showPending} className="flex items-center gap-2 w-full text-left group">
            <Clock3 size={18} className="text-amber-700" />
            <span>{data.pending} позиция ожидает подбора</span>
            <span className="ml-auto flex items-center gap-1 font-semibold text-green group-hover:underline">
              Показать
              <ChevronRight size={16} />
            </span>
          </button>
        ) : (
          <p>{scenario.hint}</p>
        )}
      </div>
    </section>
  )
}

function Invoice({ scenario, data }: SummaryProps) {
  const waiting = scenario.payment === 'unpaid'
  return (
    <section className="panel invoice flex flex-col" aria-label="Сумма и оплата">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2>{data.matched ? 'Итого за ' + data.matched + ' позиций' : 'Сумма заявки'}</h2>
        <span className={'badge ' + (waiting ? 'amber' : 'neutral')}>
          {waiting ? <Clock3 size={15} /> : <Hourglass size={14} />}
          {waiting
            ? 'Ожидает оплаты'
            : scenario.payment === 'review'
              ? 'На проверке'
              : 'Счёт не выставлен'}
        </span>
      </div>
      <p className="amount">{data.total === null ? 'Уточняется' : rub(data.total)}</p>
      <p className="text-muted text-sm mb-5">
        {data.total === null
          ? 'Итог появится после подбора товаров.'
          : scenario.payment === 'review'
            ? 'Проверьте счёт. Сумма ещё может измениться.'
            : 'Сумма может измениться после подбора всех позиций.'}
      </p>
      {data.canDownload ? (
        <a
          className="download"
          href={order.invoice.url}
          download={order.invoice.filename}
          aria-describedby="invoice-note"
        >
          <Download size={19} />
          <span>Скачать счёт</span>
          <span className="filetype">PDF</span>
        </a>
      ) : (
        <button className="download" disabled>
          <FileText size={18} />
          {scenario.step === 2 ? 'Готовим счёт' : 'Счёт пока недоступен'}
        </button>
      )}
    </section>
  )
}

export default function App() {
  const [scenario, setScenario] = useState<Scenario>(initialScenario)
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const products = useRef<HTMLElement>(null)
  const data = snapshot(scenario)
  function showPending() {
    setQuery('')
    setFilter('pending')
    products.current?.focus({ preventScroll: true })
    products.current?.scrollIntoView({ block: 'start' })
  }
  return (
    <>
      <a href="#products" className="skip">
        Перейти к товарам
      </a>
      <Header />
      <main className="wrap">
        <div className="title-row flex items-center justify-between gap-3">
          <div className="flex items-center gap-4 flex-wrap">
            <h1>Заявка № {order.number}</h1>
            <span className="badge mint">
              <span className="size-[7px] rounded-full bg-green" />
              {steps[scenario.step]}
            </span>
          </div>
          <DemoSwitch
            current={scenario}
            change={(s) => {
              setScenario(s)
              setFilter('all')
              setQuery('')
            }}
          />
        </div>
        <p className="sr-only" role="status">
          {scenario.label}. {scenario.hint} Подобрано {data.matched} из {data.items.length}.
        </p>
        <div key={scenario.label} className="summary grid gap-5">
          <Timeline scenario={scenario} data={data} showPending={showPending} />
          <Invoice scenario={scenario} data={data} />
        </div>
        <section
          ref={products}
          id="products"
          tabIndex={-1}
          aria-labelledby="products-heading"
          className="panel overflow-hidden scroll-mt-4 focus:outline-none"
        >
          <Products
            data={data}
            filter={filter}
            setFilter={setFilter}
            query={query}
            setQuery={setQuery}
          />
        </section>
        <footer className="flex items-center gap-2 py-6 text-muted text-sm" id="invoice-note">
          <Info size={16} />{' '}
          <span>
            Учебная заявка. Счёт {data.canDownload ? '№ ' + order.invoice.number + ' ' : ''}не
            предназначен для оплаты.
          </span>
        </footer>
      </main>
    </>
  )
}
