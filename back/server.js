import http from "node:http";
import { createHandler } from "./app.js";

const server = http.createServer(createHandler({ env: process.env }));
server.listen(3000);
