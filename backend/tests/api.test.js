const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");

const app = require("../server");
const { generateOtp, hashOtp, verifyOtp } = require("../lib/otp");

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("OTP helper generates 6-digit code and verifies hash", async () => {
  const code = generateOtp();
  assert.match(code, /^\d{6}$/);

  const hashed = await hashOtp(code);
  assert.notEqual(hashed, code);
  assert.equal(await verifyOtp(code, hashed), true);
  assert.equal(await verifyOtp("000000", hashed), code === "000000");
});

test("GET / returns standardized envelope { status, message, data }", async () => {
  const res = await fetch(`${baseUrl}/`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, "success");
  assert.match(body.message, /SmartStock/i);
  assert.ok("data" in body);
});

test("Protected endpoints reject unauthenticated requests with 401 envelope", async () => {
  const endpoints = [
    "/api/products",
    "/api/products/next-code",
    "/api/categories",
    "/api/suppliers",
    "/api/stock",
    "/api/auth/profile",
  ];

  for (const path of endpoints) {
    const res = await fetch(`${baseUrl}${path}`);
    assert.equal(res.status, 401, `Expected 401 for ${path}`);
    const body = await res.json();
    assert.equal(body.status, "error");
    assert.equal(body.data, null);
    assert.ok(typeof body.message === "string" && body.message.length > 0);
  }
});

test("POST /api/auth/login validates missing credentials with HTTP 422 envelope", async () => {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "", password: "" }),
  });

  assert.equal(res.status, 422);
  const body = await res.json();
  assert.equal(body.status, "error");
  assert.equal(body.data, null);
});

test("POST /api/auth/reset-password validates OTP format with HTTP 422 envelope", async () => {
  const res = await fetch(`${baseUrl}/api/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "user@example.com",
      otp: "123",
      newPassword: "password123",
    }),
  });

  assert.equal(res.status, 422);
  const body = await res.json();
  assert.equal(body.status, "error");
  assert.equal(body.data, null);
});
