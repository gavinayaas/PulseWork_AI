const { test } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const logger = require("./testLogger");

const api = request("http://localhost:5000");

async function runTest(id, name, expected, action) {
    const start = Date.now();
    let actual = "NO RESPONSE";

    try {
        const response = await action();
        actual = response.status;

        assert.equal(actual, expected);

        logger.info(
            `${id} | ${name} | Expected: ${expected} | Actual: ${actual} | Duration: ${Date.now() - start}ms | PASS`
        );
    } catch (error) {
        logger.error(
            `${id} | ${name} | Expected: ${expected} | Actual: ${actual} | Duration: ${Date.now() - start}ms | FAIL | ${error.code || error.message}`
        );

        throw error;
    }
}

test("TC002 - Empty login fields", async () => {
    await runTest("TC002", "Empty login fields", 400,
        () => api.post("/api/auth/login").send({})
    );
});

test("TC003 - Unauthorized profile access", async () => {
    await runTest("TC003", "Unauthorized profile access", 401,
        () => api.get("/api/auth/me")
    );
});

test("TC004 - Unauthorized task access", async () => {
    await runTest("TC004", "Unauthorized task access", 401,
        () => api.get("/api/tasks")
    );
});

test("TC005 - Unauthorized project access", async () => {
    await runTest("TC005", "Unauthorized project access", 401,
        () => api.get("/api/projects")
    );
});

test("TC006 - Invalid authentication token", async () => {
    await runTest("TC006", "Invalid authentication token", 401,
        () => api.get("/api/auth/me")
            .set("Authorization", "Bearer invalid-test-token")
    );
});
