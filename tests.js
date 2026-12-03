/*
 * Eight shared acceptance tests (T1–T8). Same inputs are used for the Power Apps track.
 * Fixed "now" = 26.11.2026 09:00 so results are reproducible.
 * Run in Node:  node tests.js        In browser: "Run acceptance tests" button.
 */
(function (root) {
  "use strict";
  const R = typeof module !== "undefined" && module.exports ? require("./rules.js") : root.RoomRules;

  const NOW = new Date("2026-11-26T09:00");
  const at = (s) => new Date(s);

  const CASES = [
    { id: "T1", name: "Valid free interval", input: { start: at("2026-12-01T11:00"), durationMinutes: 60, blocked: false }, expect: { available: true, reason: "OK" } },
    { id: "T2", name: "Overlap with existing booking", input: { start: at("2026-12-01T10:00"), durationMinutes: 60, blocked: false }, expect: { available: false, reason: "OVERLAP" } },
    { id: "T3", name: "Blocked room", input: { start: at("2026-12-01T11:00"), durationMinutes: 60, blocked: true }, expect: { available: false, reason: "ROOM_BLOCKED" } },
    { id: "T4", name: "Duration = 0", input: { start: at("2026-12-01T11:00"), durationMinutes: 0, blocked: false }, expect: { available: false, reason: "INVALID_DURATION" } },
    { id: "T5", name: "Duration = 121", input: { start: at("2026-12-01T11:00"), durationMinutes: 121, blocked: false }, expect: { available: false, reason: "INVALID_DURATION" } },
    { id: "T6", name: "Past start time", input: { start: at("2026-11-25T10:00"), durationMinutes: 60, blocked: false }, expect: { available: false, reason: "PAST_START" } },
    { id: "T7", name: "Adjacent, non-overlapping", input: { start: at("2026-12-01T10:30"), durationMinutes: 30, blocked: false }, expect: { available: true, reason: "OK" } },
  ];

  function runAll() {
    const bookings = R.BOOKINGS;
    const snapshot = JSON.stringify(bookings);
    const results = CASES.map((c) => {
      const out = R.checkAvailability({ ...c.input, bookings, now: NOW });
      const pass = out.available === c.expect.available && out.reason === c.expect.reason;
      return {
        id: c.id, name: c.name,
        expected: `${c.expect.available ? "Available" : "Unavailable"} / ${c.expect.reason}`,
        observed: `${out.available ? "Available" : "Unavailable"} / ${out.reason}`,
        message: out.message, pass,
      };
    });
    const unchanged = JSON.stringify(bookings) === snapshot;
    results.push({
      id: "T8", name: "Booking data unchanged after checks",
      expected: `${JSON.parse(snapshot).length} bookings, identical`,
      observed: `${bookings.length} bookings, ${unchanged ? "identical" : "CHANGED"}`,
      message: unchanged ? "Bookings were only read, never written." : "Bookings were modified!",
      pass: unchanged,
    });
    return results;
  }

  const api = { NOW, CASES, runAll };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
    if (require.main === module) {
      const res = runAll();
      for (const r of res) console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.id}  ${r.name.padEnd(36)} expected: ${r.expected.padEnd(30)} observed: ${r.observed}`);
      const passed = res.filter((r) => r.pass).length;
      console.log(`\n${passed} / ${res.length} acceptance tests passed`);
      process.exitCode = passed === res.length ? 0 : 1;
    }
  } else root.RoomTests = api;
})(typeof window !== "undefined" ? window : globalThis);
