# Smart Campus Room Availability Checker

A small HTML + JavaScript page that checks whether room B-204 is free. The room and all bookings are fictional.

## Setup

No installation or build is needed. Download the project and open `index.html` in a browser.

## Tests

In a terminal (requires Node.js):

```
node tests.js
```

Or open `index.html` and press **Run acceptance tests**.

## Files

| File | Purpose |
|---|---|
| `rules.js` | Validation and availability rules |
| `tests.js` | Acceptance tests |
| `index.html` | User interface |

## Acceptance criteria

- **AC1:** start time is in the future.
- **AC2:** duration is greater than 0 and at most 120 minutes.
- **AC3:** overlapping bookings are unavailable.
- **AC4:** a blocked room is unavailable.
- **AC5:** the result is clear and bookings remain unchanged.
- **AC6:** invalid inputs show understandable feedback.

## Workflow

Issue → branch → commit → pull request → review by a teammate → merge. Nobody pushes directly to `main` or approves their own pull request.
