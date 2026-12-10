// Shared tourism search and favorites. No framework or embedded resources.
export const fold = value => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("fr");
export function filterRecords(records, options = {}) {
  const {query="", category="", radius=30, favoritesOnly=false, favorites=new Set(), from="", to=""} = options;
  if (!Number.isFinite(radius) || radius < 0 || (from && to && from > to)) return [];
  const terms = fold(query).trim().split(/\s+/).filter(Boolean);
  return records.filter(r => {
    if (!terms.every(t => fold(r.label).includes(t))) return false;
    if (category && !r.categories.includes(category)) return false;
    if (!r.location || r.location.distanceKm > radius) return false;
    if (favoritesOnly && !favorites.has(r.id)) return false;
    if (from || to) {
      if (!r.categories.includes("evenements")) return false;
      if (!(r.periods || []).some(p => (!from || p.end >= from) && (!to || p.start <= to))) return false;
    }
    return true;
  });
}
export function favoritesStore(storage, zone) {
  const key = "tourisme:favorites:v1:" + zone;
  function read() {
    try {
      const value = JSON.parse(storage.getItem(key) || "[]");
      return new Set(Array.isArray(value) ? value.filter(v => typeof v === "string") : []);
    } catch { return new Set(); }
  }
  function toggle(id) {
    if (typeof id !== "string" || !id) throw new TypeError("Invalid identifier");
    const values = read();
    if (values.has(id)) values.delete(id); else values.add(id);
    storage.setItem(key, JSON.stringify([...values]));
    return values;
  }
  return {read,toggle};
}
