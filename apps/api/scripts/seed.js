const { execSync } = require("child_process");
const path = require("path");
const dotenv = require("dotenv");

const apiRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(apiRoot, "..");
const envPath = path.resolve(repoRoot, ".env");

dotenv.config({ path: envPath });

function run(command) {
  execSync(command, { stdio: "inherit", cwd: apiRoot, shell: true });
}

run("pnpm prisma generate --schema ../../prisma/schema.prisma");
run("pnpm exec tsx ../../prisma/seed.ts");
