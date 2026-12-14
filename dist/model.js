/** Illustrative display model, version 1. Not a clinical model. */
export const MODEL_VERSION = "1.0.0";
export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
function finite(value, label) {
  const number = Number(value);
  if (!Number.isFinite(number)) throw new RangeError(`${label} must be finite`);
  return number;
}
/** Calendar arithmetic avoids DST shifts and UTC/local birth-date drift. */
export function dateDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value))
    throw new RangeError("Use a valid date");
  const [year, month, day] = value.split("-").map(Number);
  const timestamp = Date.UTC(year, month - 1, day);
  if (new Date(timestamp).toISOString().slice(0, 10) !== value)
    throw new RangeError("Use a valid date");
  return timestamp / 86400000;
}
export function localDate(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
export function ageInDays(birthDate, today = localDate()) {
  const age = dateDay(today) - dateDay(birthDate);
  if (age < 0) throw new RangeError("Birth date cannot be in the future");
  return age;
}
export function correctedDays(
  actualDays,
  gestationalWeeks = 40,
  gestationalDays = 0,
) {
  const actual = finite(actualDays, "Age");
  const weeks = finite(gestationalWeeks, "Gestational weeks");
  const days = finite(gestationalDays, "Gestational days");
  if (
    actual < 0 ||
    !Number.isInteger(weeks) ||
    weeks < 22 ||
    weeks > 42 ||
    !Number.isInteger(days) ||
    days < 0 ||
    days > 6
  )
    throw new RangeError("Check age and gestational age");
  return actual - Math.max(0, 280 - (weeks * 7 + days));
}
export function filterSettings(ageWeeks, viewportWidth = 600) {
  const age = clamp(finite(ageWeeks, "Age"), 0, 52);
  const width = Math.max(1, finite(viewportWidth, "Width"));
  return {
    blur: ((5.8 * Math.exp(-age / 13) + 0.45) * width) / 600,
    saturation: 0.22 + 0.73 * Math.min(1, age / 24),
    contrast: 0.65 + 0.31 * Math.min(1, age / 30),
  };
}
export function normalizeProfile(p) {
  if (!p || typeof p.birthDate !== "string" || typeof p.corrected !== "boolean" ||
      typeof p.weeks !== "number" || typeof p.days !== "number") throw new Error("Invalid profile");
  ageInDays(p.birthDate);
  correctedDays(0, p.weeks, p.days);
  return { birthDate: p.birthDate, weeks: p.weeks, days: p.days, corrected: p.corrected };
}
export function readProfile(storage) {
  try {
    const raw = storage.getItem("little-world.profile.v1");
    if (typeof raw !== "string" || raw.length > 512) return null;
    return normalizeProfile(JSON.parse(raw));
  } catch { return null; }
}
export function saveProfile(storage, profile) {
  try {
    storage.setItem("little-world.profile.v1", JSON.stringify(normalizeProfile(profile)));
    return true;
  } catch { return false; }
}
