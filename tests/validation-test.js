const http = require("http");

const BASE_URL =
  process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;

let createdTaskId = null;
let passed = 0;
let failed = 0;

function request(method, path, body) {
  return new Promise((resolve, reject) => {
    const data = body !== undefined ? JSON.stringify(body) : null;
    const url = new URL(path, BASE_URL);

    const req = http.request(
      url,
      {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(data ? { "Content-Length": Buffer.byteLength(data) } : {}),
        },
      },
      (res) => {
        let responseData = "";

        res.on("data", (chunk) => {
          responseData += chunk;
        });

        res.on("end", () => {
          try {
            resolve({
              statusCode: res.statusCode,
              body: responseData ? JSON.parse(responseData) : {},
            });
          } catch (error) {
            reject(error);
          }
        });
      }
    );

    req.on("error", reject);
    req.end(data);
  });
}

async function test(name, callback) {
  try {
    await callback();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (error) {
    failed++;
    console.log(`FAIL: ${name}`);
    console.log(error.message);
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function runTests() {
  console.log("\n===== VALIDATION TESTS =====\n");

  await test("Create task with valid status", async () => {
    const response = await request("POST", "/api/tasks", {
      title: "Validation Test Task",
      status: "In Progress",
    });

    assert(response.statusCode === 201, "Expected status code 201");
    assert(response.body, "Expected a task in response");

    createdTaskId = response.body.id;

    assert(createdTaskId, "Expected a task ID");

    if (response.body.status !== "In Progress") {
      throw new Error("Expected status In Progress");
    }
  });

  await test("Create task with default status", async () => {
    const response = await request("POST", "/api/tasks", {
      title: "Default Status Test",
    });

    assert(response.statusCode === 201, "Expected status code 201");
    assert(response.body, "Expected a task in response");
    assert(response.body.status === "To Do", "Expected default status To Do");
  });

  await test("Reject missing title", async () => {
    const response = await request("POST", "/api/tasks", {});
    assert(response.statusCode >= 400, "Expected an error response");
  });

  await test("Reject empty title", async () => {
    const response = await request("POST", "/api/tasks", {
      title: "",
    });

    assert(response.statusCode >= 400, "Expected an error response");
  });

  await test("Reject non-string title", async () => {
    const response = await request("POST", "/api/tasks", {
      title: 123,
    });

    assert(response.statusCode >= 400, "Expected an error response");
  });

  await test("Reject invalid status", async () => {
    const response = await request("POST", "/api/tasks", {
      title: "Invalid Status Test",
      status: "Invalid",
    });

    assert(response.statusCode >= 400, "Expected an error response");
  });

  await test("Reject null status", async () => {
    const response = await request("POST", "/api/tasks", {
      title: "Null Status Test",
      status: null,
    });

    assert(response.statusCode >= 400, "Expected an error response");
  });

  await test("Reject empty status", async () => {
    const response = await request("POST", "/api/tasks", {
      title: "Empty Status Test",
      status: "",
    });

    assert(response.statusCode >= 400, "Expected an error response");
  });

  await test("Update task with valid title and status", async () => {
    assert(createdTaskId, "No task ID available for update");

    const response = await request("PUT", `/api/tasks/${createdTaskId}`, {
      title: "Updated Validation Task",
      status: "Done",
    });

    assert(response.statusCode === 200, "Expected status code 200");
    assert(response.body, "Expected updated task in response");
    assert(response.body.status === "Done", "Expected status Done");
  });

  await test("Reject update with empty title", async () => {
    const response = await request("PUT", `/api/tasks/${createdTaskId}`, {
      title: "",
    });

    assert(response.statusCode >= 400, "Expected an error response");
  });

  await test("Reject update with non-string title", async () => {
    const response = await request("PUT", `/api/tasks/${createdTaskId}`, {
      title: 123,
    });

    assert(response.statusCode >= 400, "Expected an error response");
  });

  await test("Reject update with invalid status", async () => {
    const response = await request("PUT", `/api/tasks/${createdTaskId}`, {
      status: "Invalid",
    });

    assert(response.statusCode >= 400, "Expected an error response");
  });

  await test("Reject update with null status", async () => {
    const response = await request("PUT", `/api/tasks/${createdTaskId}`, {
      status: null,
    });

    assert(response.statusCode >= 400, "Expected an error response");
  });

  await test("Reject update with empty status", async () => {
    const response = await request("PUT", `/api/tasks/${createdTaskId}`, {
      status: "",
    });

    assert(response.statusCode >= 400, "Expected an error response");
  });

  await test("Accept all allowed status values", async () => {
    const statuses = ["To Do", "In Progress", "Done"];

    for (const status of statuses) {
      const response = await request("POST", "/api/tasks", {
        title: `Status Test ${status}`,
        status,
      });

      assert(
        response.statusCode === 201,
        `Expected status code 201 for ${status}`
      );

      assert(response.body.status === status, `Expected status ${status}`);
    }
  });

  await test("Return 404 for non-existing task", async () => {
    const response = await request("GET", "/api/tasks/999999");

    assert(response.statusCode === 404, "Expected status code 404");
  });

  console.log("\n===== VALIDATION TEST RESULTS =====");
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);

  if (failed > 0) {
    console.log("\nVALIDATION TESTS FAILED");
    process.exitCode = 1;
  } else {
    console.log("\nVALIDATION TESTS: PASSED");
  }
}

runTests().catch((error) => {
  console.error("\nVALIDATION TESTS ERROR");
  console.error(error);
  process.exitCode = 1;
});
