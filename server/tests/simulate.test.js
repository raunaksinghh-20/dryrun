import { expect, test } from "vitest";
import { simulate } from "../src/engine/simulate.js";

test("one alert makes one call", () => {
  const alerts = [{ id: "1", time: 0, team: "Platform" }];
  const policy = { groupBy: ["team"], windowSec: 600 };

  const result = simulate(alerts, policy);

  expect(result.calls.length).toBe(1);
});

const badNight = [
  { id: "1", time: 0, team: "Platform" },
  { id: "2", time: 60, team: "Platform" },
  { id: "3", time: 120, team: "Platform" },
  { id: "4", time: 180, team: "Payments" },
  { id: "5", time: 240, team: "Platform" },
];

test("rules A: every alert makes a call", () => {
  const result = simulate(badNight, { groupBy: ["team"], windowSec: 0 });
  expect(result.calls.length).toBe(5);
});

test("rules B: everything goes into one call", () => {
  const result = simulate(badNight, { groupBy: [], windowSec: 600 });
  expect(result.calls.length).toBe(1);
});

test("rules C: one call per team", () => {
  const result = simulate(badNight, { groupBy: ["team"], windowSec: 600 });
  expect(result.calls.length).toBe(2);
});

test("an alert exactly at the end of the window makes a new call", () => {
  const alerts = [
    { id: "1", time: 0, team: "Platform" },
    { id: "2", time: 600, team: "Platform" },
  ];

  const result = simulate(alerts, { groupBy: ["team"], windowSec: 600 });

  expect(result.calls.length).toBe(2);
});

test("no alerts makes no calls", () => {
  const result = simulate([], { groupBy: ["team"], windowSec: 600 });
  expect(result.calls.length).toBe(0);
});

test("alerts in the wrong order are sorted by time first", () => {
  const alerts = [
    { id: "2", time: 240, team: "Platform" },
    { id: "1", time: 0, team: "Platform" },
  ];

  const result = simulate(alerts, { groupBy: ["team"], windowSec: 600 });

  expect(result.calls.length).toBe(1);
  expect(result.calls[0].time).toBe(0);
});

test("the window restarts after each new call", () => {
  const alerts = [0, 400, 700, 1200].map((time, i) => ({
    id: String(i + 1),
    time,
    team: "Platform",
  }));
  const result = simulate(alerts, { groupBy: ["team"], windowSec: 600 });
  expect(result.calls.map((call) => call.time)).toEqual([0, 700]);
});

test("can group by more than one field", () => {
  const alerts = [
    { id: "1", time: 0, team: "Platform", service: "api" },
    { id: "2", time: 10, team: "Platform", service: "db" },
    { id: "3", time: 20, team: "Platform", service: "api" },
  ];
  const result = simulate(alerts, {
    groupBy: ["team", "service"],
    windowSec: 600,
  });
  expect(result.calls.map((call) => call.time)).toEqual([0, 10]);
});

test("different groups never share a key", () => {
  const alerts = [
    { id: "1", time: 0, team: "a|b", service: "c" },
    { id: "2", time: 10, team: "a", service: "b|c" },
  ];
  const result = simulate(alerts, {
    groupBy: ["team", "service"],
    windowSec: 600,
  });
  expect(result.calls.length).toBe(2);
});

test("rejects alerts without a valid time", () => {
  const policy = { groupBy: ["team"], windowSec: 600 };

  expect(() => simulate([{ id: "1", team: "Platform" }], policy)).toThrow(
    "invalid time",
  );
  expect(() =>
    simulate([{ id: "1", time: NaN, team: "Platform" }], policy),
  ).toThrow("invalid time");
});

test("alerts with no team are grouped by service instead", () => {
  const alerts = [
    { id: "1", time: 0, service: "login" },
    { id: "2", time: 10, service: "login" },
    { id: "3", time: 20, service: "payments" },
  ];

  const result = simulate(alerts, { groupBy: ["team"], windowSec: 600 });

  expect(result.calls.map((call) => call.group)).toEqual([
    ["unknown", "login"],
    ["unknown", "payments"],
  ]);
});

test("alerts with no team or service each make their own call", () => {
  const alerts = [
    { id: "1", time: 0 },
    { id: "2", time: 10, team: "" },
    { id: "3", time: 20, team: "Platform" },
    { id: "4", time: 30, team: "Platform" },
  ];

  const result = simulate(alerts, { groupBy: ["team"], windowSec: 600 });

  expect(result.calls.map((call) => call.group)).toEqual([
    ["unknown", "unknown"],
    ["unknown", "unknown"],
    ["Platform"],
  ]);
  expect(result.warnings.length).toBe(1);
  expect(result.warnings[0]).toContain("2 alert(s)");
});

test("gives no warnings when the data is complete", () => {
  const result = simulate(badNight, { groupBy: ["team"], windowSec: 600 });
  expect(result.warnings).toEqual([]);
});