import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readEnv } from "../lib/inquiry/env.ts";

describe("readEnv", () => {
  it("removes quotes a dashboard keeps around a pasted value", () => {
    const env = { FROM_EMAIL: '"Huzfolio <onboarding@resend.dev>"' };
    assert.equal(
      readEnv("FROM_EMAIL", env),
      "Huzfolio <onboarding@resend.dev>",
    );
    assert.equal(readEnv("X", { X: "  'abc'  " }), "abc");
  });

  it("keeps quotes that are part of the value", () => {
    assert.equal(
      readEnv("X", { X: '"Huzfolio" <a@b.co>' }),
      '"Huzfolio" <a@b.co>',
    );
    assert.equal(readEnv("X", { X: '"abc' }), '"abc');
  });

  it("treats missing, empty and blank values as unset", () => {
    assert.equal(readEnv("X", {}), undefined);
    assert.equal(readEnv("X", { X: "" }), undefined);
    assert.equal(readEnv("X", { X: '  ""  ' }), undefined);
  });
});
