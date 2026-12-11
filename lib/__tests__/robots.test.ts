import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("public/robots.txt", () => {
  it("exists and declares a user-agent rule", () => {
    const body = readFileSync(path.resolve(__dirname, "../../public/robots.txt"), "utf8");
    expect(body).toMatch(/^User-agent: \*/m);
  });
});
