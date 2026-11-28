import { describe, expect, it } from "vitest";
import { signInSchema } from "@/lib/auth/email";
import { consentFormSchema } from "@/lib/consent/content";
import { fieldErrors, textField } from "@/lib/forms";

describe("consentFormSchema", () => {
  it("accepts a ticked box", () => {
    expect(consentFormSchema.safeParse({ guardian: "on" }).success).toBe(true);
  });

  it("rejects an unticked box with a kind message", () => {
    const result = consentFormSchema.safeParse({});
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(fieldErrors(result.error).guardian).toBe("Please tick the box to continue.");
    }
  });
});

describe("signInSchema", () => {
  it("accepts an email and normalises it", () => {
    expect(signInSchema.parse({ email: "  Parent@Example.COM " }).email).toBe("parent@example.com");
  });

  it.each(["", "not-an-email", `${"a".repeat(250)}@example.com`])("rejects %s", (email) => {
    expect(signInSchema.safeParse({ email }).success).toBe(false);
  });
});

describe("textField", () => {
  it("returns text and ignores files or missing fields", () => {
    const form = new FormData();
    form.set("name", "Riya");
    form.set("upload", new Blob(["x"]));
    expect(textField(form, "name")).toBe("Riya");
    expect(textField(form, "upload")).toBeUndefined();
    expect(textField(form, "missing")).toBeUndefined();
  });
});
