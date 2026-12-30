# How the engine handles bad alert data

## Decision
- Invalid time: stop with an error, because the alert can't be placed on the timeline.
- Missing team: group by service instead, and show a warning.
- Missing team and service: call every time, because we have nothing to go on.

## Options I rejected
- Stop with an error for a missing team: one bad alert would block the whole replay, even when all the other alerts are fine.
- Put them all in one "unknown" group: unrelated problems would hide each other. Raj could get a call about login and never hear that payments are down.
- Call for every alert with no team: if the monitoring tool stops sending team names, Raj could get hundreds of calls. That is the problem DryRun is meant to prevent.

## Why time and team are handled differently
An alert with no team can still be shown on the timeline. An alert with no valid
time can't, and it could silently hide later calls. A wrong answer is worse than
no answer.

## Known limit
Two different problems in the same service can still share one call.