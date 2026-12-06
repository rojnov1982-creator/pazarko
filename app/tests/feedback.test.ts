// Отзывы первых тестеров: значки товаров по виду (не консервная банка на чипсах) и фильтр «БИО».
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { createRequire } from "node:module";
import { isBio } from "../src/lib/bio";
import { offerEmoji, TYPE_EMOJI } from "../src/lib/emoji";

const DIR = join(__dirname, "..", "..", "data-pipeline", "brochures");
// csv-parse стоит у конвейера данных, не у приложения
const { parse } = createRequire(join(DIR, "..", "package.json"))("csv-parse/sync") as typeof import("csv-parse/sync");

test("у каждого вида товара в загруженных брошюрах есть свой значок", () => {
  const missing = new Set<string>();
  for (const f of readdirSync(DIR).filter((x) => x.endsWith(".csv"))) {
    const rows = parse(readFileSync(join(DIR, f), "utf8"), { bom: true, columns: true, skip_empty_lines: true, relax_column_count: true }) as { type?: string }[];
    for (const r of rows) {
      const ty = (r.type ?? "").trim().toLowerCase();
      if (ty && !TYPE_EMOJI[ty]) missing.add(`${ty} (${f})`);
    }
  }
  assert.deepEqual([...missing], [], "добавьте значок в src/lib/emoji.ts");
});

test("снаксове — не консервная банка; раздел — запасной значок; неизвестное — ярлык", () => {
  assert.equal(offerEmoji("чипс", 8), "🍟");
  assert.equal(offerEmoji("ядки и семки", 8), "🥜");
  assert.equal(offerEmoji("замразена пица", 8), "🍕");
  assert.equal(offerEmoji("детски храни", 8), "🍼");
  assert.equal(offerEmoji(" Солени снаксове ", 8), "🥨");
  assert.equal(offerEmoji("нов вид", 15), "🐾");
  assert.equal(offerEmoji("нов вид", 17), "🔌");
  assert.equal(offerEmoji(undefined, undefined), "🏷️");
});

test("БИО: отдельное слово «био/bio/organic» или марка Хармоника; «пробиотик» и BIOMED — нет", () => {
  assert.ok(isBio("BILLA BIO Кокосово масло 250 г"));
  assert.ok(isBio("NATURLI' Био веган блок за мазане 200 g"));
  assert.ok(isBio("Слънчогледово био олио BIOND рафинирано 500 мл"));
  assert.ok(isBio("BELVEDERE ORGANIC Водка 0.7 л"));
  assert.ok(isBio("Прясно мляко 3,6% 1 л", "ХАРМОНИКА"));
  assert.ok(isBio("Harmonica Био айрян 500 мл"));
  assert.ok(isBio("Органичен мед 400 г"));
  assert.ok(!isBio("ЕЛЕНА ПЛЮС Кисело мляко с пробиотик 3,6% 2 x 400 г"));
  assert.ok(!isBio("Комплект четка за зъби BIOMED Medium Black"));
  assert.ok(!isBio("AMADORI Пуешко филе без ГМО без антибиотици"));
  assert.ok(!isBio("Биологичен прах за пране"));
});
