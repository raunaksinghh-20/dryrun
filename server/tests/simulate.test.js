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