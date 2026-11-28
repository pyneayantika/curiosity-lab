import { describe, expect, it } from "vitest";
import { ALL_SPARKS } from "@/lib/content/sparks";
import { daysBetween, pickTodaySpark, puneDate } from "@/lib/content/today";

describe("puneDate", () => {
  it("uses Pune time, not UTC", () => {
    // 20:00 UTC is 01:30 the next day in Pune.
    expect(puneDate(new Date("2026-12-01T20:00:00Z"))).toBe("2026-12-02");
    expect(puneDate(new Date("2026-12-01T18:00:00Z"))).toBe("2026-12-01");
  });
});

describe("daysBetween", () => {
  it("counts whole days, across months", () => {
    expect(daysBetween("2026-11-30", "2026-12-02")).toBe(2);
    expect(daysBetween("2026-12-02", "2026-12-02")).toBe(0);
  });
});

describe("pickTodaySpark", () => {
  const created = new Date("2026-12-01T04:00:00Z"); // 09:30 in Pune

  it("starts every child at Spark 1 on their first day", () => {
    const today = pickTodaySpark(ALL_SPARKS, created, new Date("2026-12-01T15:00:00Z"));
    expect(today?.spark.day).toBe(1);
    expect(today?.dayNumber).toBe(1);
    expect(today?.repeating).toBe(false);
  });

  it("moves to a new Spark at midnight Pune time", () => {
    // 18:29 UTC = 23:59 Pune; 18:31 UTC = 00:01 the next day in Pune.
    expect(pickTodaySpark(ALL_SPARKS, created, new Date("2026-12-01T18:29:00Z"))?.spark.day).toBe(1);
    expect(pickTodaySpark(ALL_SPARKS, created, new Date("2026-12-01T18:31:00Z"))?.spark.day).toBe(2);
  });

  it("starts again after the last Spark and says so", () => {
    const day15 = pickTodaySpark(ALL_SPARKS, created, new Date("2026-12-15T06:00:00Z"));
    expect(day15?.spark.day).toBe(1);
    expect(day15?.repeating).toBe(true);
  });

  it("returns nothing when there are no Sparks to show", () => {
    expect(pickTodaySpark([], created, new Date())).toBeNull();
  });
});
