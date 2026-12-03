/*
 * Smart Campus Room Availability Checker — rule engine (code-based track)
 * Pure functions only: no DOM, no I/O. Works in the browser and in Node.
 *
 * Contract
 *   input : { start: Date, durationMinutes: number, blocked: boolean, bookings: Booking[], now: Date }
 *   output: { available: boolean, reason: ReasonCode, message: string }
 */
(function (root) {
  "use strict";

  const MAX_DURATION = 120;

  const REASONS = Object.freeze({
    OK: "OK",
    INVALID_START: "INVALID_START",
    PAST_START: "PAST_START",
    INVALID_DURATION: "INVALID_DURATION",
    ROOM_BLOCKED: "ROOM_BLOCKED",
    OVERLAP: "OVERLAP",
  });

  // Fictional room + fixed bookings (no real personal data).
  const ROOM = "B-204 (fictional)";
  const BOOKINGS = Object.freeze([
    Object.freeze({ id: 1, title: "Lecture SE-101", start: "2026-12-01T09:00", end: "2026-12-01T10:30" }),
    Object.freeze({ id: 2, title: "Study group A", start: "2026-12-01T13:00", end: "2026-12-01T14:00" }),
    Object.freeze({ id: 3, title: "Lab session DB-2", start: "2026-12-02T10:00", end: "2026-12-02T12:00" }),
  ]);

  const pad = (n) => String(n).padStart(2, "0");
  const fmt = (d) =>
    `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const fmtTime = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

  // ---------- 1. Validation (AC1, AC2, AC6) ----------
  function validate({ start, durationMinutes, now }) {
    if (!(start instanceof Date) || isNaN(start.getTime())) {
      return { reason: REASONS.INVALID_START, message: "Please enter a valid start date and time." };
    }
    if (start.getTime() <= now.getTime()) {
      return { reason: REASONS.PAST_START, message: "Start time must be in the future." };
    }
    const d = Number(durationMinutes);
    if (Number.isInteger(d) && d > MAX_DURATION) {
      return {
        reason: REASONS.INVALID_DURATION,
        message: `Duration is too long: ${d} minutes requested, the maximum is ${MAX_DURATION} minutes.`,
      };
    }
    if (!Number.isInteger(d) || d <= 0 || d > MAX_DURATION) {
      return {
        reason: REASONS.INVALID_DURATION,
        message: `Duration must be a whole number of minutes from 1 to ${MAX_DURATION}.`,
      };
    }
    return null;
  }

  // ---------- 2. Availability calculation (AC3, AC4) ----------
  function findOverlap(start, end, bookings) {
    // Half-open intervals [start, end): touching edges do NOT overlap (T7).
    return bookings.find((b) => start < new Date(b.end) && end > new Date(b.start)) || null;
  }

  function checkAvailability(input) {
    const { start, durationMinutes, blocked, bookings, now } = input;
    const invalid = validate({ start, durationMinutes, now });
    if (invalid) return { available: false, ...invalid };

    if (blocked) {
      return { available: false, reason: REASONS.ROOM_BLOCKED, message: "Unavailable: the room is blocked (maintenance)." };
    }

    const end = new Date(start.getTime() + Number(durationMinutes) * 60000);
    const hit = findOverlap(start, end, bookings);
    if (hit) {
      return {
        available: false,
        reason: REASONS.OVERLAP,
        message: `Unavailable: overlaps "${hit.title}" (${fmtTime(new Date(hit.start))}–${fmtTime(new Date(hit.end))}).`,
      };
    }
    // AC5: read-only — bookings are never modified.
    return {
      available: true,
      reason: REASONS.OK,
      message: `Available: ${ROOM} is free from ${fmt(start)} to ${fmtTime(end)}.`,
    };
  }

  const api = { MAX_DURATION, REASONS, ROOM, BOOKINGS, checkAvailability, validate, findOverlap, fmt };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.RoomRules = api;
})(typeof window !== "undefined" ? window : globalThis);
