const http = require("http");

const PORT = process.env.PORT || 3000;
const BASE_URL = `http://localhost:${PORT}`;

function request(method, path, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);

    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method,
      headers: {
        "Content-Type": "application/json",
      },
    };

    const req = http.request(options, (res) => {
      let data = "";

      res.on("data", (chunk) => {
        data += chunk;
      });

      res.on("end", () => {
        let result = data;

        try {
          result = JSON.parse(data);
        } catch (error) {
          // Keep the original response
        }

        resolve({
          statusCode: res.statusCode,
          body: result,
        });
      });
    });

    req.on("error", reject);

    if (body !== undefined) {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
}

async function runTests() {
  try {
    // 1. Create task with valid status
    let response = await request("POST", "/api/tasks", {
      title: "Validation Test",
      description: "Testing valid status",
      status: "Done",
    });

    if (response.statusCode !== 201 || response.body.status !== "Done") {
      throw new Error("Valid status creation test failed");
    }

    const taskId = response.body.id;

    // 2. Create task with default status
    response = await request("POST", "/api/tasks", {
      title: "Default Status Test",
    });

    if (response.statusCode !== 201 || response.body.status !== "To Do") {
      throw new Error("Default status test failed");
    }

    // 3. Reject missing title
    response = await request("POST", "/api/tasks", {
      description: "Missing title",
    });

    if (response.statusCode !== 400) {
      throw new Error("Missing title test failed");
    }

    // 4. Reject empty title
    response = await request("POST", "/api/tasks", {
      title: "   ",
    });

    if (response.statusCode !== 400) {
      throw new Error("Empty title test failed");
    }

    // 5. Reject invalid title type
    response = await request("POST", "/api/tasks", {
      title: 123,
    });

    if (response.statusCode !== 400) {
      throw new Error("Invalid title type test failed");
    }

    // 6. Reject invalid status
    for (const status of ["Pending", null, ""]) {
      response = await request("POST", "/api/tasks", {
        title: "Invalid Status Test",
        status,
      });

      if (response.statusCode !== 400) {
        throw new Error(`Invalid status test failed for: ${status}`);
      }
    }

    // 7. Update task with valid status
    response = await request("PUT", `/api/tasks/${taskId}`, {
      title: "Updated Validation Test",
      status: "In Progress",
    });

    if (response.statusCode !== 200 || response.body.status !== "In Progress") {
      throw new Error("Valid update test failed");
    }

    // 8. Reject invalid update statuses
    for (const status of ["Pending", null, ""]) {
      response = await request("PUT", `/api/tasks/${taskId}`, {
        status,
      });

      if (response.statusCode !== 400) {
        throw new Error(`Invalid update status test failed for: ${status}`);
      }
    }

    // 9. Reject empty title during update
    response = await request("PUT", `/api/tasks/${taskId}`, {
      title: "   ",
    });

    if (response.statusCode !== 400) {
      throw new Error("Empty update title test failed");
    }

    // 10. Reject non-existing task
    response = await request("PUT", "/api/tasks/999999999", {
      status: "Done",
    });

    if (response.statusCode !== 404) {
      throw new Error("Non-existing task test failed");
    }

    console.log("ALL VALIDATION TESTS PASSED");
    process.exit(0);
  } catch (error) {
    console.error("VALIDATION TEST: FAILED");
    console.error(error.message);
    process.exit(1);
  }
}

runTests();
