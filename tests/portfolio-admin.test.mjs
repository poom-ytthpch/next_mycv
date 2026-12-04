import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultProjects } from "../src/lib/portfolio-data.ts";
import { validateProjects, uploadExtension, ValidationError } from "../src/lib/portfolio-validation.ts";
import { adminConfigured, validAdmin } from "../src/lib/admin-auth.ts";

test("initial project data is valid and work entries have the intended contract labels", () => {
  const projects = validateProjects(defaultProjects);
  assert.equal(projects.length, 9);
  assert.ok(projects.some(p => p.name.startsWith("Daiki AI Pass")));
  assert.equal(projects.filter(p => p.employment === "Contract").length, 5);
  assert.equal(projects.find(p => p.name.includes("Match Chemical")).employment, undefined);
});

test("reject duplicate names, invalid links, invalid asset references and SVG", () => {
  const project = defaultProjects[0];
  assert.throws(() => validateProjects([project, project]), ValidationError);
  assert.throws(() => validateProjects([{ ...project, github: "javascript:alert(1)" }]), ValidationError);
  assert.throws(() => validateProjects([{ ...project, images: ["/images/../x.png"] }]), ValidationError);
  assert.throws(() => validateProjects([{ ...project, images: ["//evil.example/a.png"] }]), ValidationError);
  assert.throws(() => uploadExtension(new Uint8Array([60,115,118,103]), "image/svg+xml", "image"), ValidationError);
  const path = "/api/media/11111111-1111-1111-1111-111111111111.png";
  assert.deepEqual(validateProjects([{ ...project, images: [path] }])[0].images, [path]);
});

test("upload type must match the file signature", () => {
  const pdf = new TextEncoder().encode("%PDF-1.7");
  assert.equal(uploadExtension(pdf, "application/pdf", "resume"), "pdf");
  assert.throws(() => uploadExtension(pdf, "image/png", "image"), ValidationError);
  assert.equal(uploadExtension(Uint8Array.from([137,80,78,71,13,10,26,10]), "image/png", "image"), "png");
});

test("admin fails closed and validates supplied credentials", () => {
  const pass = "local-test-password-not-a-secret";
  const header = "Basic " + Buffer.from("test:" + pass).toString("base64");
  assert.equal(adminConfigured("test", "short"), false);
  assert.equal(validAdmin(header, undefined, undefined), false);
  assert.equal(validAdmin(null, "test", pass), false);
  assert.equal(validAdmin(header, "test", "wrong-password-long"), false);
  assert.equal(validAdmin(header, "test", pass), true);
});
