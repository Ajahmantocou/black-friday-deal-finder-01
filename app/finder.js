// Beacon's finder: search, filter, sort and deal detail pages.
// The deals live in deals.js; this file only reads them and renders.

import { deals, CHECKED_LABEL } from "./deals.js";

const grid = document.getElementById("grid");
const emptyBox = document.getElementById("empty");
const resultLine = document.getElementById("result-line");
const listView = document.getElementById("view-list");
const detailView = document.getElementById("view-detail");
const searchInput = document.getElementById("search");
const categoryRow = document.getElementById("categories");
const storeSelect = document.getElementById("store-filter");
const discountSelect = document.getElementById("discount-filter");
const sortSelect = document.getElementById("sort");

const state = { q: "", category: "", store: "", minDiscount: 0, sort: "discount" };

export function discountOf(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savingOf(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

function verdictLabel(deal) {
  return deal.verdict === "new-low" ? "New low" : "Strong deal";
}

function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function cardHtml(deal) {
  const off = discountOf(deal);
  return `<article class="card">
    <div class="card-top"><span class="cat">${escapeHtml(deal.category)}</span><span class="store">${escapeHtml(deal.store)}</span></div>
    <h2><a href="#/deal/${deal.id}">${escapeHtml(deal.title)}</a></h2>
    <div class="price-row">
      <span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="off">-${off}%</span>
    </div>
    <span class="verdict ${deal.verdict}">${verdictLabel(deal)}</span>
    <p class="checked">Price checked ${CHECKED_LABEL} &middot; save ${money(savingOf(deal))}</p>
    <div class="card-actions">
      <a class="btn-store" href="${deal.url}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} &nearr;</a>
      <a class="btn-detail" href="#/deal/${deal.id}">Why it&rsquo;s a deal</a>
    </div>
  </article>`;
}

function filteredDeals() {
  const q = state.q.trim().toLowerCase();
  let list = deals.filter((deal) => {
    if (state.category && deal.category !== state.category) return false;
    if (state.store && deal.store !== state.store) return false;
    if (discountOf(deal) < state.minDiscount) return false;
    if (q && !(deal.title + " " + deal.store + " " + deal.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => discountOf(b) - discountOf(a) || savingOf(b) - savingOf(a),
    saving: (a, b) => savingOf(b) - savingOf(a),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
  };
  return list.sort(by[state.sort] || by.discount);
}

function renderList() {
  const list = filteredDeals();
  grid.innerHTML = list.map(cardHtml).join("");
  emptyBox.hidden = list.length !== 0;
  const bits = [];
  if (state.category) bits.push(`in ${state.category}`);
  if (state.store) bits.push(`at ${state.store}`);
  if (state.minDiscount) bits.push(`${state.minDiscount}% off or more`);
  if (state.q.trim()) bits.push(`matching &ldquo;${escapeHtml(state.q.trim())}&rdquo;`);
  resultLine.innerHTML =
    list.length === deals.length && bits.length === 0
      ? `<strong>${deals.length} deals</strong> — every price checked ${CHECKED_LABEL}.`
      : `<strong>${list.length} of ${deals.length} deals</strong>${bits.length ? " " + bits.join(" &middot; ") : ""}.`;
}

function renderDetail(id) {
  const deal = deals.find((d) => d.id === id);
  if (!deal) {
    detailView.hidden = true;
    listView.hidden = false;
    return;
  }
  const off = discountOf(deal);
  const alsoRows = deal.alsoAt
    .map((row) => `<tr><td>${escapeHtml(row.store)}</td><td>${money(row.price)}</td></tr>`)
    .join("");
  detailView.innerHTML = `<article class="detail">
    <a class="back" href="#/">&larr; All deals</a>
    <h2>${escapeHtml(deal.title)}</h2>
    <p class="meta">${escapeHtml(deal.category)} &middot; sold by ${escapeHtml(deal.store)}</p>
    <div class="price-row">
      <span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="off">-${off}% &middot; save ${money(savingOf(deal))}</span>
    </div>
    <span class="verdict ${deal.verdict}">${verdictLabel(deal)}</span>
    <h3>Why it&rsquo;s a deal</h3>
    <p>${escapeHtml(deal.evidence)}</p>
    <h3>Where the price was read</h3>
    <p class="source">${escapeHtml(deal.source)}. Price checked ${CHECKED_LABEL}.</p>
    ${alsoRows ? `<h3>Same product, other stores</h3><table class="also-table"><tbody>${alsoRows}</tbody></table>` : ""}
    <a class="btn-store" href="${deal.url}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} &nearr;</a>
  </article>`;
  detailView.hidden = false;
  listView.hidden = true;
  window.scrollTo(0, 0);
}

function route() {
  const match = location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) {
    renderDetail(match[1]);
  } else {
    detailView.hidden = true;
    listView.hidden = false;
    renderList();
  }
}

function buildControls() {
  const categories = [...new Set(deals.map((d) => d.category))].sort();
  const allChip = document.createElement("button");
  allChip.type = "button";
  allChip.className = "chip";
  allChip.textContent = "All categories";
  allChip.setAttribute("aria-pressed", "true");
  allChip.addEventListener("click", () => {
    state.category = "";
    syncChips();
    renderList();
  });
  categoryRow.appendChild(allChip);
  for (const cat of categories) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = cat;
    chip.dataset.category = cat;
    chip.setAttribute("aria-pressed", "false");
    chip.addEventListener("click", () => {
      state.category = state.category === cat ? "" : cat;
      syncChips();
      renderList();
    });
    categoryRow.appendChild(chip);
  }
  const stores = [...new Set(deals.map((d) => d.store))].sort();
  for (const store of stores) {
    const option = document.createElement("option");
    option.value = store;
    option.textContent = store;
    storeSelect.appendChild(option);
  }
}

function syncChips() {
  for (const chip of categoryRow.querySelectorAll(".chip")) {
    const active = (chip.dataset.category || "") === state.category;
    chip.setAttribute("aria-pressed", String(active));
  }
}

function resetAll() {
  state.q = "";
  state.category = "";
  state.store = "";
  state.minDiscount = 0;
  state.sort = "discount";
  searchInput.value = "";
  storeSelect.value = "";
  discountSelect.value = "0";
  sortSelect.value = "discount";
  syncChips();
  renderList();
}

function renderStats() {
  const avg = Math.round(deals.reduce((sum, d) => sum + discountOf(d), 0) / deals.length);
  const total = deals.reduce((sum, d) => sum + savingOf(d), 0);
  const lows = deals.filter((d) => d.verdict === "new-low").length;
  document.getElementById("stat-deals").textContent = String(deals.length);
  document.getElementById("stat-avg").textContent = avg + "%";
  document.getElementById("stat-save").textContent = money(Math.round(total));
  document.getElementById("stat-lows").textContent = String(lows);
}

searchInput.addEventListener("input", () => {
  state.q = searchInput.value;
  renderList();
});
storeSelect.addEventListener("change", () => {
  state.store = storeSelect.value;
  renderList();
});
discountSelect.addEventListener("change", () => {
  state.minDiscount = Number(discountSelect.value);
  renderList();
});
sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  renderList();
});
document.getElementById("reset").addEventListener("click", resetAll);
document.getElementById("empty-reset").addEventListener("click", resetAll);
window.addEventListener("hashchange", route);

buildControls();
renderStats();
route();
