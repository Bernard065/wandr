import { describe, it, expect, vi, beforeEach } from "vitest";
import "../tests/test-utils";
import { prismaMocks, makeAppWithMap, clearPrismaMocks } from "../tests/test-utils";

describe("map routes", () => {
  beforeEach(() => {
    clearPrismaMocks();
    vi.clearAllMocks();
  });

  it("GET /api/v1/map/pins returns empty when no couple", async () => {
    prismaMocks.coupleFindFirst.mockResolvedValue(null);
    const app = await makeAppWithMap();
    const res = await app.inject({ method: "GET", url: "/api/v1/map/pins" });
    if (res.statusCode !== 200) throw new Error(res.payload);
    expect(JSON.parse(res.payload)).toEqual({ data: [] });
    await app.close();
  });

  it("GET /api/v1/map/pins returns locations when couple present", async () => {
    prismaMocks.coupleFindFirst.mockResolvedValue({ id: "c1" });
    const sample = [
      { id: "l1", name: "A", country: "X", latitude: 1, longitude: 2, placeType: "CITY", tripId: "t1" },
    ];
    prismaMocks.locationFindMany.mockResolvedValue(sample);
    const app = await makeAppWithMap();
    const res = await app.inject({ method: "GET", url: "/api/v1/map/pins" });
    if (res.statusCode !== 200) throw new Error(res.payload);
    expect(JSON.parse(res.payload)).toEqual({ data: sample });
    await app.close();
  });

  it("GET /api/v1/map/countries returns distinct countries", async () => {
    prismaMocks.coupleFindFirst.mockResolvedValue({ id: "c1" });
    prismaMocks.locationFindMany.mockResolvedValue([{ country: "X" }, { country: "Y" }]);
    const app = await makeAppWithMap();
    const res = await app.inject({ method: "GET", url: "/api/v1/map/countries" });
    if (res.statusCode !== 200) throw new Error(res.payload);
    expect(JSON.parse(res.payload)).toEqual({ data: ["X", "Y"] });
    await app.close();
  });

  it("GET /api/v1/map/routes returns 400 when no tripId", async () => {
    const app = await makeAppWithMap();
    const res = await app.inject({ method: "GET", url: "/api/v1/map/routes" });
    if (res.statusCode !== 400) throw new Error(res.payload);
    const body = JSON.parse(res.payload);
    expect(body.type).toContain("missing-trip-id");
    await app.close();
  });

  it("GET /api/v1/map/routes returns locations for tripId", async () => {
    const sample = [{ id: "a", name: "A", latitude: 1, longitude: 2, arrival: "2020-01-01" }];
    prismaMocks.locationFindMany.mockResolvedValue(sample);
    const app = await makeAppWithMap();
    const res = await app.inject({ method: "GET", url: "/api/v1/map/routes?tripId=t1" });
    if (res.statusCode !== 200) throw new Error(res.payload);
    expect(JSON.parse(res.payload)).toEqual({ data: sample });
    await app.close();
  });
});
