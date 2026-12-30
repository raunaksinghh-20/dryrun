import { expect, test } from "vitest";
import { simulate } from "../src/engine/simulate.js";

test("one alert makes one call", () => {
  const alerts = [{ id: "1", time: 0, team: "Platform" }];
  const policy = { groupBy: ["team"], windowSec: 600 };

  const result = simulate(alerts, policy);

  expect(result.calls.length).toBe(1);
});
