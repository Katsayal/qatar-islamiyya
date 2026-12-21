import { test } from "node:test";
import assert from "node:assert/strict";
import { roleLabel } from "./people.ts";

test("owner display preference changes only the owner label", () => {
  assert.equal(roleLabel({ role: "staff", is_owner: true, owner_display_role: "staff" }), "Staff");
  assert.equal(roleLabel({ role: "staff", is_owner: true, owner_display_role: "owner" }), "Owner");
  assert.equal(roleLabel({ role: "staff", is_owner: false, owner_display_role: "owner" }), "Staff");
  assert.equal(roleLabel({ role: "teacher", is_owner: false, owner_display_role: "staff" }), "Teacher");
});
