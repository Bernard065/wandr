import { describe, it, expect } from "vitest";
import { envMock } from "../tests/test-utils";
import "../tests/test-utils";
import { buildKey, publicUrl } from "../lib/storage";

describe("storage helpers", () => {
  it("builds user keys correctly", () => {
    const key = buildKey({ scope: "users", scopeId: "u1", category: "avatar", filename: "me.png" });
    expect(key).toBe("users/u1/me.png");
  });

  it("builds trip keys correctly", () => {
    const key = buildKey({ scope: "trips", scopeId: "t1", category: "photos", filename: "pic.jpg" });
    expect(key).toBe("trips/t1/photos/pic.jpg");
  });

  it("returns public URL when R2_PUBLIC_URL is set", () => {
    envMock.R2_PUBLIC_URL = "https://cdn.example.com";
    const url = publicUrl("users/u1/me.png");
    expect(url).toBe("https://cdn.example.com/users/u1/me.png");
  });
});
