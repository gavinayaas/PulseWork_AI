const { test } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const logger = require("./testLogger");

const API = "http://localhost:5000";

test("TC001 - Backend health check", async () => {
    const start = Date.now();
    const expected = 200;

    try {
        const response = await request(API)
            .get("/api/health")
            .timeout({ deadline: 10000 });

        const actual = response.status;
        const duration = Date.now() - start;

        assert.equal(actual, expected);

        logger.info(
            `TC001 | Backend health | Expected: ${expected} | Actual: ${actual} | Duration: ${duration}ms | PASS`
        );

    } catch (error) {
        logger.error(
            `TC001 | Backend health | Expected: ${expected} | Duration: ${Date.now() - start}ms | FAIL | ${error.message}`
        );

        throw error;
    }
});
