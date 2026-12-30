export function simulate(alerts, policy) {
  const calls = [];
  const groupStarts = new Map(); // the notebook

  for (const alert of alerts) {
    const key = policy.groupBy.map((field) => alert[field]).join("|");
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
