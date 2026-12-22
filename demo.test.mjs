import assert from "node:assert/strict";
import {
  seed,
  weekSlots,
  slots,
  roster,
  restriction,
  off,
  add,
} from "./app/model.ts";

const day = "2026-12-21";
const d = seed(day);
assert.equal(d.clients.length, 100);
assert.equal(new Set(d.clients.map((x) => x.name)).size, 100);
assert.equal(weekSlots(day).length, 52);
for (let w = -6; w <= 1; w++) {
  const counts = d.clients.map(() => 0);
  for (const s of weekSlots(add(day, 7 * w))) {
    const list = roster(d, s);
    assert.ok(list.length <= s.cap);
    assert.equal(new Set(list).size, list.length);
    for (const id of list) {
      const c = d.clients[id];
      assert.ok(c.active && (s.type >= 2 || s.type === c.sex));
      assert.ok(++counts[id] <= c.plan);
    }
  }
}
const [male, female, next] = slots(add(day, 21));
const c = d.clients[0],
  now = new Date(day);
assert.match(restriction(d, male, c, now), /spolu/);
assert.equal(restriction(d, female, c, now), "");
d.bookings[female.id] = [0];
assert.match(restriction(d, female, c, now), /Već/);
d.bookings[next.id] = [0];
assert.match(restriction(d, slots(add(day, 22))[1], c, now), /limit/);
d.cancelled.push(next.id);
assert.equal(roster(d, next).length, 0);
assert.equal(restriction(d, slots(add(day, 22))[1], c, now), "");
d.removed[female.series] = female.day;
assert.ok(off(d, slots(add(day, 28))[1]));
assert.ok(!off(d, slots(day)[1]));
console.log("Provjere pravila su prošle.");
