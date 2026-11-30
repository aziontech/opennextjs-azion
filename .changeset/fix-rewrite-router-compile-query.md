---
"@aziontech/opennextjs-azion": patch
---

fix: use `compileQueryString` in the rewrite router patch

The `handleRewrites` patch called `toDestinationQuery`, which no longer exists in `@opennextjs/aws` 4.1.x, so every rewrite with parameters (e.g. `/blog/:slug`, `/docs/:section/:page`, `/search/:term`) failed with `toDestinationQuery is not defined` and returned a 500. The patch now uses `compileQueryString` and also compiles the destination hash and leading slash like the original implementation.
