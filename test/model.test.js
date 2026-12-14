import test from "node:test";
import assert from "node:assert/strict";
import {
  ageInDays,
  correctedDays,
  filterSettings,
  localDate,
  readProfile,
  saveProfile,
} from "../dist/model.js";
test("calendar ages survive DST and leap days", () => {
  assert.equal(ageInDays("2024-02-28", "2024-03-01"), 2);
  assert.equal(ageInDays("2026-03-07", "2026-03-09"), 2);
  assert.equal(ageInDays("2026-10-31", "2026-11-02"), 2);
  assert.equal(ageInDays("2026-01-01", "2026-01-01"), 0);
});
test("invalid and future birth dates are rejected", () => {
  for (const date of ["2026-02-30", "not-a-date", "2026-13-01"])
    assert.throws(() => ageInDays(date, "2026-03-01"));
  assert.throws(() => ageInDays("2026-03-02", "2026-03-01"));
});
test("35w4d birth subtracts exactly 31 days; pre-due ages stay signed", () => {
  assert.equal(correctedDays(84, 35, 4), 53);
  assert.equal(correctedDays(0, 35, 4), -31);
  assert.equal(correctedDays(31, 35, 4), 0);
});
test("term and post-term births do not add days", () => {
  assert.equal(correctedDays(14, 40, 0), 14);
  assert.equal(correctedDays(14, 41, 2), 14);
});
test("gestational inputs enforce bounds and whole days", () => {
  for (const args of [
    [0, 21, 0],
    [0, 43, 0],
    [0, 35, 7],
    [0, 35, -1],
    [0, 35.5, 0],
    [-1, 40, 0],
    [0, NaN, 0],
  ])
    assert.throws(() => correctedDays(...args));
});
test("illustration endpoints are bounded without claiming adult vision", () => {
  assert.deepEqual(filterSettings(-10), filterSettings(0));
  assert.deepEqual(filterSettings(100), filterSettings(52));
  assert.ok(filterSettings(52).blur > 0);
  assert.ok(filterSettings(52).saturation < 1);
  assert.throws(() => filterSettings(NaN));
});
test("curves are continuous and monotonically improve across the range", () => {
  let prev = filterSettings(0);
  for (let age = 0.1; age <= 52; age += 0.1) {
    const next = filterSettings(age);
    assert.ok(next.blur <= prev.blur);
    assert.ok(next.saturation >= prev.saturation);
    assert.ok(next.contrast >= prev.contrast);
    assert.ok(Math.abs(next.blur - prev.blur) < 0.05);
    prev = next;
  }
});
test("blur scales proportionally with viewport width", () =>
  assert.equal(filterSettings(8, 300).blur * 2, filterSettings(8, 600).blur));
test("storage failures and corrupted profiles are nonfatal", () => {
  assert.equal(readProfile({ getItem: () => "{broken" }), null);
  assert.equal(
    readProfile({
      getItem: () =>
        JSON.stringify({
          birthDate: "2099-01-01",
          weeks: 40,
          days: 0,
          corrected: false,
        }),
    }),
    null,
  );
  assert.equal(
    saveProfile(
      {
        setItem() {
          throw Error("blocked");
        },
      },
      {},
    ),
    false,
  );
});
test("valid local profile round trip", () => {
  const p = { birthDate: "2025-01-01", weeks: 35, days: 4, corrected: true };
  let value;
  const storage = { setItem: (k, v) => (value = v), getItem: () => value };
  assert.equal(saveProfile(storage, p), true);
  assert.deepEqual(readProfile(storage), p);
});
test("today uses local calendar fields", () =>
  assert.equal(localDate(new Date(2026, 0, 2, 0, 1)), "2026-01-02"));
test('profile storage uses strict types and strips unexpected data', () => {
  const p = { birthDate: '2025-01-01', weeks: 35, days: 4, corrected: true };
  let raw;
  const storage = { setItem: (k,v) => raw=v, getItem: () => raw };
  assert.equal(saveProfile(storage, {...p, photo: 'private', name: 'private'}), true);
  assert.deepEqual(JSON.parse(raw), p);
  for (const bad of [{...p,days:null},{...p,weeks:'35'},{...p,corrected:'true'}]) {
    raw=JSON.stringify(bad);assert.equal(readProfile(storage),null);
    assert.equal(saveProfile(storage,bad),false);
  }
  raw=' '.repeat(513);assert.equal(readProfile(storage),null);
});
