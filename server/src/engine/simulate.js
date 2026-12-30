export function simulate(alerts, policy) {
  const calls = [];
  const warnings = [];
  const groupStarts = new Map(); // the notebook: when each group started
  let missingCount = 0;

  for (const alert of alerts) {
    if (!Number.isFinite(alert.time)) {
      throw new Error(`Alert ${alert.id} has an invalid time`);
    }
  }

  const sorted = [...alerts].sort((a, b) => a.time - b.time);
  for (const alert of sorted) {
    // is a field we group by (such as team) missing?
    const isMissing = policy.groupBy.some((field) => !alert[field]);
    if (isMissing) missingCount++;

    // if it is, use the service instead
    const group = isMissing
      ? ["unknown", alert.service || "unknown"]
      : policy.groupBy.map((field) => alert[field]);
    const key = JSON.stringify(group);
    const startedAt = groupStarts.get(key);

    const cannotGroup = isMissing && !alert.service; // nothing to go on
    const isNew = startedAt === undefined;
    const isExpired = alert.time - startedAt >= policy.windowSec;

    if (cannotGroup || isNew || isExpired) {
      calls.push({ time: alert.time, alertId: alert.id, group });
      groupStarts.set(key, alert.time); // write the start time in the notebook
    }
  }

  if (missingCount > 0) {
    warnings.push(
      `${missingCount} alert(s) are missing ${policy.groupBy.join(" or ")}. Check your monitoring setup.`,
    );
  }

  return { calls, warnings };
}
