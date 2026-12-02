const { test } = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const Application = require("../models/Application");
const adminAuth = require("../middleware/adminAuth");
const { changePassword, getProfile } = require("../controllers/authController");
const { getAttachment } = require("../controllers/applicationController");

const adminId = "65a000000000000000000001";
const secret = "fixture-only-signing-secret";

function response() {
  return {
    code: 200,
    headers: {},
    status(code) { this.code = code; return this; },
    set(headers, value) {
      Object.assign(this.headers, typeof headers === "string" ? { [headers]: value } : headers);
      return this;
    },
    json(body) { this.body = body; return this; },
    download(name, options) { this.attachment = { name, options }; },
  };
}

function selected(value) {
  return { select: () => ({ lean: async () => value }) };
}

test("password changes validate the old password and invalidate existing admin sessions", async context => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = secret;
  context.after(() => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });
  const admin = { _id: adminId, role: "admin", password: await bcrypt.hash("fixture old password", 4), sessionVersion: 0 };
  context.mock.method(Admin, "findById", id => {
    assert.equal(id, adminId);
    return selected(admin);
  });
  context.mock.method(Admin, "updateOne", async (condition, update) => {
    assert.equal(condition.password, admin.password);
    assert.equal(condition._id, adminId);
    admin.password = update.$set.password;
    admin.sessionVersion += update.$inc.sessionVersion;
    return { modifiedCount: 1 };
  });
  const legacy = jwt.sign({ id: adminId, role: "admin" }, secret, { expiresIn: "1d" });
  const req = { headers: { authorization: `Bearer ${legacy}` } };
  let authenticated = false;
  await adminAuth(req, response(), () => { authenticated = true; });
  assert.equal(authenticated, true);

  const invalid = response();
  await changePassword({ user: req.user, body: { currentPassword: "wrong", newPassword: "fixture new password" } }, invalid);
  assert.equal(invalid.code, 400);
  assert.equal(admin.sessionVersion, 0);

  const changed = response();
  await changePassword({ user: req.user, body: { currentPassword: "fixture old password", newPassword: "fixture new password" } }, changed);
  assert.deepEqual(changed.body, { success: true });
  assert.equal(await bcrypt.compare("fixture new password", admin.password), true);
  const expired = response();
  await adminAuth(req, expired, () => assert.fail("Revoked token accepted"));
  assert.equal(expired.code, 401);

  const fresh = jwt.sign({ id: adminId, role: "admin", sessionVersion: admin.sessionVersion }, secret, { expiresIn: "1d" });
  const freshReq = { headers: { authorization: `Bearer ${fresh}` } };
  await adminAuth(freshReq, response(), error => assert.equal(error, undefined));
  const profile = response();
  await getProfile(freshReq, profile);
  assert.equal(profile.body.user.id, adminId);
  assert.equal("password" in profile.body.user, false);
  assert.equal("rpcUrl" in profile.body.verification, false);
});

test("applicant attachment lookup uses the selected application and rejects paths", async context => {
  const applicant = { resume: "fixture-resume.pdf", documents: ["fixture-document.pdf"] };
  context.mock.method(Application, "findById", id => {
    assert.equal(id, adminId);
    return selected(applicant);
  });
  const req = { params: { id: adminId, attachment: "resume" } };
  const valid = response();
  await getAttachment(req, valid, () => assert.fail("Unexpected attachment error"));
  assert.equal(valid.attachment.name, applicant.resume);
  assert.match(valid.attachment.options.root, /uploads[/\\]applications$/);
  assert.equal(valid.headers["Cache-Control"], "private, no-store");

  applicant.resume = "../another-file.pdf";
  const invalid = response();
  await getAttachment(req, invalid, () => assert.fail("Unexpected attachment error"));
  assert.equal(invalid.code, 404);
  assert.equal(invalid.attachment, undefined);

  const missing = response();
  await getAttachment({ params: { id: adminId, attachment: "3" } }, missing, () => assert.fail("Unexpected attachment error"));
  assert.equal(missing.code, 404);
});
