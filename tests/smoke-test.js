const http = require("http");

const PORT = process.env.PORT || 3000;

const options = {
  hostname: "localhost",
  port: PORT,
  path: "/health",
  method: "GET",
};

const req = http.request(options, (res) => {
  let data = "";

  res.on("data", (chunk) => {
    data += chunk;
  });

  res.on("end", () => {
    if (res.statusCode === 200) {
      try {
        const result = JSON.parse(data);

        if (result.status === "Passed") {
          console.log("SMOKE TEST: PASSED");
          console.log(data);
          process.exit(0);
        }
      } catch (error) {
        // Invalid JSON response
      }
    }

    console.log("SMOKE TEST: FAILED");
    console.log("Status:", res.statusCode);
    process.exit(1);
  });
});

req.on("error", (error) => {
  console.log("SMOKE TEST: FAILED");
  console.log(error.message);
  process.exit(1);
});

req.setTimeout(5000, () => {
  console.log("SMOKE TEST: FAILED - Timeout");
  req.destroy();
  process.exit(1);
});

req.end();
