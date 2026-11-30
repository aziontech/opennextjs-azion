import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import { describe, expect, test } from "vitest";

import { inlineMiddlewareRewriteRouter } from "./patch-rewrite-router.js";

const require = createRequire(import.meta.url);

// Reads the real `handleRewrites` shipped by the pinned @opennextjs/aws, so that a change in the
// identifiers it uses (e.g. `toDestinationQuery` -> `compileQueryString`) fails here instead of
// producing a 500 at runtime.
function readMatcherSource(): string {
  const helper = require.resolve("@opennextjs/aws/build/helper.js");
  return readFileSync(path.join(path.dirname(helper), "../core/routing/matcher.js"), "utf8");
}

describe("inlineMiddlewareRewriteRouter", () => {
  const patched = inlineMiddlewareRewriteRouter(readMatcherSource());

  test("only references helpers that exist in the matcher", () => {
    expect(patched).not.toContain("toDestinationQuery");
    expect(patched).toMatch(/function compileQueryString\s*\(/);
    expect(patched).toMatch(/function compileNonPath\s*\(/);
    expect(patched).toContain("rewrittenQuery = compileQueryString(queryString, params);");
  });

  test("splits catch-all params before compiling the destination", () => {
    expect(patched).toContain("params[key] = params[key].split(");
  });
});
