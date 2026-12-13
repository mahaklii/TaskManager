
const http = require("http");

const PORT = process.env.PORT || 3000;
const BASE_URL = `http://localhost:${PORT}`;

function request(method, path, body) {
  return new Promise((resolve, reject) => {
    const data = body !== undefined ? JSON.stringify(body) : null;

    const req = http.request(
      `${BASE_URL}${path}`,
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
    console.log(`PASS: ${name}`);
  } catch (error) {
    console.error(`FAIL: ${name}`);
    throw error;
  }
}

function expectStatus(response, expectedStatus) {
  if (response.statusCode !== expectedStatus) {
    throw new Error(
      `Expected ${expectedStatus}, received ${response.statusCode}`
    );
  }
}

async function runTests() {
  console.log("\n=== TASK VALIDATION TESTS ===\n");

  // CREATE TESTS

  await test("Create task with valid status", async () => {
    const response = await request("POST", "/api/tasks", {
      title: "Test Task",
      status: "In Progress",
    });

    expectStatus(response, 201);

    if (response.body.status !== "In Progress") {
      throw new Error("Expected status In Progress");
    }
  });

  await test("Create task with default status", async () => {
    const response = await request("POST", "/api/tasks", {
      title: "Default Task",
    });

    expectStatus(response, 201);

    if (response.body.status !== "To Do") {
      throw new Error("Expected default status To Do");
    }
  });

  await test("Reject missing title", async () => {
    const response = await request("POST", "/api/tasks", {
      status: "To Do",
    });

    expectStatus(response, 400);
  });

  await test("Reject empty title", async () => {
    const response = await request("POST", "/api/tasks", {
      title: "   ",
    });

    expectStatus(response, 400);
  });

  await test("Reject non-string title", async () => {
    const response = await request("POST", "/api/tasks", {
      title: 123,
    });

    expectStatus(response, 400);
  });

  await test("Reject invalid status", async () => {
    const response = await request("POST", "/api/tasks", {
      title: "Invalid Task",
      status: "Pending",
    });

    expectStatus(response, 400);
  });

  await test("Reject null status", async () => {
    const response = await request("POST", "/api/tasks", {
      title: "Null Status Task",
      status: null,
    });

    expectStatus(response, 400);
  });

  await test("Reject empty status", async () => {
    const response = await request("POST", "/api/tasks", {
      title: "Empty Status Task",
      status: "",
    });

    expectStatus(response, 400);
  });

  // UPDATE TESTS

  const createdTask = await request("POST", "/api/tasks", {
    title: "Task To Update",
    status: "To Do",
  });

  expectStatus(createdTask, 201);

  const taskId = createdTask.body.id;

  await test("Update task with valid title and status", async () => {
    const response = await request("PUT", `/api/tasks/${taskId}`, {
      title: "Updated Task",
      status: "Done",
    });

    expectStatus(response, 200);

    if (
      response.body.title !== "Updated Task" ||
      response.body.status !== "Done"
    ) {
      throw new Error("Task was not updated correctly");
    }
  });

  await test("Reject update with empty title", async () => {
    const response = await request("PUT", `/api/tasks/${taskId}`, {
      title: "   ",
    });

    expectStatus(response, 400);
  });

  await test("Reject update with non-string title", async () => {
    const response = await request("PUT", `/api/tasks/${taskId}`, {
      title: 123,
    });

    expectStatus(response, 400);
  });

  await test("Reject update with invalid status", async () => {
    const response = await request("PUT", `/api/tasks/${taskId}`, {
      status: "Pending",
    });

    expectStatus(response, 400);
  });

  await test("Reject update with null status", async () => {
    const response = await request("PUT", `/api/tasks/${taskId}`, {
      status: null,
    });

    expectStatus(response, 400);
  });

  await test("Reject update with empty status", async () => {
    const response = await request("PUT", `/api/tasks/${taskId}`, {
      status: "",
    });

    expectStatus(response, 400);
  });

  await test("Accept all allowed status values", async () => {
    for (const status of ["To Do", "In Progress", "Done"]) {
      const response = await request("PUT", `/api/tasks/${taskId}`, {
        status,
      });

      expectStatus(response, 200);

      if (response.body.status !== status) {
        throw new Error(
          `Status ${status} was not saved correctly`
        );
      }
    }
  });

  await test("Return 404 for non-existing task", async () => {
    const response = await request("PUT", "/api/tasks/999999999", {
      title: "Unknown Task",
    });

    expectStatus(response, 404);
  });

  console.log("\n=== ALL VALIDATION TESTS PASSED ===\n");
}

runTests().catch((error) => {
  console.error("\nVALIDATION TESTS FAILED");
  console.error(error.message);
  process.exit(1);
});
