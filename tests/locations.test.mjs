import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const html = read('lokasi.html');
const snapshot = JSON.parse(read('content-snapshot.json'));
const cities = ['kediri', 'cilacap', 'majenang', 'pekalongan', 'pemalang'];
const links = cities.map(city => '/photobox-' + city);

test('five detail links, map buttons and matching structured data before JS', () => {
  const cards = html.split('id="locationsGrid"')[1].split('</section>')[0];
  assert.deepEqual(Array.from(cards.matchAll(/href="(\/photobox-[a-z]+)"/g), m => m[1]), links);
  assert.equal(cards.match(/class="btn-maps"/g).length, 5);
  for (const url of links) assert.ok(read(url.slice(1) + '.html').includes('href="https://ohsnap.id' + url + '"'));
  const collection = Array.from(html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs),
    m => JSON.parse(m[1])).find(x => x['@type'] === 'CollectionPage');
  assert.deepEqual(collection.mainEntity.itemListElement.map(x => new URL(x.url).pathname), links);
});

test('branch selection is stable when the CMS changes order', () => {
  const start = html.indexOf('const venues =');
  const code = html.slice(start, html.indexOf('function applyCMS()', start));
  const ctx = { currentLang: 'id' };
  runInNewContext(code, ctx);
  const rows = snapshot.locations.map(l => ({ ...l })).reverse();
  for (const row of rows) {
    const branch = ctx.branchDetails(row);
    if (row.name.includes('Plaza Pekalongan')) assert.equal(branch.city, 'Pekalongan');
    if (row.name.includes('Plaza Cilacap')) assert.equal(branch.city, 'Cilacap');
  }
  assert.equal(ctx.branchDetails({ name: 'Cabang Baru' }).city, '');
  const pekalongan = { name: 'Plaza Pekalongan', floor: 'Lantai 2' };
  const cilacap = { name: 'Plaza Cilacap', floor: 'Lantai 3' };
  assert.equal(ctx.branchDetails(pekalongan).floor, 'Lantai 1');
  assert.equal(ctx.branchDetails(cilacap).floor, 'Lantai paling atas');
  ctx.currentLang = 'en';
  assert.equal(ctx.branchDetails(pekalongan).floor, 'Floor 1');
  assert.equal(ctx.branchDetails(cilacap).floor, 'Top floor');
});

test('legacy form values remain intact and old directions are absent from public text and schema', () => {
  const form = read('resend.html');
  assert.match(form, /value="Plaza Pekalongan Lt\.2">Plaza Pekalongan lantai 1</);
  assert.match(form, /value="Plaza Cilacap Lt\.3">Plaza Cilacap lantai paling atas</);
  for (const name of readdirSync(new URL('../', import.meta.url)).filter(name => name.endsWith('.html'))) {
    const page = read(name).replace(/<option [^>]+>/g, '').replace(/<script(?! type="application\/ld\+json")[^>]*>.*?<\/script>/gs, '');
    assert.doesNotMatch(page, /Plaza (?:Cilacap Lt\.3|Pekalongan Lt\.2)|Ahmad Yani|Depan Erafone/i, name);
    for (const match of page.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) JSON.parse(match[1]);
  }
});
