import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  escapeHtml,
  formatHtml,
  formatText,
  replyToAddress,
  subjectFor,
} from "../lib/inquiry/format.ts";
import { parseInquiry } from "../lib/inquiry/schema.ts";
import { createSeenSet, createThrottle } from "../lib/inquiry/throttle.ts";

const meta = {
  idempotencyKey: "a1b2c3d4-e5f6",
  startedAt: 1,
  turnstileToken: "",
  website: "",
};

describe("parseInquiry", () => {
  it("accepts a minimal hiring inquiry and trims input", () => {
    const result = parseInquiry({
      ...meta,
      intent: "hiring",
      opportunity: "fulltime",
      name: "  Ada   Lovelace ",
      email: "ada@example.com",
    });
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.inquiry.intent, "hiring");
    assert.equal(
      result.inquiry.intent === "hiring" && result.inquiry.name,
      "Ada Lovelace",
    );
  });

  it("rejects emails with markup characters", () => {
    for (const bad of [
      'a"onmouseover=x@ex.com',
      "<b>@ex.com",
      "a b@ex.com",
      "nodomain@",
      "x@y",
    ]) {
      const result = parseInquiry({
        ...meta,
        intent: "hiring",
        opportunity: "fulltime",
        name: "A",
        email: bad,
      });
      assert.equal(result.ok, false, bad);
      if (!result.ok) assert.equal(result.field, "email");
    }
  });

  it("rejects unknown option keys, including prototype keys", () => {
    for (const opportunity of ["ceo", "__proto__", "toString", 1]) {
      const result = parseInquiry({
        ...meta,
        intent: "hiring",
        opportunity,
        name: "A",
        email: "a@b.co",
      });
      assert.equal(result.ok, false);
      if (!result.ok) assert.equal(result.field, "opportunity");
    }
  });

  it("requires the field that matches the chosen reply channel", () => {
    const base = {
      ...meta,
      intent: "project",
      build: "saas",
      stage: "idea",
      timeline: "month",
      name: "B",
    };
    assert.equal(
      parseInquiry({ ...base, replyVia: "whatsapp", email: "b@c.co" }).ok,
      false,
    );
    const ok = parseInquiry({
      ...base,
      replyVia: "whatsapp",
      phone: "+92 300 123-4567",
    });
    assert.equal(ok.ok, true);
    if (
      ok.ok &&
      ok.inquiry.intent === "project" &&
      ok.inquiry.reply.via === "whatsapp"
    ) {
      assert.equal(ok.inquiry.reply.phone, "+923001234567");
    }
    assert.equal(
      parseInquiry({ ...base, replyVia: "whatsapp", phone: "03001234567" }).ok,
      false,
    );
    assert.equal(
      parseInquiry({
        ...base,
        replyVia: "linkedin",
        linkedin: "https://evil.example/in/x",
      }).ok,
      false,
    );
    assert.equal(
      parseInquiry({
        ...base,
        replyVia: "linkedin",
        linkedin: "linkedin.com/in/someone",
      }).ok,
      true,
    );
  });

  it("enforces length limits and strips control characters", () => {
    const long = parseInquiry({
      ...meta,
      intent: "other",
      name: "C",
      email: "c@d.co",
      message: "x".repeat(2001),
    });
    assert.equal(long.ok, false);
    const ctrl = parseInquiry({
      ...meta,
      intent: "other",
      name: "C\u0000\u001b",
      email: "c@d.co",
      message: "hi\u0007",
    });
    assert.equal(ctrl.ok, true);
    if (ctrl.ok && ctrl.inquiry.intent === "other") {
      assert.equal(ctrl.inquiry.name, "C");
      assert.equal(ctrl.inquiry.message, "hi");
    }
  });

  it("rejects non-http links and malformed meta", () => {
    const js = parseInquiry({
      ...meta,
      intent: "hiring",
      opportunity: "contract",
      name: "A",
      email: "a@b.co",
      roleLink: "javascript:alert(1)",
    });
    assert.equal(js.ok, false);
    assert.equal(
      parseInquiry({
        ...meta,
        idempotencyKey: "bad key!",
        intent: "other",
        name: "A",
        email: "a@b.co",
        message: "m",
      }).ok,
      false,
    );
    assert.equal(parseInquiry(null).ok, false);
    assert.equal(parseInquiry([]).ok, false);
  });
});

describe("format", () => {
  it("escapes every interpolated value in HTML", () => {
    const parsed = parseInquiry({
      ...meta,
      intent: "collab",
      name: "<img src=x onerror=alert(1)>",
      email: "e@f.co",
      message: '"quoted" & <b>',
    });
    assert.equal(parsed.ok, true);
    if (!parsed.ok) return;
    const html = formatHtml(parsed.inquiry, "https://example.com");
    assert.ok(!html.includes("<img"));
    assert.ok(html.includes("&lt;img src=x onerror=alert(1)&gt;"));
    assert.ok(html.includes("&quot;quoted&quot; &amp; &lt;b&gt;"));
    assert.equal(escapeHtml(`'"<>&`), "&#39;&quot;&lt;&gt;&amp;");
  });

  it("builds a readable plain-text message and a single-line subject", () => {
    const parsed = parseInquiry({
      ...meta,
      intent: "project",
      build: "ai",
      stage: "existing",
      timeline: "month",
      name: "Jane",
      replyVia: "whatsapp",
      phone: "+923001234567",
      notes: "Line one\nLine two",
    });
    assert.equal(parsed.ok, true);
    if (!parsed.ok) return;
    const text = formatText(parsed.inquiry, "https://huzfolio.indexthree.com");
    assert.match(text, /Type: I have a project/);
    assert.match(text, /Building: AI feature or automation/);
    assert.match(text, /Reply via WhatsApp: \+923001234567/);
    assert.match(text, /Notes:\nLine one\nLine two/);
    assert.equal(replyToAddress(parsed.inquiry), undefined);
    assert.ok(!subjectFor(parsed.inquiry).includes("\n"));
  });
});

describe("throttle", () => {
  it("allows up to the limit inside the window, then blocks", () => {
    const allow = createThrottle(2, 1000);
    assert.equal(allow("ip", 0), true);
    assert.equal(allow("ip", 10), true);
    assert.equal(allow("ip", 20), false);
    assert.equal(allow("ip", 1500), true);
    assert.equal(allow("other", 20), true);
  });

  it("remembers keys until they expire", () => {
    const seen = createSeenSet(100);
    seen.add("k", 0);
    assert.equal(seen.has("k", 50), true);
    assert.equal(seen.has("k", 200), false);
  });
});
