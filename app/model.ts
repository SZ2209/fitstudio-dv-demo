export const trainers = ["Domagoj", "Filip", "Luka"];
export const prices = [0, 0, 70, 85, 100];
export const groups = ["Muška", "Ženska", "Miješana", "Individualni"];
export const days = ["Pon", "Uto", "Sri", "Čet", "Pet", "Sub", "Ned"];
export const key = (d: Date) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export const date = (s: string) => new Date(s + "T12:00");
export function add(s: string, n: number) {
  const d = date(s);
  d.setDate(d.getDate() + n);
  return key(d);
}
export const dow = (s: string) => (date(s).getDay() + 6) % 7;
export const monday = (s: string) => add(s, -dow(s));
export const fmt = (s: string) => date(s).toLocaleDateString("hr-HR");
export const month = (s: string) => s.slice(0, 7);
export const money = (n: number) =>
  n.toLocaleString("hr-HR", { maximumFractionDigits: 2 }) + " €";
export type Client = {
  id: number;
  name: string;
  email: string;
  sex: number;
  plan: number;
  custom: number | null;
  active: boolean;
};
export const fee = (c: Client) => c.custom ?? prices[c.plan];
export function slots(day: string) {
  const i = dow(day);
  const types =
    i === 6
      ? []
      : i === 5
        ? [2, 1]
        : i % 2
          ? [2, 1, 1, 2, 1, 1, 0, 3, 1, 0]
          : [0, 1, 1, 2, 1, 1, 1, 0, 1, 0];
  return types.map((type, j) => {
    const time =
      i === 5
        ? ["08:00", "09:00"][j]
        : [
            "07:00",
            "08:00",
            "09:00",
            "10:00",
            "15:30",
            "16:30",
            "17:30",
            "18:30",
            "19:30",
            "20:30",
          ][j];
    return {
      day,
      time,
      type,
      id: day + "T" + time,
      series: i + time,
      shift: day + (time < "12" ? "a" : "b"),
      cap: type === 3 ? 1 : 6,
    };
  });
}
export type Slot = ReturnType<typeof slots>[number];
export type Lists = Record<string, number[]>;
export function seed(today: string) {
  const clients: Client[] = Array.from({ length: 100 }, (_, i) => {
    const sex = i % 5 < 3 ? 1 : 0;
    const name =
      (sex
        ? "Ana Ema Mia Dora Petra Lucija Iva Nina Sara Tea"
        : "Ivan Marko Toni Ante Jakov Petar Tin Roko Fran Vito"
      ).split(" ")[i % 10] +
      " " +
      "Marić Babić Kovač Šarić Grgić Vuković Novak Jurić Horvat Perić".split(
        " ",
      )[Math.floor(i / 10)];
    return {
      name,
      id: i,
      sex,
      email: "demo" + (i + 1) + "@example.invalid",
      plan: i % 10 < 4 ? 2 : i % 10 < 8 ? 3 : 4,
      active: i < 94,
      custom: i === 21 ? 0 : i === 32 ? 55 : null,
    };
  });
  const bookings: Lists = {},
    absent: Lists = {};
  for (let w = -6; w <= 1; w++) {
    const count = clients.map(() => 0);
    for (let i = 0; i < 6; i++) {
      const day = add(monday(today), 7 * w + i);
      for (const [j, s] of slots(day).entries()) {
        const ids: number[] = (bookings[s.id] = []);
        const target = Math.min(
          s.cap,
          2 + (Math.abs(w * 13 + i * 7 + j * 3 + Math.floor(j / 2)) % 5),
        );
        for (let k = 0; k < 100 && ids.length < target; k++) {
          const c = clients[(k * 17 + i * 31 + j * 9 + w * 3 + 100) % 100];
          if (
            c.active &&
            count[c.id] < c.plan &&
            (s.type >= 2 || s.type === c.sex)
          ) {
            count[c.id]++;
            ids.push(c.id);
          }
        }
        if (day < today && j === 2 && ids.length && i % 2 === 0)
          absent[s.id] = [ids[0]];
      }
    }
  }
  const payments = Array.from({ length: 6 }, (_, i) => {
    const d = date(today);
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    return clients
      .filter((c) => c.id < [81, 90, 78, 87, 74, 68][i] && fee(c))
      .map((c) => ({
        id: c.id,
        amount: fee(c),
        day: add(key(d), c.id % (i ? 27 : date(today).getDate())),
      }));
  }).flat();
  return {
    clients,
    bookings,
    absent,
    payments,
    removed: {} as Record<string, string>,
    cancelled: [] as string[],
    shifts: {} as Record<string, number>,
    theme: "Sistemska",
    studio: "Fit Studio DV",
    role: 0,
    member: 0,
  };
}
export type Data = ReturnType<typeof seed>;
export const off = (d: Data, s: Slot) =>
  d.cancelled.includes(s.id) || d.removed[s.series] <= s.day;
export const weekSlots = (day: string) =>
  Array.from({ length: 7 }, (_, i) => slots(add(monday(day), i))).flat();
export const roster = (d: Data, s: Slot) =>
  off(d, s) ? [] : (d.bookings[s.id] ?? []);
export function restriction(d: Data, s: Slot, c: Client, now: Date) {
  if (off(d, s)) return "Otkazano";
  if (new Date(s.id) <= now) return "Termin je prošao";
  if (!c.active) return "Neaktivna članarina";
  if (s.type < 2 && s.type !== c.sex) return "Grupa ne odgovara spolu člana";
  if (roster(d, s).includes(c.id)) return "Već rezervirano";
  if (roster(d, s).length >= s.cap) return "Popunjeno";
  if (
    weekSlots(s.day).filter((t) => roster(d, t).includes(c.id)).length >= c.plan
  )
    return "Tjedni limit je dosegnut";
  return "";
}
