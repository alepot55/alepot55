"use client"

import { useState } from "react"
import { By } from "@/components/figures/by"
import { Press } from "@/components/figures/controls"

interface Level {
  price: number
  /** quantities, the oldest order first */
  orders: number[]
}
interface Book {
  asks: Level[]
  bids: Level[]
}

// prices in cents, best price first
const START: Book = {
  asks: [
    { price: 10001, orders: [3, 4] },
    { price: 10002, orders: [6, 2, 3] },
    { price: 10003, orders: [5, 8] },
  ],
  bids: [
    { price: 10000, orders: [4, 2] },
    { price: 9999, orders: [5, 5] },
    { price: 9998, orders: [7, 3, 4] },
  ],
}
const QUANTITY = 5
const money = (cents: number) => (cents / 100).toFixed(2)

/** best price first, and at one price the oldest order first */
function match(levels: Level[]): { left: Level[]; fills: { price: number; n: number }[] } {
  let want = QUANTITY
  const fills: { price: number; n: number }[] = []
  const left = levels.map((l) => {
    const orders: number[] = []
    let n = 0
    for (const q of l.orders) {
      const take = Math.min(q, want)
      want -= take
      n += take
      if (q > take) orders.push(q - take)
    }
    if (n) fills.push({ price: l.price, n })
    return { ...l, orders }
  })
  return { left, fills }
}

/** A small book with the matching rule of the simulator. */
export function OrderBook() {
  const [book, setBook] = useState(START)
  const [said, setSaid] = useState("Best price first, then the order that came first.")

  const trade = (side: "asks" | "bids") => {
    const { left, fills } = match(book[side])
    const n = fills.reduce((s, f) => s + f.n, 0)
    setBook({ ...book, [side]: left })
    const verb = side === "asks" ? "Bought" : "Sold"
    setSaid(n ? `${verb} ${fills.map((f) => `${f.n} at ${money(f.price)}`).join(" and ")}${n < QUANTITY ? side === "asks" ? ", and nobody is left selling" : ", and nobody is left buying" : ""}.` : "Nobody is left on that side.")
  }

  const row = (l: Level, tone: string) => (
    <li key={l.price} className="grid grid-cols-[3.75rem_1fr] items-center gap-3">
      <span className={l.orders.length ? "" : "text-mute"}>{money(l.price)}</span>
      <span className="flex h-9 gap-[3px] sm:h-11">
        {l.orders.map((q, i) => (
          // counted from the newest, so an order keeps its place when an older one is filled
          <span
            key={l.orders.length - i}
            className={`flex items-center justify-center overflow-hidden transition-[width] duration-300 ${tone}`}
            style={{ width: `${(q / 14) * 100}%` }}
          >
            {q}
          </span>
        ))}
      </span>
    </li>
  )

  return (
    <div className="narrow text-note">
      <ul role="list" className="space-y-[3px]" aria-label="Sell orders, by price">
        {[...book.asks].reverse().map((l) => row(l, "bg-line"))}
      </ul>
      <p className="my-2 border-t border-ink" aria-hidden="true" />
      <ul role="list" className="space-y-[3px]" aria-label="Buy orders, by price">
        {book.bids.map((l) => row(l, "bg-ink text-paper"))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <Press onClick={() => trade("asks")}>
          Buy {QUANTITY}
        </Press>
        <Press onClick={() => trade("bids")}>
          Sell {QUANTITY}
        </Press>
        <Press
          onClick={() => {
            setBook(START)
            setSaid("Best price first, then the order that came first.")
          }}
        >
          Start over
        </Press>
      </div>
      <p className="mt-3 min-h-[1.45em] font-semibold" aria-live="polite">
        {said}
      </p>
      <p className="mt-1 text-mute">A toy book to try the rule on. Grey sells, <By day="black" night="white" /> buys. In a row the oldest order is on the left.</p>
    </div>
  )
}
