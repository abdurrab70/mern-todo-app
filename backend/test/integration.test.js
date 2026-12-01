import test from "node:test";
import assert from "node:assert/strict";
import { hashToken } from "../src/utils/security.js";
// Supply a disposable MongoDB instance. The suite creates and removes its own database.
test(
  "username auth, recovery, isolation, todos and stats",
  { skip: !process.env.TEST_MONGODB_URI, timeout: 90000 },
  async (t) => {
    process.env.JWT_SECRET = "test-only-secret-with-at-least-32-characters";
    process.env.CLIENT_ORIGIN = "http://localhost:5173";
    process.env.MONGODB_URI = process.env.TEST_MONGODB_URI;
    process.env.NODE_ENV = "test";
    const mongoose = (await import("mongoose")).default;
    const dbName = `todo_test_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    await mongoose.connect(process.env.TEST_MONGODB_URI, { dbName });
    const app = (await import("../src/app.js")).default;
    const User = (await import("../src/models/User.js")).default;
    await Promise.all(
      Object.values(mongoose.models).map((model) => model.init()),
    );
    const server = await new Promise((resolve) => {
      const s = app.listen(0, "127.0.0.1", () => resolve(s));
    });
    t.after(async () => {
      await new Promise((resolve) => server.close(resolve));
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    });
    const base = `http://127.0.0.1:${server.address().port}`;
    async function request(
      path,
      { method = "GET", body, cookie, origin = "http://localhost:5173" } = {},
    ) {
      const headers = { origin };
      if (body !== undefined) headers["content-type"] = "application/json";
      if (cookie) headers.cookie = cookie;
      const r = await fetch(base + path, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const text = await r.text();
      return {
        status: r.status,
        data: text ? JSON.parse(text) : null,
        cookie: r.headers
          .getSetCookie()
          .map((x) => x.split(";")[0])
          .join("; "),
      };
    }
    const credentials = {
      username: "alice",
      password: "StrongPassword1",
      confirmPassword: "StrongPassword1",
    };
    const before = await request(
      "/api/auth/username-availability?username=RAB70",
    );
    assert.equal(before.status, 200);
    assert.equal(before.data.available, true);
    const invalidName = await request(
      "/api/auth/username-availability?username=rab",
    );
    assert.equal(invalidName.status, 400);
    const reservedName = await request(
      "/api/auth/username-availability?username=Admin",
    );
    assert.equal(reservedName.status, 400);
    const a = await request("/api/auth/register", {
      method: "POST",
      body: credentials,
    });
    assert.equal(a.status, 201);
    assert.ok(a.cookie);
    assert.match(a.data.recoveryCode, /^rc_[A-Za-z0-9_-]{43}$/);
    assert.equal(a.data.user.username, "alice");
    const initialCode = a.data.recoveryCode;
    const stored = await User.findOne({ username: "alice" }).select(
      "+recoveryHash +passwordHash",
    );
    assert.equal(stored.recoveryHash, hashToken(initialCode));
    assert.notEqual(stored.passwordHash, credentials.password);
    const b = await request("/api/auth/register", {
      method: "POST",
      body: {
        username: "bobby",
        password: "StrongPassword2",
        confirmPassword: "StrongPassword2",
      },
    });
    assert.equal(b.status, 201);
    assert.equal(
      (
        await request("/api/auth/register", {
          method: "POST",
          body: credentials,
        })
      ).status,
      409,
    );
    assert.equal(
      (await request("/api/auth/username-availability?username=ALICE")).data
        .available,
      false,
    );
    assert.equal(
      (
        await request("/api/auth/register", {
          method: "POST",
          body: { ...credentials, username: "rab" },
        })
      ).status,
      400,
    );
    assert.equal(
      (
        await request("/api/auth/register", {
          method: "POST",
          body: { ...credentials, username: "ROOT" },
        })
      ).status,
      400,
    );
    const contenders = await Promise.all(
      [1, 2].map(() =>
        request("/api/auth/register", {
          method: "POST",
          body: {
            username: "racer",
            password: "123456",
            confirmPassword: "123456",
          },
        }),
      ),
    );
    assert.deepEqual(contenders.map((x) => x.status).sort(), [201, 409]);
    const invalid = await request("/api/auth/login", {
      method: "POST",
      body: { username: "alice", password: "wrong" },
    });
    const missing = await request("/api/auth/login", {
      method: "POST",
      body: { username: "absent", password: "wrong" },
    });
    assert.equal(invalid.status, 401);
    assert.equal(
      invalid.data.message,
      "Invalid credentials. Please try again.",
    );
    assert.equal(invalid.data.message, missing.data.message);
    const login = await request("/api/auth/login", {
      method: "POST",
      body: { username: "ALICE", password: "StrongPassword1", remember: true },
    });
    assert.equal(login.status, 200);
    assert.equal(
      (await request("/api/auth/me", { cookie: a.cookie })).data.user.username,
      "alice",
    );
    assert.equal(
      (
        await request("/api/todos", {
          method: "POST",
          cookie: a.cookie,
          origin: "http://evil.example",
          body: { title: "Attack" },
        })
      ).status,
      403,
    );
    const made = await Promise.all(
      Array.from({ length: 5 }, (_, i) =>
        request("/api/todos", {
          method: "POST",
          cookie: a.cookie,
          body: {
            title: `Item ${i}`,
            description: "searchable",
            priority: i === 0 ? "High" : "Medium",
            status: i === 0 ? "In Progress" : "Pending",
          },
        }),
      ),
    );
    assert.ok(made.every((x) => x.status === 201));
    assert.equal(new Set(made.map((x) => x.data.todo.serialId)).size, 5);
    const item = made[0].data.todo;
    for (const method of ["GET", "PATCH", "DELETE"])
      assert.equal(
        (
          await request(`/api/todos/${item._id}`, {
            method,
            cookie: b.cookie,
            body: method === "PATCH" ? { title: "steal" } : undefined,
          })
        ).status,
        404,
      );
    let list = await request(
      "/api/todos?search=searchable&priority=High&status=In%20Progress&sort=oldest",
      { cookie: a.cookie },
    );
    assert.equal(list.data.total, 1);
    assert.equal(list.data.items[0]._id, item._id);
    assert.equal(
      (
        await request(`/api/todos?search=${item.serialId}`, {
          cookie: a.cookie,
        })
      ).data.total,
      1,
    );
    list = await request("/api/todos?limit=2&page=2", { cookie: a.cookie });
    assert.equal(list.data.items.length, 2);
    assert.equal(list.data.pages, 3);
    let changed = await request(`/api/todos/${item._id}`, {
      method: "PATCH",
      cookie: a.cookie,
      body: { title: "Updated" },
    });
    assert.equal(changed.data.todo.serialId, item.serialId);
    changed = await request(`/api/todos/${item._id}/status`, {
      method: "PATCH",
      cookie: a.cookie,
      body: { status: "Done" },
    });
    assert.equal(changed.data.todo.status, "Done");
    changed = await request(`/api/todos/${item._id}/priority`, {
      method: "PATCH",
      cookie: a.cookie,
      body: { priority: "Urgent" },
    });
    assert.equal(changed.data.todo.priority, "Urgent");
    let stats = await request("/api/dashboard/stats", { cookie: a.cookie });
    assert.equal(stats.data.total, 5);
    assert.equal(stats.data.status.Done, 1);
    assert.equal(stats.data.priority.Urgent, 1);
    assert.equal(
      (
        await request(`/api/todos/${item._id}`, {
          method: "DELETE",
          cookie: a.cookie,
        })
      ).status,
      204,
    );
    stats = await request("/api/dashboard/stats", { cookie: a.cookie });
    assert.equal(stats.data.total, 4);
    const phoneSaved = await request("/api/auth/recovery-phone", {
      method: "PUT",
      cookie: a.cookie,
      body: { phoneNumber: "+8801712345678", currentPassword: "StrongPassword1" },
    });
    assert.equal(phoneSaved.status, 200);
    assert.equal(phoneSaved.data.maskedPhone, "+880 17••••78");
    assert.equal(
      (
        await request("/api/auth/forgot-password", {
          method: "POST",
          body: { username: "alice" },
        })
      ).status,
      200,
    );
    const resetBody = {
      username: "alice",
      recoveryCode: initialCode,
      newPassword: "NewPassword123",
      confirmPassword: "NewPassword123",
    };
    const simultaneous = await Promise.all([
      request("/api/auth/reset-password", { method: "POST", body: resetBody }),
      request("/api/auth/reset-password", { method: "POST", body: resetBody }),
    ]);
    assert.deepEqual(simultaneous.map((x) => x.status).sort(), [200, 400]);
    assert.equal(
      (await request("/api/auth/me", { cookie: a.cookie })).status,
      401,
    );
    assert.equal(
      (await request("/api/auth/me", { cookie: login.cookie })).status,
      401,
    );
    const after = await User.findOne({ username: "alice" }).select(
      "+recoveryHash",
    );
    assert.equal(after.recoveryHash, undefined);
    const newLogin = await request("/api/auth/login", {
      method: "POST",
      body: { username: "alice", password: "NewPassword123" },
    });
    assert.equal(newLogin.status, 200);
    assert.equal(
      (
        await request("/api/auth/recovery-code", {
          method: "POST",
          cookie: newLogin.cookie,
          body: { currentPassword: "wrong" },
        })
      ).status,
      400,
    );
    const rotate = await request("/api/auth/recovery-code", {
      method: "POST",
      cookie: newLogin.cookie,
      body: { currentPassword: "NewPassword123" },
    });
    assert.equal(rotate.status, 200);
    assert.notEqual(rotate.data.recoveryCode, initialCode);
    assert.equal(
      (await User.findOne({ username: "alice" }).select("+recoveryHash"))
        .recoveryHash,
      hashToken(rotate.data.recoveryCode),
    );
    const password = await request("/api/auth/change-password", {
      method: "PATCH",
      cookie: newLogin.cookie,
      body: {
        currentPassword: "NewPassword123",
        newPassword: "AnotherPassword123",
        confirmPassword: "AnotherPassword123",
      },
    });
    assert.equal(password.status, 200);
    assert.equal(
      (await request("/api/auth/me", { cookie: newLogin.cookie })).status,
      401,
    );
    assert.equal(
      (await request("/api/auth/me", { cookie: password.cookie })).status,
      200,
    );
    assert.equal(
      (
        await request("/api/auth/logout", {
          method: "POST",
          cookie: password.cookie,
        })
      ).status,
      204,
    );
    assert.equal(
      (await request("/api/auth/me", { cookie: password.cookie })).status,
      401,
    );

    const phoneRecoveryStart = await request("/api/auth/forgot-password", {
      method: "POST",
      body: { username: "alice" },
    });
    assert.equal(phoneRecoveryStart.status, 200);
    const phoneVerified = await request("/api/auth/verify-recovery-phone", {
      method: "POST",
      body: { username: "alice", phoneNumber: "01712345678" },
    });
    assert.equal(phoneVerified.status, 200);
    const phoneReset = await request("/api/auth/reset-password-phone", {
      method: "POST",
      body: {
        resetToken: phoneVerified.data.resetToken,
        newPassword: "PhoneResetPassword123",
        confirmPassword: "PhoneResetPassword123",
      },
    });
    assert.equal(phoneReset.status, 200);
    assert.equal(
      (await request("/api/auth/reset-password-phone", {
        method: "POST",
        body: {
          resetToken: phoneVerified.data.resetToken,
          newPassword: "ReplayPassword123",
          confirmPassword: "ReplayPassword123",
        },
      })).status,
      400,
    );
    assert.equal((await request("/api/auth/login", {
      method: "POST",
      body: { username: "alice", password: "PhoneResetPassword123" },
    })).status, 200);
  },
);
