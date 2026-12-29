# Code0 activity log

## 1. Found a startup bug
- What I asked: Explain what server/src/index.js does, line by line. What happens if MongoDB is unavailable when the server starts? Don't change any files, and don't open server/.env.
- What Code0 found: server/src/index.js loads the configuration, defines one health-check route, connects to MongoDB, and only then starts accepting HTTP requests. I read the code and its installed dependencies but didn't run anything or open server/.env.

Line by line
Line	What it does
1	Loads variables from a .env file into process.env. By default dotenv looks in the directory you start the process from, so it finds server/.env when you run from server/.
2–3	Imports Express (the HTTP framework) and Mongoose (the MongoDB library).
5	Creates the Express app. Nothing is listening yet.
7–9	Registers GET /api/health. It returns ok: true plus database, which is true only when Mongoose's readyState is 1 (connected).
11	Starts a try block to catch startup failures.
12	Connects using MONGODB_URI and waits for the result. await works outside a function here because package.json sets "type": "module".
13	Logs that the connection succeeded.
14	Starts the HTTP server on PORT, then logs "Server running".
15–16	If something in the try block throws, logs Could not start: and the error message.
17	Exits with code 1, which signals failure.
If MongoDB is unavailable at startup
The server never starts listening, and the process exits.

Line 12 waits while the MongoDB driver looks for a usable server. The driver's default limit is 30 seconds, unless the URI overrides it with serverSelectionTimeoutMS.
During that wait nothing is logged, and requests, including /api/health, can't connect.
The connection attempt then fails, Could not start: <reason> is printed, and the process exits with code 1.
A missing or malformed MONGODB_URI, or a hostname that fails DNS lookup with a mongodb+srv:// address, usually fails sooner.

There is no retry in this file. With npm run dev, nodemon reports the crash and waits for a file change, so starting MongoDB afterwards won't bring the server back by itself. Save a file or type rs to restart it.

Related behaviours
MongoDB drops after startup: the server keeps running and Mongoose tries to reconnect. Once the loss is detected, /api/health returns { "ok": true, "database": false }, still with HTTP 200, so a monitor that checks only the status code would miss it.
The port is already in use: the catch block doesn't handle this. Express 5 passes the listen error to the callback on line 14, which ignores it and logs "Server running" even though the server isn't listening.


- How I checked it myself: I tried startig the server in a second terminal while one terminal was already running the terminal to check how the system behaves when the port is already in use and the second terminal wrongly showed "Server Running" even when the port was already in use.
- What I changed: The function passed to `app.listen` ignored startup errors. It now checks for an error first. If there is one, it prints the reason and exits with code 1 "Server running" is only printed when the server has really started.
- Result: The second server now prints "Could not start: listen EADDRINUSE" and stops. Code0 found the bug, Claude suggested the fix, and I applied it and tested it by running two servers at once.
