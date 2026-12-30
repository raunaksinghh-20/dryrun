export function simulate(alerts, policy) {
  const calls = [];
  const groupStarts = new Map(); // the notebook

  for (const alert of alerts) {
    if (!Number.isFinite(alert.time)) {
      throw new Error(`Alert ${alert.id} has an invalid time`);
    }
  }

  const sorted = [...alerts].sort((a, b) => a.time - b.time);
  for (const alert of sorted) {
    const key = JSON.stringify(policy.groupBy.map((field) => alert[field]));
    const startedAt = groupStarts.get(key);

    const isNew = startedAt === undefined;
    const isExpired = alert.time - startedAt >= policy.windowSec; // has the window passed since startedAt?

    if (isNew || isExpired) {
      calls.push({ time: alert.time, alertId: alert.id });
      groupStarts.set(key, alert.time); // write the new start time in the notebook
    }
  }

  return { calls };
}
