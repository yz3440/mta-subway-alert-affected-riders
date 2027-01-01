import { expect, test } from "vitest";

import { DEFAULT_SEARCH, parseSearch } from "./search-params.ts";

test("keeps valid params", () => {
  const search = {
    date: "2024-01-10",
    m_lng: -73.95,
    m_lat: 40.75,
    m_zm: 12.5,
    m_pt: 30,
    m_bn: 10,
  };
  expect(parseSearch(search)).toEqual(search);
});

test("falls back to defaults for missing or malformed params", () => {
  expect(parseSearch({})).toEqual(DEFAULT_SEARCH);
  expect(parseSearch({ date: 20240110, m_lat: "north" })).toEqual(
    DEFAULT_SEARCH,
  );
});

test.each(["2022-01-31", "2024-08-31", "2024-02-30", "2024-1-5"])(
  "rejects the date %s",
  (date) => {
    expect(parseSearch({ date }).date).toBe(DEFAULT_SEARCH.date);
  },
);

test("keeps the map within New York", () => {
  expect(parseSearch({ m_lat: 51.5 }).m_lat).toBeLessThan(41);
});
