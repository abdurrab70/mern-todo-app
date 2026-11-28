import mongoose from "mongoose";
import { env } from "./config/env.js";
import app from "./app.js";
import User from "./models/User.js";
import Todo from "./models/Todo.js";
import Session from "./models/Session.js";
import Counter from "./models/Counter.js";
try {
  await mongoose.connect(env.mongo);
  await Promise.all([User.init(), Todo.init(), Session.init(), Counter.init()]);
  console.log("Connected to MongoDB and indexes are ready");
  const server = app.listen(env.port, () =>
    console.log(`API listening on ${env.port}`),
  );
  for (const signal of ["SIGINT", "SIGTERM"])
    process.on(signal, () =>
      server.close(async () => {
        await mongoose.disconnect();
        process.exit(0);
      }),
    );
} catch (err) {
  console.error("Startup failed:", err.message);
  process.exit(1);
}
