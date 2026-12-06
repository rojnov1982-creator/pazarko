// Фильтр «БИО» в «Оферти»: био- и органичные товары из брошюр.
// Признак — отдельное слово «био» / «bio» / «organic» / «органичен…» в названии или марке,
// либо марка, которая целиком биологическая (Хармоника). «Пробиотик» и «BIOMED» — не био.

const L = "a-zа-яёѝ0-9";
const WORD = new RegExp(`(^|[^${L}])(био|bio|organic|органич(ен|на|но|ни))(?=[^${L}]|$)`, "i");
/** марки, у которых весь ассортимент биологичен */
const BIO_BRANDS = ["хармоника", "harmonica"];

export function isBio(name: string, brand?: string): boolean {
  const text = `${name} ${brand ?? ""}`.toLowerCase();
  return WORD.test(text) || BIO_BRANDS.some((b) => text.includes(b));
}
