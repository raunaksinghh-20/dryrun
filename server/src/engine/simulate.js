export function simulate(alerts, policy) {
  const calls = [];

  for (const alert of alerts) {
    calls.push({ time: alert.time, alertId: alert.id });
  }

  return { calls };
}
