import {
  Users,
  CalendarDays,
  CalendarCheck,
  Wallet,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { useState } from "react";
import {
  type Data,
  add,
  date,
  days,
  monday,
  month,
  money,
  off,
  roster,
  slots,
  weekSlots,
  fmt,
} from "./model";

export function Dashboard({
  d,
  today,
  children,
  open,
}: {
  d: Data;
  today: string;
  children: React.ReactNode;
  open: () => void;
}) {
  const [offset, set] = useState(0);
  const start = add(monday(today), offset * 7);
  const active = d.clients.filter((c) => c.active);
  const week = weekSlots(today).filter((s) => !off(d, s));
  const paid = d.payments.filter((p) => month(p.day) === month(today));
  const stats = [
    ["Aktivni članovi", active.length, Users, d.clients.length + " ukupno"],
    ["Treninzi", week.length, CalendarDays, "Ovaj tjedan"],
    [
      "Rezervacije",
      week.reduce((n, s) => n + roster(d, s).length, 0),
      CalendarCheck,
      "Ovaj tjedan",
    ],
    [
      "Prihod",
      money(paid.reduce((n, p) => n + p.amount, 0)),
      Wallet,
      "Ovaj mjesec",
    ],
  ] as const;
  const counts = [2, 3, 4].map(
    (p) => active.filter((c) => c.plan === p).length,
  );
  const pct = (n: number) => (100 * n) / (active.length || 1);
  const values = Array.from({ length: 7 }, (_, i) => {
    const day = add(start, i),
      list = slots(day).filter((s) => !off(d, s));
    return [
      list.reduce((n, s) => n + roster(d, s).length, 0),
      list.reduce((n, s) => n + s.cap, 0),
    ];
  });
  const day =
    Array.from({ length: 7 }, (_, i) => add(today, i)).find((t) =>
      slots(t).some((s) => !off(d, s)),
    ) ?? today;
  return (
    <>
      <div className="stats grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(([label, n, Icon, detail], i) => (
          <section key={label} className={"stat tone" + i}>
            <span className="tile">
              <Icon size={22} />
            </span>
            <div>
              <span>{label}</span>
              <strong>{n}</strong>
              <small>{detail}</small>
            </div>
          </section>
        ))}
      </div>
      <div className="charts grid gap-5">
        <section>
          <div className="row">
            <h2>Popunjenost treninga</h2>
            <div className="flex items-center gap-2">
              <button
                aria-label="Prethodni tjedan"
                onClick={() => set(offset - 1)}
              >
                <ChevronLeft />
              </button>
              <button onClick={() => set(0)}>
                {offset
                  ? date(start).toLocaleDateString("hr", {
                      day: "numeric",
                      month: "short",
                    })
                  : "Ovaj tjedan"}
              </button>
              <button
                aria-label="Sljedeći tjedan"
                onClick={() => set(offset + 1)}
              >
                <ChevronRight />
              </button>
            </div>
          </div>
          <div className="legend">
            <i />
            Rezervirano
            <i />
            Slobodno
          </div>
          <div className="plot">
            {[60, 45, 30, 15, 0].map((n) => (
              <div key={n} style={{ bottom: (n / 60) * 100 + "%" }}>
                <small>{n}</small>
              </div>
            ))}
            {values.map(([n, max], i) => (
              <article key={i} title={days[i] + " · " + n + " / " + max}>
                <div style={{ height: (max / 60) * 100 + "%" }}>
                  <b style={{ height: (n / (max || 1)) * 100 + "%" }} />
                </div>
                <small>{days[i]}</small>
              </article>
            ))}
          </div>
        </section>
        <section>
          <h2>Članarine po paketu</h2>
          <div className="distribution">
            <div
              className="ring"
              style={{
                background: active.length
                  ? "conic-gradient(var(--primary) " +
                    pct(counts[0]) +
                    "%, #28bba5 0 " +
                    pct(counts[0] + counts[1]) +
                    "%, #ffad52 0)"
                  : "var(--line)",
              }}
            >
              <div>
                <strong>{active.length}</strong>
                <small>Aktivnih</small>
              </div>
            </div>
            <div className="packages">
              {counts.map((n, i) => (
                <div key={i}>
                  <i
                    style={{
                      background: ["var(--primary)", "#28bba5", "#ffad52"][i],
                    }}
                  />
                  {i + 2}× tjedno<b>{n}</b>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
      <section className="tablebox">
        <div className="row">
          <h2>
            {day === today ? "Današnji treninzi" : "Treninzi · " + fmt(day)}
          </h2>
          <button className="link" onClick={open}>
            Otvori kalendar <ArrowRight />
          </button>
        </div>
        {children}
      </section>
    </>
  );
}
