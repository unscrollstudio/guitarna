#!/usr/bin/env node
// Second production build with features.showArtists turned off, written to .next-flagoff/
// so it sits next to the normal .next/ build. Used by the e2e "artists flag" tests.
import { spawnSync } from "node:child_process";

const res = spawnSync("npx", ["next", "build"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, NEXT_DIST_DIR: ".next-flagoff", NEXT_PUBLIC_FEATURE_SHOW_ARTISTS: "false" },
});
process.exit(res.status ?? 1);
