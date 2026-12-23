import http from "node:http";
import { createHandler } from "./app.js";

const server = http.createServer(createHandler({ env: process.env }));
server.requestTimeout = 15_000;
server.listen(3000);

// Node en PID 1 ignore SIGTERM sans ce gestionnaire.
process.on("SIGTERM", () => server.close());
