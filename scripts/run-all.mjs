import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const mode = process.argv[2] ?? "dev";
const root = process.cwd();
const backendDir = path.join(root, "backend");
const frontendDir = path.join(root, "frontend");
const isWin = process.platform === "win32";

function resolvePythonBin(exeName) {
  const venvPath = isWin
    ? path.join(backendDir, "venv", "Scripts", `${exeName}.exe`)
    : path.join(backendDir, "venv", "bin", exeName);
  return existsSync(venvPath) ? venvPath : exeName;
}

if (mode === "test") {
  const pytestBin = resolvePythonBin("pytest");
  const t1 = spawn(pytestBin, ["-v"], { cwd: backendDir, stdio: "inherit", shell: isWin });
  t1.on("exit", (code) => {
    if (code !== 0) process.exit(code ?? 1);
    const t2 = spawn("npm", ["run", "typecheck"], {
      cwd: frontendDir,
      stdio: "inherit",
      shell: isWin,
    });
    t2.on("exit", (c2) => process.exit(c2 ?? 0));
  });
} else {
  const uvicornBin = resolvePythonBin("uvicorn");
  const backendArgs =
    mode === "dev"
      ? ["app.main:app", "--reload", "--port", "8000"]
      : ["app.main:app", "--port", "8000"];

  const backendProc = spawn(uvicornBin, backendArgs, {
    cwd: backendDir,
    stdio: "inherit",
    shell: isWin,
  });

  const frontendScript = mode === "dev" ? "dev" : "start";
  const frontendProc = spawn("npm", ["run", frontendScript], {
    cwd: frontendDir,
    stdio: "inherit",
    shell: isWin,
    env: {
      ...process.env,
      NEXT_PUBLIC_USE_LOCAL_BACKEND: "true",
    },
  });

  const shutdown = () => {
    backendProc.kill();
    frontendProc.kill();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  backendProc.on("exit", (code) => {
    if (code && code !== 0) {
      frontendProc.kill();
      process.exit(code);
    }
  });
  frontendProc.on("exit", (code) => {
    if (code && code !== 0) {
      backendProc.kill();
      process.exit(code);
    }
  });
}
