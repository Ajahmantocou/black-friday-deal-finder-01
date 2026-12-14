// Pure deal arithmetic, kept free of DOM access so it can be unit-tested
// in Node (see tests/). finder.js renders with these; nothing here reads
// the document or the deals list.

export function discountOf(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savingOf(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}
