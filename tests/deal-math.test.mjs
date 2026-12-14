// Unit tests for the pure deal arithmetic and the deals data invariants.
// Run with: npm test   (node --test, no dependencies)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { discountOf, money, savingOf } from '../app/deal-math.js';
import { CHECKED_AT, deals } from '../app/deals.js';

test('discountOf rounds the percentage cut to a whole number', () => {
  assert.equal(discountOf({ price: 149, was: 249 }), 40);
  assert.equal(discountOf({ price: 50, was: 100 }), 50);
  assert.equal(discountOf({ price: 100, was: 100 }), 0);
  assert.equal(discountOf({ price: 1, was: 3 }), 67);
});

test('savingOf returns the cash saving to the cent', () => {
  assert.equal(savingOf({ price: 149, was: 249 }), 100);
  assert.equal(savingOf({ price: 19.99, was: 29.99 }), 10);
  assert.equal(savingOf({ price: 100, was: 100 }), 0);
});

test('money formats whole dollars plainly and cents with two decimals', () => {
  assert.equal(money(149), '$149');
  assert.equal(money(1299), '$1,299');
  assert.equal(money(19.99), '$19.99');
  assert.equal(money(0), '$0');
});

test('every deal is a genuine, sourced cut with a unique id', () => {
  assert.ok(deals.length > 0);
  const ids = new Set();
  for (const deal of deals) {
    assert.ok(!ids.has(deal.id), `duplicate id ${deal.id}`);
    ids.add(deal.id);
    assert.ok(deal.price > 0 && deal.price < deal.was, deal.id);
    assert.ok(discountOf(deal) > 0, deal.id);
    assert.ok(deal.url.startsWith('https://'), deal.id);
    assert.equal(deal.checked, CHECKED_AT, deal.id);
    assert.ok(deal.source.length > 0, deal.id);
    assert.ok(['new-low', 'strong'].includes(deal.verdict), deal.id);
    for (const alt of deal.alsoAt) {
      // alsoAt confirms the deal elsewhere: never at a higher price.
      assert.ok(alt.price <= deal.price, `${deal.id} alsoAt price`);
    }
  }
});

test('headline totals in the README stay true for the current data', () => {
  // README: 24 deals, 8 categories, 7 at all-time lows.
  assert.equal(deals.length, 24);
  assert.equal(new Set(deals.map((d) => d.category)).size, 8);
  assert.equal(deals.filter((d) => d.verdict === 'new-low').length, 7);
});
