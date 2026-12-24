const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const V = CONFIG.vehicles, npr = n => new Intl.NumberFormat("en-US", { style: "currency", currency: "NPR", currencyDisplay: "code", maximumFractionDigits: 0 }).format(n);
const prices = c => V.filter(v => v.cat === c && v.price).map(v => v.price);
const rate = c => Math.min(...prices(c));
const priceText = c => { const p = prices(c), lo = Math.min(...p), hi = Math.max(...p); return lo === hi ? npr(lo) : npr(lo) + " – " + npr(hi); };
$$("[data-p]").forEach(e => e.textContent = priceText(e.dataset.p));
document.documentElement.classList.add("js");
/* hero rental lines */
const say = $("#say"), lines = CONFIG.heroLines.map(t => t.replace("{s}", npr(rate("scooter"))).replace("{b}", npr(rate("motorcycle")))); let li = 0;
(function r() { say.style.opacity = 0; setTimeout(() => { say.textContent = lines[li++ % lines.length]; say.style.opacity = 1; }, 350); setTimeout(r, 3600); })();
/* nav */
addEventListener("scroll", () => $("#nav").classList.toggle("s", scrollY > 30), { passive: true });
$("#bg").onclick = () => $("#lk").classList.toggle("on"); $$("#lk a").forEach(a => a.onclick = () => $("#lk").classList.remove("on"));
/* fleet */
const bikeSVG = '<svg viewBox="0 0 120 80" fill="none" stroke="#2ecf86" stroke-width="3" stroke-linecap="round"><circle cx="25" cy="58" r="13"/><circle cx="98" cy="58" r="13"/><path d="M25 58l22-26h28l23 26M47 32l-6-12h-9M75 32l8-14h10M45 46h38"/></svg>';
function render(f = "all") {
  $$("#flt button").forEach(b => b.classList.toggle("on", b.dataset.f === f));
  $("#gr").innerHTML = V.filter(v => f === "all" || v.cat === f).map(v => `<article class="card"><div class="ph${v.img ? " has" : ""}">${bikeSVG}${v.img ? `<img src="${v.img}" alt="${v.name}" loading="lazy" onerror="this.parentNode.classList.remove('has');this.remove()">` : ""}</div>
  <div class="cb"><h3>${v.name}</h3><div class="meta"><span>${v.cat === "scooter" ? "Scooter" : "Motorcycle"}</span><span class="badge">${v.price ? npr(v.price) + " / day" : "Price not set"}</span></div>
  <div class="meta" style="margin-top:0"><span>${v.available === null ? "Availability confirmed on request" : v.available ? "Available" : "Unavailable"}</span></div>
  <p>${v.desc}</p><div class="row"><button class="btn" data-detail="${v.id}">View details</button><button class="btn p" data-book="${v.id}">Book now</button></div></div></article>`).join("");
}
$("#flt").onclick = e => e.target.dataset.f && render(e.target.dataset.f);
$$("#lk a[data-f]").forEach(a => a.addEventListener("click", () => render(a.dataset.f)));
render();
const opts = V.map(v => `<option value="${v.id}">${v.name}</option>`).join(""); $("#qv").innerHTML = opts; $("#bv").innerHTML = opts;
/* booking */
const fmtU = d => `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}T${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
function setDefaults(pi, ri) {   /* defaults use Kathmandu time */
  const a = $(pi), b = $(ri);
  if (!a.value) { const p = nepalNow(); a.value = fmtU(new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour + 1, 0))); }
  if (!b.value) { const d = new Date(a.value + ":00Z"); d.setUTCDate(d.getUTCDate() + 1); b.value = fmtU(d); }
  a.min = todayStr() + "T00:00";
}
setDefaults("#qp", "#qr");
const md = $("#md");
function openBook(id, pre) {
  if (id) $("#bv").value = id;
  if (pre) { $("#bp").value = pre.bp || ""; $("#br").value = pre.br || ""; $("#bm").value = pre.bm || "pickup"; $("#bl").value = pre.bl || ""; }
  setDefaults("#bp", "#br"); calSync();
  md.classList.add("on"); $("#m1").style.display = ""; $("#m2").style.display = "none"; $("#mt").textContent = "Book your ride"; calc();
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-book]"); if (b) openBook(b.dataset.book || undefined);
  const d = e.target.closest("[data-detail]"); if (d) { const v = V.find(x => x.id === d.dataset.detail); alert(`${v.name}\n${npr(v.price)} per day\n\n${v.desc}\n\nBring your original driving licence and a valid ID or passport. Deposit details are confirmed on WhatsApp.`); }
});
$("#mx").onclick = () => md.classList.remove("on"); md.onclick = e => e.target === md && md.classList.remove("on");
addEventListener("keydown", e => e.key === "Escape" && md.classList.remove("on"));
$("#qb").onsubmit = e => { e.preventDefault(); openBook($("#qv").value, { bp: $("#qp").value, br: $("#qr").value, bm: $("#qm").value, bl: $("#ql").value }); };
function calc() {
  const v = V.find(x => x.id === $("#bv").value), p = new Date($("#bp").value), r = new Date($("#br").value), del = $("#bm").value === "delivery";
  $("#bld").style.display = del ? "" : "none"; if (del) initDeliveryMap();
  if (!$("#bp").value || !$("#br").value || r <= p) { $("#bdn").innerHTML = '<div>Choose valid pickup and return times to see the price.</div>'; return null; }
  const hrs = (r - p) / 36e5, days = Math.max(1, Math.ceil(hrs / 24)); let rows = [["Duration", `${days} day${days > 1 ? "s" : ""} (${hrs.toFixed(1)} h)`]], total = 0, ok = true;
  const base = v.price * days; rows.push([`Rental (${npr(v.price)} × ${days})`, npr(base)]); total += base;
  const d = CONFIG.discounts.filter(x => days >= x.minDays).sort((a, b) => b.percent - a.percent)[0];
  if (d) { const amt = base * d.percent / 100; rows.push([`Discount ${d.percent}%`, "− " + npr(amt)]); total -= amt; }
  if (del) { if (CONFIG.deliveryFee !== null) { rows.push(["Delivery", npr(CONFIG.deliveryFee)]); total += CONFIG.deliveryFee; } else { rows.push(["Delivery", "Fee confirmed on WhatsApp"]); ok = false; } }
  rows.push(["Deposit", CONFIG.deposit !== null ? npr(CONFIG.deposit) + " (refundable)" : "Confirmed on WhatsApp"]);
  rows.push([ok ? "Estimated total" : "Rental subtotal", npr(total)]);
  $("#bdn").innerHTML = rows.map((r, i) => `<div class="${i === rows.length - 1 ? "t" : ""}"><span>${r[0]}</span><span>${r[1]}</span></div>`).join("");
  return { v, days, total, ok, del };
}
["bv", "bp", "br", "bm"].forEach(i => ["input", "change"].forEach(ev => $("#" + i).addEventListener(ev, calc)));
const ref = () => { const c = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; return "RWG-" + [...crypto.getRandomValues(new Uint8Array(6))].map(n => c[n % c.length]).join(""); };
$("#sb").onclick = () => {
  const c = calc(), n = $("#bn").value.trim(), t = $("#bt").value.trim(), m = $("#be").value.trim(), er = $("#er");
  if (!$("#bp").value) return er.textContent = "Tap your pickup date on the calendar.";
  if (!$("#br").value) return er.textContent = "Tap your return date on the calendar.";
  if (!c) return er.textContent = "The return time must be after the pickup time.";
  if (n.length < 2) return er.textContent = "Enter your full name.";
  if (!/^[+\d][\d\s-]{6,}$/.test(t)) return er.textContent = "Enter a valid mobile number.";
  if (!/^\S+@\S+\.\S+$/.test(m)) return er.textContent = "Enter a valid email address.";
  if (c.del && !$("#bl").value.trim()) return er.textContent = "Enter a delivery location.";
  if (c.del && !deliveryMoved) return er.textContent = "Move the pin on the map to your delivery spot.";
  er.textContent = "";
  submitBooking({ reference: ref(), status: "PENDING", vehicle: c.v.name, name: n, phone: t, email: m, pickup: $("#bp").value, return: $("#br").value, handover: c.del ? "delivery" : "pickup", location: $("#bl").value.trim(), lat: deliveryPos.lat, lng: deliveryPos.lng, notes: $("#bq").value.trim(), estimate: c.total, estimateFull: c.ok });
};
function submitBooking(b) {
  const msg = ["*Ride with Guide booking request*", `Reference: ${b.reference} (PENDING)`, `Name: ${b.name}`, `Phone: ${b.phone}`, `Email: ${b.email}`, `Vehicle: ${b.vehicle}`,
    `Pickup: ${b.pickup.replace("T", " ")}`, `Return: ${b.return.replace("T", " ")}`,
    b.handover === "delivery" ? `Delivery to: ${b.location}\nMap: https://www.google.com/maps?q=${b.lat},${b.lng}` : `Self-pickup at ${CONFIG.shopName}`,
    `${b.estimateFull ? "Estimated total" : "Rental subtotal"}: ${npr(b.estimate)}`, b.notes && `Notes: ${b.notes}`, "Payment: on pickup or arranged on WhatsApp"].filter(Boolean).join("\n");
  const wa = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
  const mail = CONFIG.email ? `mailto:${CONFIG.email}?subject=${encodeURIComponent("Booking request " + b.reference)}&body=${encodeURIComponent(msg.replace(/\*/g, ""))}` : "";
  $("#m1").style.display = "none"; $("#m2").style.display = ""; $("#mt").textContent = "Almost done";
  $("#m2").innerHTML = `<div class="bd"><div><span>Reference</span><b style="color:var(--or)">${b.reference}</b></div><div><span>Status</span><span>PENDING</span></div></div>
  <p style="margin-bottom:12px">Your request is ready. WhatsApp should have opened with the details filled in. <b>Press Send in WhatsApp</b> so we receive it. Nothing is confirmed until we approve it.</p>
  <div class="row"><a class="btn p" target="_blank" rel="noopener" href="${wa}">Open WhatsApp</a>${mail ? `<a class="btn" href="${mail}">Send by email</a>` : ""}</div>
  <p class="note" style="margin-top:12px">Payment: on pickup, or arranged with us on WhatsApp. No online payment is active.</p>`;
  window.open(wa, "_blank", "noopener");
}
/* contact + WhatsApp */
$("#ci").innerHTML = [`<a href="tel:${CONFIG.phone.replace(/\s/g, "")}">${CONFIG.phone}</a>`, `<a href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>`, CONFIG.email, "New Baneshwor, Kathmandu"].filter(Boolean).join("<br>");
$("#wa").href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent("Hello Ride with Guide, I would like to rent a vehicle.")}`;
initShopMap();
addEventListener("load", () => setTimeout(() => $("#ld").classList.add("off"), 400)); setTimeout(() => $("#ld").classList.add("off"), 3500);

/* rates diagram, social links, scroll reveal */
const mx = Math.max(...V.map(v => v.price));
$("#rates").innerHTML = V.slice().sort((a, b) => a.price - b.price).map(v => `<div class="rt"><span>${v.name}</span><div><i style="width:${v.price / mx * 100}%"></i></div><b>${npr(v.price)}</b></div>`).join("");
const ico = { ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  tt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6z"/></svg>' };
const soc = [CONFIG.instagram && `<a href="${CONFIG.instagram}" target="_blank" rel="noopener" aria-label="Ride with Guide on Instagram">${ico.ig}Instagram</a>`, CONFIG.tiktok && `<a href="${CONFIG.tiktok}" target="_blank" rel="noopener" aria-label="Ride with Guide on TikTok">${ico.tt}TikTok</a>`].filter(Boolean).join("");
$("#soc").innerHTML = soc; $("#soc2").innerHTML = soc;
if (window.IntersectionObserver) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .15 }); $$(".rv").forEach(e => io.observe(e)); }
else $$(".rv").forEach(e => e.classList.add("in"));

/* top-bar social icons */
$("#nsoc").innerHTML = [CONFIG.instagram && `<a href="${CONFIG.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${ico.ig}</a>`, CONFIG.tiktok && `<a href="${CONFIG.tiktok}" target="_blank" rel="noopener" aria-label="TikTok">${ico.tt}</a>`].filter(Boolean).join("");
/* 3D layered logo */
$$(".logo").forEach(el => {
  const h = el.closest("nav") ? (innerWidth < 600 ? 50 : 64) : el.closest("footer") ? 110 : 140, src = "images/logo.png"; let ly = "";
  for (let i = 6; i >= 1; i--) ly += `<img class="ly" src="${src}" alt="" aria-hidden="true" style="transform:translateZ(${-i * 2}px)">`;
  el.innerHTML = `<span class="l3" style="--h:${h}px"><span class="pv"><span class="sw"><span class="box">${ly}<img src="${src}" alt="Ride with Guide logo"></span></span></span></span>`;
});
addEventListener("pointermove", e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; $$(".box").forEach(b => b.style.transform = `rotateY(${x * 30}deg) rotateX(${-y * 20}deg)`); }, { passive: true });
/* stats band: live values + count-up */
$("#nv").textContent = V.length; $("#np").textContent = npr(Math.min(...V.map(v => v.price)));
const still = !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);
function countUp(el) {
  const n = +el.dataset.n, s = el.dataset.s || "", t0 = performance.now();
  (function f(t) { const p = Math.min((t - t0) / 1400, 1), v = Math.round(n * (1 - Math.pow(1 - p, 3))); el.textContent = v.toLocaleString("en-US") + (p < 1 ? "" : s); if (p < 1) requestAnimationFrame(f); })(t0);
}
if (window.IntersectionObserver && !still) { const so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { countUp(e.target); so.unobserve(e.target); } }), { threshold: .6 }); $$("[data-n]").forEach(e => so.observe(e)); }
