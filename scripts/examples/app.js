/* Bright Homes: the price while you choose, the bookings, and what this week brings in.
   Change your prices here. */
const PRICE = { visit: 25, room: 14, bath: 18 };
const HOURS = { visit: 0.5, room: 0.6, bath: 0.7 };
const EXTRAS = [
  { name: "Windows", price: 24, hours: 1 },
  { name: "Oven", price: 18, hours: 0.7 },
  { name: "Fridge", price: 12, hours: 0.4 },
  { name: "Ironing", price: 20, hours: 1 }
];

let jobs = kit.load("jobs", []);
const chosen = new Set();
const el = (id) => document.getElementById(id);

/* ---------- the price ---------- */
function quote() {
  const rooms = +el("rooms").value, baths = +el("baths").value, off = +el("often").value;
  const extras = EXTRAS.filter((x) => chosen.has(x.name));
  const sum = (list, key) => list.reduce((n, x) => n + x[key], 0);
  const full = PRICE.visit + rooms * PRICE.room + baths * PRICE.bath + sum(extras, "price");
  const hours = HOURS.visit + rooms * HOURS.room + baths * HOURS.bath + sum(extras, "hours");
  return {
    price: Math.round(full * (100 - off)) / 100,
    hours: Math.round(hours * 2) / 2,
    what: rooms + (rooms > 1 ? " rooms, " : " room, ") + baths + (baths > 1 ? " bathrooms" : " bathroom") + extras.map((x) => ", " + x.name.toLowerCase()).join("")
  };
}
function showPrice() {
  const q = quote();
  el("total").textContent = kit.money(q.price);
  el("time").textContent = "About " + kit.number(q.hours, 1) + " hours";
  el("extras").innerHTML = EXTRAS.map((x) => `<button type="button" class="chip${chosen.has(x.name) ? " on" : ""}" data-extra="${x.name}" aria-pressed="${chosen.has(x.name)}">${x.name} +${kit.money(x.price)}</button>`).join("");
}
el("quote").addEventListener("change", showPrice);
el("extras").addEventListener("click", (e) => {
  const b = e.target.closest("[data-extra]");
  if (!b) return;
  const name = b.dataset.extra;
  if (chosen.has(name)) chosen.delete(name);
  else chosen.add(name);
  showPrice();
});

/* ---------- a booking ---------- */
el("quote").addEventListener("submit", (e) => {
  e.preventDefault();
  el("book-title").textContent = kit.money(quote().price) + " for " + quote().what;
  el("day").min = kit.today();
  kit.open("book");
});
el("book-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = quote();
  jobs.push({ id: kit.id(), name: el("name").value.trim(), address: el("address").value.trim(), day: el("day").value, hour: el("hour").value, price: q.price, hours: q.hours, what: q.what, done: false });
  keep();
  e.target.reset();
  chosen.clear();
  showPrice();
  kit.close("book");
  kit.toast("Booking saved");
  kit.show("jobs");
});

/* ---------- the bookings ---------- */
function keep() {
  kit.save("jobs", jobs);
  render();
}
function render() {
  const sorted = jobs.slice().sort((a, b) => (a.day + a.hour < b.day + b.hour ? -1 : 1));
  el("save-list").hidden = !jobs.length;
  el("list").innerHTML = sorted.length
    ? sorted.map((j) => `<li class="row${j.done ? " done" : ""}" data-id="${j.id}"><input type="checkbox" aria-label="Done"${j.done ? " checked" : ""}><div class="grow"><b>${kit.esc(j.name)}</b><small>${kit.date(j.day)}, ${j.hour}, ${kit.esc(j.address)}</small><small>${kit.esc(j.what)}</small></div><span class="end">${kit.money(j.price)}</span><button class="x" aria-label="Delete ${kit.esc(j.name)}"></button></li>`).join("")
    : '<li class="empty">No bookings yet. Choose rooms under Price and tap "Book this".</li>';
  week();
}
el("list").addEventListener("click", (e) => {
  const row = e.target.closest("[data-id]");
  if (!row) return;
  const job = jobs.find((j) => j.id === row.dataset.id);
  if (e.target.closest(".x")) {
    jobs = jobs.filter((j) => j !== job);
    keep();
    kit.toast("Booking deleted", () => { jobs.push(job); keep(); });
  } else if (e.target.matches("input")) {
    job.done = e.target.checked;
    keep();
  }
});
el("save-list").addEventListener("click", () => {
  kit.csv("bookings.csv", [["Day", "Time", "Name", "Address", "What", "Price"]].concat(jobs.map((j) => [j.day, j.hour, j.name, j.address, j.what, j.price])));
});

/* ---------- this week, Monday to Sunday ---------- */
function week() {
  const now = new Date(kit.today() + "T12:00"), monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const list = jobs.filter((j) => j.day === iso);
    return { label: d.toLocaleDateString(undefined, { weekday: "long" }), value: list.reduce((n, j) => n + j.price, 0), list };
  });
  const all = days.flatMap((d) => d.list), done = all.filter((j) => j.done).length;
  el("w-jobs").textContent = all.length;
  el("w-hours").textContent = kit.number(all.reduce((n, j) => n + j.hours, 0), 1);
  el("w-money").textContent = kit.money(all.reduce((n, j) => n + j.price, 0));
  el("w-done").textContent = all.length ? done + " of " + all.length + " done" : "Nothing booked this week yet";
  kit.bars("days", all.length ? days : [], kit.money, "Your days fill up here as soon as you have a booking.");
}

showPrice();
render();
