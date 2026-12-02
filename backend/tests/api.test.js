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

test("GET / returns API health message", async () => {
  const res = await fetch(`${baseUrl}/`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.match(body.message, /SmartStock/i);
});

test("Protected endpoints reject unauthenticated requests with 401", async () => {
  const endpoints = [
    "/api/products",
    "/api/products/next-code",
    "/api/categories",
    "/api/stock",
    "/api/auth/profile",
  ];

  for (const path of endpoints) {
    const res = await fetch(`${baseUrl}${path}`);
    assert.equal(res.status, 401, `Expected 401 for ${path}`);
  }
});

test("POST /api/auth/login validates missing credentials with 400", async () => {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "", password: "" }),
  });

  assert.equal(res.status, 400);
});

test("POST /api/auth/reset-password validates OTP format with 400", async () => {
  const res = await fetch(`${baseUrl}/api/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "user@example.com",
      otp: "123",
      newPassword: "password123",
    }),
  });

  assert.equal(res.status, 400);
});
