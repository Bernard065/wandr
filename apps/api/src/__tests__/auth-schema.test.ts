import { describe, it, expect } from "vitest";
import { registerSchema, loginSchema, refreshSchema } from "../modules/auth/schema";

describe("auth schemas", () => {
  it("accepts valid register input", () => {
    const input = { email: "a@b.com", password: "longenough", name: "Name" };
    expect(() => registerSchema.parse(input)).not.toThrow();
  });

  it("rejects short passwords for register", () => {
    const input = { email: "a@b.com", password: "short", name: "Name" };
    expect(() => registerSchema.parse(input)).toThrow();
  });

  it("accepts valid login input", () => {
    const input = { email: "a@b.com", password: "pwd" };
    expect(() => loginSchema.parse(input)).not.toThrow();
  });

  it("requires refresh token for refresh schema", () => {
    expect(() => refreshSchema.parse({ refreshToken: "r" })).not.toThrow();
    expect(() => refreshSchema.parse({} as any)).toThrow();
  });
});
