// Publish the website to the Hostinger VPS (lyricswellness.com).
// Builds dist/, uploads it to /root/lyricswellness/site.new, then swaps it in
// for /root/lyricswellness/site, which the lyricswellness-web nginx container serves.
// Works from PowerShell, cmd or Git Bash; needs ssh/scp and the hk_vps_ed25519 key.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const key = join(homedir(), ".ssh", "hk_vps_ed25519");
const host = "root@72.61.226.179";
const run = (cmd, args) => execFileSync(cmd, args, { cwd: root, stdio: "inherit" });
const ssh = command => run("ssh", ["-i", key, host, command]);

if (!existsSync(key)) {
  console.error(`SSH key not found at ${key}. Deploy from the computer that has the VPS key.`);
  process.exit(1);
}

run(process.execPath, ["scripts/build.mjs"]);
ssh("rm -rf /root/lyricswellness/site.new && mkdir -p /root/lyricswellness/site.new");
const files = readdirSync(join(root, "dist")).map(name => join("dist", name));
run("scp", ["-i", key, "-q", "-r", ...files, `${host}:/root/lyricswellness/site.new/`]);
ssh("cd /root/lyricswellness && rm -rf site.old && mv site site.old && mv site.new site && docker restart lyricswellness-web >/dev/null && rm -rf site.old");
console.log("Published. Check https://lyricswellness.com/");
