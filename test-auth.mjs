import jwt from "jsonwebtoken";
import { requireAuth } from "./middleware/requrieAuth.js";

function run(name, header) {
  const req = { headers: { authorization: header } };
  const res = {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; },
  };
  let passed = false;
  requireAuth(req, res, () => { passed = true; });
  console.log(name, { status: res.statusCode, body: res.body, nextCalled: passed, user: req.user });
}

const token = jwt.sign(
  { user_id: 1, role: "user" },
  process.env.JWT_SECRET,
  { expiresIn: "1h" }
);

run("1 no header", undefined);
run("2 wrong scheme", "Token " + token);
run("3 bad token", "bearer not-a-jwt");
run("4 valid token", "bearer " + token);