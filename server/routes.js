import { newsHandler } from "./news.js";
import { aiHandler } from "./ai.js";
import { askHandler } from "./ask.js";
import { briefHandler } from "./brief.js";
import { checkHandler } from "./check.js";
import { allow } from "./limit.js";
import "./retry.js";

const routes = {
  "/api/news": newsHandler,
  "/api/ai": aiHandler,
  "/api/ask": askHandler,
  "/api/brief": briefHandler,
  "/api/check": checkHandler,
};

// Returns false when the request is not for the API
export function handleApi(req, res) {
  const path = req.url.split("?")[0];
  if (!Object.hasOwn(routes, path)) return false;
  const fail = (status, error) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error }));
  };
  if (!allow(req.socket.remoteAddress, path)) {
    fail(429, "Too many requests. Please try again later.");
  } else {
    Promise.resolve(routes[path](req, res)).catch((error) => {
      console.error(path, error);
      fail(500, "Something went wrong.");
    });
  }
  return true;
}
