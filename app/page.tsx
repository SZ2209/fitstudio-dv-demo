"use client";
import { useEffect, useRef, useState } from "react";
import {
  Dumbbell,
  LayoutDashboard,
  CalendarDays,
  Users,
  CalendarCheck,
  IdCard,
  Wallet,
  UserX,
  Contact,
  CalendarClock,
  Settings,
  UserRound,
  Menu,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Monitor,
  Plus,
  X,
  Search,
  Pencil,
  ArrowUpRight,
  PanelLeft,
} from "lucide-react";
import { Dashboard } from "./dashboard";
import {
  add,
  date,
  days,
  fee,
  fmt,
  groups,
  key,
  monday,
  money,
  month,
  off,
  prices,
  restriction,
  roster,
  seed,
  slots,
  trainers,
  weekSlots,
  type Client,
  type Data,
  type Slot,
} from "./model";

const pages = [
  "Nadzorna ploča",
  "Kalendar",
  "Klijenti",
  "Rezervacije",
  "Članarine",
  "Uplate",
  "Nedolasci",
  "Treneri",
  "Raspored trenera",
  "Postavke",
  "Portal članova",
];
const icons = [
  LayoutDashboard,
  CalendarDays,
  Users,
  CalendarCheck,
  IdCard,
  Wallet,
  UserX,
  Contact,
  CalendarClock,
  Settings,
  UserRound,
];
const routes = [
  "pregled",
  "kalendar",
  "klijenti",
  "rezervacije",
  "clanarine",
  "uplate",
  "nedolasci",
  "treneri",
  "raspored",
  "postavke",
  "portal",
];
const themes = ["Sistemska", "Svijetla", "Tamna"];
const storage = "fit-dv-1";
function allowed(role: number, p: number) {
  return (
    p === 9 || (role === 3 ? p === 10 : role === 0 || ![4, 5, 10].includes(p))
  );
}
function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
}
function Table({
  labels,
  children,
}: {
  labels: string;
  children: React.ReactNode;
}) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {labels.split("|").map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close}>
      <div className="row mb-5">
        <h2>{title}</h2>
        <button aria-label="Zatvori" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export default function Home() {
  const [data, save] = useState<Data>();
  const [now, tick] = useState<Date>();
  const [route, setRoute] = useState(0);
  const [day, setDay] = useState("");
  const [daily, setDaily] = useState(false);
  const [drawer, toggle] = useState(false);
  const [query, search] = useState("");
  const [filter, filterBy] = useState("");
  const [modal, show] = useState("");
  const [slot, pick] = useState<Slot>();
  const [client, choose] = useState(0);
  const [notice, warn] = useState("");
  useEffect(() => {
    function navigate() {
      setRoute(routes.indexOf(location.hash.slice(1)));
      toggle(false);
      show("");
      search("");
      filterBy("");
    }
    const init = requestAnimationFrame(() => {
      const time = new Date();
      navigate();
      tick(time);
      setDay(key(time));
      try {
        save(
          JSON.parse(localStorage.getItem(storage) ?? "null") ??
            seed(key(time)),
        );
      } catch {
        save(seed(key(time)));
        warn("Lokalna pohrana nije dostupna.");
      }
    });
    const timer = setInterval(() => tick(new Date()), 30000);
    window.addEventListener("hashchange", navigate);
    return () => {
      cancelAnimationFrame(init);
      clearInterval(timer);
      window.removeEventListener("hashchange", navigate);
    };
  }, []);
  if (!data || !now) return <div className="p-10">Učitavanje…</div>;
  const d = data,
    today = key(now),
    admin = d.role === 0,
    member = d.role === 3;
  const p = allowed(d.role, route) && route >= 0 ? route : member ? 10 : 0;
  const portal = p === 10;
  const c = d.clients[portal ? d.member : client];
  const role = member ? d.clients[d.member].name : trainers[d.role];
  const start = monday(day);
  const dashboardDay =
    Array.from({ length: 7 }, (_, i) => add(today, i)).find((t) =>
      slots(t).some((s) => !off(d, s)),
    ) ?? today;
  const assigned = (s: Slot) =>
    d.shifts[s.shift] ?? (date(s.day).getDay() + (s.time < "12" ? 0 : 1)) % 3;
  const paid = (id: number) =>
    d.payments.reduce(
      (n, x) =>
        n + (x.id === id && month(x.day) === month(today) ? x.amount : 0),
      0,
    );
  const debt = (x: Client) =>
    x.active ? Math.max(0, Math.round((fee(x) - paid(x.id)) * 100) / 100) : 0;
  function update(patch: Partial<Data>) {
    const next = { ...d, ...patch };
    save(next);
    try {
      localStorage.setItem(storage, JSON.stringify(next));
      warn("");
    } catch {
      warn("Promjene nisu spremljene u preglednik.");
    }
  }
  function go(i: number) {
    window.history.pushState(null, "", "#" + routes[i]);
    setRoute(i);
    window.scrollTo(0, 0);
    toggle(false);
    show("");
    search("");
    filterBy("");
  }
  function details(s: Slot) {
    pick(s);
    show("Termin");
  }
  function change(s: Slot, id: number, absence = false) {
    const field = absence ? "absent" : "bookings";
    const list = d[field][s.id] ?? [];
    if (!absence && !list.includes(id)) {
      const error = restriction(d, s, d.clients[id], new Date());
      if (error) return alert(error);
    }
    if (!absence && new Date(s.id) <= new Date())
      return alert("Termin je prošao.");
    update({
      [field]: {
        ...d[field],
        [s.id]: list.includes(id)
          ? list.filter((n) => n !== id)
          : [...list, id],
      },
    });
  }
  const selector = (
    <select
      aria-label="Odabir člana"
      value={c.id}
      onChange={(e) =>
        portal ? update({ member: +e.target.value }) : choose(+e.target.value)
      }
    >
      {d.clients.map((x) => (
        <option key={x.id} value={x.id}>
          {x.name}
        </option>
      ))}
    </select>
  );
  const controls = (
    <div className="toolbar">
      <button
        aria-label="Prethodno"
        onClick={() => setDay(add(day, daily && p !== 8 ? -1 : -7))}
      >
        <ChevronLeft />
      </button>
      <input
        aria-label="Datum"
        type="date"
        value={day}
        onChange={(e) => {
          if (e.target.value) setDay(e.target.value);
        }}
      />
      <button
        aria-label="Sljedeće"
        onClick={() => setDay(add(day, daily && p !== 8 ? 1 : 7))}
      >
        <ChevronRight />
      </button>
      <button onClick={() => setDay(today)}>Danas</button>
      {p !== 8 && (
        <>
          <button
            className={daily ? "selected" : ""}
            onClick={() => setDaily(true)}
          >
            Dan
          </button>
          <button
            className={!daily ? "selected" : ""}
            onClick={() => setDaily(false)}
          >
            Tjedan
          </button>
        </>
      )}
    </div>
  );
  function schedule(list: Slot[]) {
    list = list.filter((s) => !(d.removed[s.series] <= s.day));
    if (!list.length)
      return <p className="p-5">Nema treninga za odabrani dan.</p>;
    return (
      <Table labels="Vrijeme|Trening|Trener|Popunjenost|Status| ">
        {list.map((s) => {
          const n = roster(d, s).length,
            full = n === s.cap,
            ended = new Date(s.id) <= now!,
            cancel = off(d, s),
            mine = roster(d, s).includes(c.id);
          const coach = assigned(s);
          return (
            <tr
              key={s.id}
              onClick={() => details(s)}
              className="cursor-pointer"
            >
              <td>
                <b>{s.time}</b>
              </td>
              <td>
                <span className={"dot type" + s.type} />
                {groups[s.type]}
                {s.type !== 3 ? " grupa" : ""}
              </td>
              <td>
                <span className={"avatar tone" + coach}>
                  {trainers[coach][0]}
                </span>
                {trainers[coach]}
              </td>
              <td>
                <div className="flex items-center gap-3">
                  <div className="meter">
                    <div style={{ width: (n / s.cap) * 100 + "%" }} />
                  </div>
                  {n} / {s.cap}
                </div>
              </td>
              <td>
                <span
                  className={
                    "badge " +
                    (cancel ? "red" : ended ? "grey" : full ? "purple" : "")
                  }
                >
                  {cancel
                    ? "Otkazano"
                    : ended
                      ? "Završeno"
                      : full
                        ? "Popunjeno"
                        : "Slobodno"}
                </span>
              </td>
              <td>
                <button
                  aria-label={"Detalji " + s.time}
                  onClick={(e) => {
                    e.stopPropagation();
                    details(s);
                  }}
                >
                  {portal || p === 3 ? (
                    mine ? (
                      "Rezervirano"
                    ) : (
                      "Detalji"
                    )
                  ) : (
                    <ChevronRight />
                  )}
                </button>
              </td>
            </tr>
          );
        })}
      </Table>
    );
  }
  const filtered = d.clients.filter(
    (x) =>
      x.name.toLowerCase().includes(query.toLowerCase()) &&
      (!filter ||
        (filter === "dug"
          ? debt(x) > 0
          : filter === "da"
            ? x.active
            : filter === "ne"
              ? !x.active
              : x.plan === +filter)),
  );
  const history = (person?: number) => (
    <Table labels="Datum|Član|Gotovina">
      {d.payments
        .filter((x) => person === undefined || x.id === person)
        .sort((a, b) => b.day.localeCompare(a.day))
        .map((x, i) => (
          <tr key={i}>
            <td>{fmt(x.day)}</td>
            <td>{d.clients[x.id].name}</td>
            <td>{money(x.amount)}</td>
          </tr>
        ))}
    </Table>
  );
  const ids = slot ? roster(d, slot) : [];
  const past = slot && new Date(slot.id) <= now;
  const error = slot ? restriction(d, slot, c, now) : "";
  const shifts = Array.from({ length: 6 }, (_, i) => add(start, i));
  const missing = Object.entries(d.absent)
    .flatMap(([id, arr]) => arr.map((n) => ({ id, n })))
    .sort((a, b) => b.id.localeCompare(a.id));
  return (
    <div
      className={
        "app " +
        ["system", "light", "dark"][themes.indexOf(d.theme)] +
        (drawer ? " expanded" : "")
      }
    >
      {drawer && <div className="shade" onClick={() => toggle(false)} />}
      <aside>
        <div className="brand">
          <span>
            <Dumbbell />
          </span>
          <div>
            <h2>{d.studio}</h2>
            <small>Gym Manager</small>
          </div>
        </div>
        <nav>
          {pages.map((name, i) => {
            if (!allowed(d.role, i)) return null;
            const Icon = icons[i];
            return (
              <div key={name}>
                {[0, 7, 9].includes(i) && (
                  <h3>{i === 0 ? "Pregled" : i === 7 ? "Tim" : "Sustav"}</h3>
                )}
                <a
                  href={"#" + routes[i]}
                  className={p === i ? "selected" : ""}
                  onClick={() => go(i)}
                >
                  <Icon />
                  {name}
                </a>
              </div>
            );
          })}
        </nav>
        <button className="profile" onClick={() => show("Promijeni ulogu")}>
          <span className="avatar">{initials(role)}</span>
          <div>
            {role}
            <small>
              {["Administrator", "Trener", "Trener", "Član"][d.role]}
            </small>
          </div>
          <ChevronDown />
        </button>
      </aside>
      <main>
        <header>
          <button aria-label="Izbornik" onClick={() => toggle(!drawer)}>
            <PanelLeft className="desktop" />
            <Menu className="mobile" />
          </button>
          <span className="border-l pl-5">{pages[p]}</span>
          <div className="grow" />
          <button
            title={"Tema · " + d.theme}
            onClick={() =>
              update({ theme: themes[(themes.indexOf(d.theme) + 1) % 3] })
            }
          >
            {d.theme === "Tamna" ? (
              <Moon />
            ) : d.theme === "Svijetla" ? (
              <Sun />
            ) : (
              <Monitor />
            )}
          </button>
          <button className="role" onClick={() => show("Promijeni ulogu")}>
            <span className="avatar">{initials(role)}</span>
            {role}
            <ChevronDown />
          </button>
        </header>
        <div className="content">
          {notice && <p>{notice}</p>}
          <div className="row heading">
            <div>
              <h1>{p === 0 ? "Pozdrav, " + role + "!" : pages[p]}</h1>
              <p className="capitalizeFirst">
                {now.toLocaleDateString("hr-HR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
            {p === 0 && (
              <button
                className="primary"
                onClick={() => {
                  setDay(today);
                  setDaily(true);
                  go(3);
                }}
              >
                <Plus />
                Nova rezervacija
              </button>
            )}
            {p === 2 && admin && (
              <button className="primary" onClick={() => show("Novi klijent")}>
                <Plus />
                Dodaj klijenta
              </button>
            )}
            {p === 6 && (
              <button
                className="primary"
                onClick={() => {
                  setDay(today);
                  setDaily(true);
                  go(1);
                }}
              >
                <Plus />
                Evidentiraj nedolazak
              </button>
            )}
          </div>
          {p === 0 && (
            <Dashboard
              d={d}
              today={today}
              open={() => {
                setDay(dashboardDay);
                go(1);
              }}
            >
              {schedule(slots(dashboardDay))}
            </Dashboard>
          )}
          {portal && (
            <>
              <section>
                <div className="row">
                  <h2>{c.name}</h2>
                  {admin && selector}
                </div>
                <p>
                  {c.active ? "Aktivna" : "Neaktivna"} članarina · {c.plan}×
                  tjedno · {money(fee(c))} mjesečno
                </p>
                <p>
                  Uplaćeno ovaj mjesec {money(paid(c.id))} · Dug{" "}
                  {money(debt(c))}
                </p>
                <details>
                  <summary>Moje uplate</summary>
                  {history(c.id)}
                </details>
              </section>
            </>
          )}
          {(p === 1 || p === 3 || portal) && (
            <section className="tablebox">
              <div className="row">
                {p === 3 ? (
                  selector
                ) : (
                  <h2>{portal ? "Rezerviraj trening" : "Raspored treninga"}</h2>
                )}
                {controls}
              </div>
              {(p === 3 || portal) && (
                <div className="px-5 pb-4">
                  <b>
                    Rezervacije za tjedan od {fmt(start)} ·{" "}
                    {
                      weekSlots(day).filter((s) => roster(d, s).includes(c.id))
                        .length
                    }{" "}
                    / {c.plan}
                  </b>
                  <div className="toolbar mt-2">
                    {weekSlots(day)
                      .filter((s) => roster(d, s).includes(c.id))
                      .map((s) => (
                        <button key={s.id} onClick={() => details(s)}>
                          {fmt(s.day)} {s.time} <ArrowUpRight />
                        </button>
                      ))}
                  </div>
                </div>
              )}
              {daily ? (
                schedule(slots(day))
              ) : (
                <div className="week">
                  {shifts.map((t, i) => (
                    <div key={t}>
                      <button
                        className={today === t ? "selected" : ""}
                        onClick={() => {
                          setDay(t);
                          setDaily(true);
                        }}
                      >
                        {days[i]} {date(t).getDate()}.
                      </button>
                      {slots(t)
                        .filter((s) => !(d.removed[s.series] <= s.day))
                        .map((s) => (
                          <button
                            className={"event tone" + s.type}
                            key={s.id}
                            onClick={() => details(s)}
                          >
                            <b>
                              {s.time} · {roster(d, s).length}/{s.cap}
                            </b>
                            {off(d, s) ? "Otkazano" : groups[s.type]}
                            <small>
                              {(portal || p === 3) &&
                              roster(d, s).includes(c.id)
                                ? "✓ Rezervirano"
                                : trainers[assigned(s)]}
                            </small>
                          </button>
                        ))}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {p === 4 && (
            <div className="grid gap-4 sm:grid-cols-3">
              {prices.slice(2).map((price, i) => (
                <section key={i}>
                  <h2>{i + 2}× tjedno</h2>
                  <strong>{money(price)}</strong> mjesečno
                </section>
              ))}
            </div>
          )}
          {p === 5 && (
            <section>
              <h2>Gotovina · {month(today)}</h2>
              <p>
                Uplaćeno {money(d.clients.reduce((n, x) => n + paid(x.id), 0))}{" "}
                · Dugovanja {money(d.clients.reduce((n, x) => n + debt(x), 0))}
              </p>
              <details>
                <summary>Sve uplate</summary>
                {history()}
              </details>
            </section>
          )}
          {[2, 4, 5].includes(p) && (
            <section className="tablebox">
              <div className="row">
                <label className="flex items-center gap-2">
                  <Search />
                  <input
                    placeholder="Pretraži klijente"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                </label>
                <select
                  aria-label="Filtar"
                  value={filter}
                  onChange={(e) => filterBy(e.target.value)}
                >
                  <option value="">Svi klijenti</option>
                  <option value="da">Aktivni</option>
                  <option value="ne">Neaktivni</option>
                  {[2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n}× tjedno
                    </option>
                  ))}
                  {admin && <option value="dug">Dugovanja</option>}
                </select>
              </div>
              {!filtered.length && <p className="p-5">Nema rezultata.</p>}
              <Table
                labels={
                  "Klijent|Paket|Status" +
                  (admin ? "|Cijena|Uplaćeno|Dug|Radnje" : "")
                }
              >
                {filtered.map((x) => (
                  <tr key={x.id}>
                    <td>
                      <b>{x.name}</b>
                      <small>{x.email}</small>
                    </td>
                    <td>{x.plan}× tjedno</td>
                    <td>
                      <span className={"badge " + (!x.active ? "grey" : "")}>
                        {x.active ? "Aktivan" : "Neaktivan"}
                      </span>
                    </td>
                    {admin && (
                      <>
                        <td>{fee(x) ? money(fee(x)) : "Besplatno"}</td>
                        <td>{money(paid(x.id))}</td>
                        <td>{money(debt(x))}</td>
                        <td>
                          <button
                            onClick={() => {
                              choose(x.id);
                              show(
                                p === 5
                                  ? "Gotovinska uplata"
                                  : "Uredi klijenta",
                              );
                            }}
                          >
                            {p === 5 ? <Wallet /> : <Pencil />}
                            {p === 5 ? "Uplata" : "Uredi"}
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </Table>
            </section>
          )}
          {p === 6 && (
            <section>
              <p>
                Za unos odaberite prošli termin u kalendaru i označite odsutnog
                člana.
              </p>
              {!missing.length ? (
                "Nema nedolazaka."
              ) : (
                <Table labels="Termin|Klijent|Radnje">
                  {missing.map(({ n, id }) => (
                    <tr key={id + n}>
                      <td>
                        {fmt(id.slice(0, 10))} {id.slice(11)}
                      </td>
                      <td>{d.clients[n].name}</td>
                      <td>
                        <button
                          onClick={() =>
                            update({
                              absent: {
                                ...d.absent,
                                [id]: d.absent[id].filter((v) => v !== n),
                              },
                            })
                          }
                        >
                          Ukloni
                        </button>
                      </td>
                    </tr>
                  ))}
                </Table>
              )}
            </section>
          )}
          {p === 7 && (
            <div className="grid gap-4 md:grid-cols-3">
              {trainers.map((name, i) => (
                <section key={name}>
                  <span className={"tile tone" + i}>
                    <UserRound />
                  </span>
                  <h2 className="mt-4">{name}</h2>
                  <p>{i ? "Trener" : "Administrator"}</p>
                  <p>
                    {
                      weekSlots(today).filter(
                        (s) => !off(d, s) && assigned(s) === i,
                      ).length
                    }{" "}
                    treninga ovaj tjedan
                  </p>
                  <button
                    onClick={() => {
                      setDay(today);
                      go(8);
                    }}
                  >
                    Raspored <ChevronRight />
                  </button>
                </section>
              ))}
            </div>
          )}
          {p === 8 && (
            <section>
              {controls}
              <Table labels="Dan|Jutro|Poslijepodne">
                {shifts.map((t, i) => (
                  <tr key={t}>
                    <td>
                      {days[i]} {fmt(t)}
                    </td>
                    {["a", "b"].map((k, j) => {
                      const s = slots(t)[j * 4];
                      return (
                        <td key={k}>
                          {s ? (
                            <select
                              disabled={!admin || t < today}
                              value={assigned(s)}
                              onChange={(e) =>
                                update({
                                  shifts: {
                                    ...d.shifts,
                                    [t + k]: +e.target.value,
                                  },
                                })
                              }
                            >
                              {trainers.map((name, m) => (
                                <option key={m} value={m}>
                                  {name}
                                </option>
                              ))}
                            </select>
                          ) : (
                            "—"
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </Table>
            </section>
          )}
          {p === 9 && (
            <section className="stack">
              <h2>Izgled</h2>
              <div className="toolbar">
                {themes.map((t) => (
                  <button
                    key={t}
                    className={d.theme === t ? "selected" : ""}
                    onClick={() => update({ theme: t })}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <button onClick={() => show("Promijeni ulogu")}>
                Promijeni ulogu
              </button>
              {admin && (
                <>
                  <h2>Opće postavke</h2>
                  <form
                    className="toolbar"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const name = String(
                        new FormData(e.currentTarget).get("studio"),
                      ).trim();
                      if (name) update({ studio: name });
                    }}
                  >
                    <input
                      key={d.studio}
                      name="studio"
                      required
                      maxLength={24}
                      defaultValue={d.studio}
                    />
                    <button>Spremi naziv</button>
                  </form>
                  <h2>Demo podaci</h2>
                  <button
                    className="danger"
                    onClick={() => {
                      if (
                        confirm(
                          "Izbrisati sve izmjene i vratiti 100 demo klijenata?",
                        )
                      ) {
                        update(seed(today));
                        choose(0);
                        setDay(today);
                        go(0);
                      }
                    }}
                  >
                    Vrati početne podatke
                  </button>
                </>
              )}
            </section>
          )}
        </div>
      </main>
      {modal && (
        <Modal
          title={
            modal === "Termin" && slot
              ? fmt(slot.day) + " · " + slot.time
              : modal
          }
          close={() => show("")}
        >
          {modal === "Promijeni ulogu" && (
            <div className="stack">
              {[...trainers, "Član · " + d.clients[d.member].name].map(
                (name, i) => (
                  <button
                    className={i === d.role ? "selected" : ""}
                    key={i}
                    onClick={() => {
                      update({ role: i });
                      go(i === 3 ? 10 : 0);
                    }}
                  >
                    {name}{" "}
                    {i === 0 ? " · Administrator" : i < 3 ? " · Trener" : ""}
                  </button>
                ),
              )}
              <p>Odabir demo člana dostupan je Domagoju u portalu članova.</p>
            </div>
          )}
          {modal === "Termin" && slot && (
            <div className="stack">
              <h2>
                {groups[slot.type]} · {trainers[assigned(slot)]} · {ids.length}/
                {slot.cap}
              </h2>
              {off(d, slot) ? (
                <p>Trening je otkazan.</p>
              ) : (
                <>
                  {!portal &&
                    ids.map((id) => (
                      <div className="row" key={id}>
                        {d.clients[id].name}
                        <button onClick={() => change(slot, id, !!past)}>
                          {past
                            ? d.absent[slot.id]?.includes(id)
                              ? "Poništi nedolazak"
                              : "Nedolazak"
                            : "Otkaži prijavu"}
                        </button>
                      </div>
                    ))}
                  {!past && (
                    <>
                      {!portal && selector}
                      {portal && ids.includes(c.id) ? (
                        <button onClick={() => change(slot, c.id)}>
                          Otkaži rezervaciju
                        </button>
                      ) : (
                        <button
                          className="primary"
                          disabled={!!error}
                          onClick={() => {
                            change(slot, c.id);
                            show("");
                          }}
                        >
                          {error || "Rezerviraj trening"}
                        </button>
                      )}
                      {admin && !portal && (
                        <>
                          {[
                            "Otkaži ovaj termin",
                            "Ukloni od ovog datuma nadalje",
                          ].map((label, i) => (
                            <button
                              className="danger"
                              key={label}
                              onClick={() => {
                                if (
                                  confirm(
                                    label +
                                      "? Pripadajuće rezervacije više neće vrijediti.",
                                  )
                                ) {
                                  update(
                                    i
                                      ? {
                                          removed: {
                                            ...d.removed,
                                            [slot.series]: slot.day,
                                          },
                                        }
                                      : {
                                          cancelled: [...d.cancelled, slot.id],
                                        },
                                  );
                                  show("");
                                }
                              }}
                            >
                              {label}
                            </button>
                          ))}
                        </>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
          )}
          {modal === "Gotovinska uplata" && (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                const amount = Number(
                  new FormData(e.currentTarget).get("amount"),
                );
                update({
                  payments: [{ id: c.id, day: today, amount }, ...d.payments],
                });
                show("");
              }}
            >
              <h2>{c.name}</h2>
              <label>
                Iznos (€)
                <input
                  required
                  type="number"
                  step=".01"
                  min=".01"
                  name="amount"
                  defaultValue={debt(c) || ""}
                />
              </label>
              <button className="primary">Evidentiraj uplatu</button>
            </form>
          )}
          {(modal === "Novi klijent" || modal === "Uredi klijenta") && (
            <ClientForm
              existing={modal === "Novi klijent" ? undefined : c}
              submit={(x) => {
                const id = x.id < 0 ? d.clients.length : x.id;
                const counts: Record<string, number> = {};
                for (const [stamp, list] of Object.entries(d.bookings)) {
                  if (!list.includes(id)) continue;
                  const t = stamp.slice(0, 10),
                    s = slots(t).find((v) => v.id === stamp)!;
                  if (off(d, s)) continue;
                  const w = monday(t);
                  counts[w] = (counts[w] ?? 0) + 1;
                  if (
                    new Date(stamp) > new Date() &&
                    (!x.active ||
                      counts[w] > x.plan ||
                      (s.type < 2 && x.sex !== s.type))
                  )
                    return alert(
                      "Najprije otkažite nespojive rezervacije za " + fmt(t),
                    );
                }
                const clients = [...d.clients];
                clients[id] = { ...x, id };
                update({ clients });
                show("");
              }}
            />
          )}
        </Modal>
      )}
    </div>
  );
}
function ClientForm({
  existing: x,
  submit,
}: {
  existing?: Client;
  submit: (x: Client) => void;
}) {
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        submit({
          id: x?.id ?? -1,
          name: String(f.get("name")).trim(),
          email: String(f.get("email")),
          plan: Number(f.get("plan")),
          sex: Number(f.get("sex")),
          custom: f.get("price") === "" ? null : Number(f.get("price")),
          active: f.has("active"),
        });
      }}
    >
      <label>
        Ime i prezime
        <input
          name="name"
          required
          pattern=".*\S.*"
          maxLength={55}
          defaultValue={x?.name}
        />
      </label>
      <label>
        E-pošta
        <input name="email" type="email" defaultValue={x?.email} />
      </label>
      <label>
        Spol
        <select name="sex" defaultValue={x?.sex ?? 1}>
          <option value="0">Muški</option>
          <option value="1">Ženski</option>
        </select>
      </label>
      <label>
        Paket
        <select name="plan" defaultValue={x?.plan ?? 2}>
          {[2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {n}× tjedno · {money(prices[n])}
            </option>
          ))}
        </select>
      </label>
      <label>
        Individualna cijena (€)
        <input
          name="price"
          type="number"
          min="0"
          step=".01"
          placeholder="Prazno za cijenu paketa, 0 za besplatno"
          defaultValue={x?.custom ?? ""}
        />
      </label>
      <label>
        <input
          name="active"
          type="checkbox"
          defaultChecked={x?.active ?? true}
        />{" "}
        Aktivna članarina
      </label>
      <button className="primary">Spremi</button>
    </form>
  );
}
