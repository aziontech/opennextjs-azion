# @aziontech/opennextjs-azion

## 1.3.0

### Minor Changes

- [#95](https://github.com/aziontech/opennextjs-azion/pull/95) [`d2fb908`](https://github.com/aziontech/opennextjs-azion/commit/d2fb908f09cdb69ae821e3c2c1d0f98bd787675d) Thanks [@jose-filho-azion](https://github.com/jose-filho-azion)! - refactor: use the runtime polyfills of `@aziontech/unenv-preset` instead of the ones in the adapter

  The adapter no longer patches `Buffer.prototype.indexOf`, `setImmediate`, `process.nextTick`, `AsyncLocalStorage.snapshot()` and `AsyncLocalStorage.bind()`, `reportError` and `performance.timeOrigin` at runtime. They are applied by the `@aziontech/unenv-preset` polyfills that the Azion bundler injects. The `performance-time-origin` module is no longer compiled next to `init.js`.

  **Minimum version:** the application must be built with a bundler that includes `@aziontech/unenv-preset` **1.2.0** or later. That is `@aziontech/builder` 1.0.10 or later (and the `@aziontech/bundler` release that depends on it), which the Azion CLI uses to build the application. Update the Azion CLI before (or together with) this package.

  With an older bundler the polyfills are missing: pages that render on demand (SSR, and ISR revalidation) fail with `500` and `TypeError: Cannot read properties of undefined (reading 'apply')` in `patchedSetImmediate`, and ISR pages are never revalidated. Check the build with `azbundler --version` or the version of the Azion CLI.

### Patch Changes

- [#98](https://github.com/aziontech/opennextjs-azion/pull/98) [`60219b8`](https://github.com/aziontech/opennextjs-azion/commit/60219b8896db9c0547b39646832071b3f55d4cfb) Thanks [@jose-filho-azion](https://github.com/jose-filho-azion)! - fix: use `compileQueryString` in the rewrite router patch

  The `handleRewrites` patch called `toDestinationQuery`, which no longer exists in `@opennextjs/aws` 4.1.x, so every rewrite with parameters (e.g. `/blog/:slug`, `/docs/:section/:page`, `/search/:term`) failed with `toDestinationQuery is not defined` and returned a 500. The patch now uses `compileQueryString` and also compiles the destination hash and leading slash like the original implementation.

- [#93](https://github.com/aziontech/opennextjs-azion/pull/93) [`5b4daf5`](https://github.com/aziontech/opennextjs-azion/commit/5b4daf59ef5422754ded6d0745c50fb6c14d4090) Thanks [@jose-filho-azion](https://github.com/jose-filho-azion)! - fix: reduce the Node.js middleware (`proxy.ts`) bundle size and resolve its packages like the server

  The middleware bundle no longer includes `@vercel/og` (unless the middleware imports it), the chunks and external packages used by `instrumentation.ts` or the routes, and the instrumentation registration of Next.js. This fixes `Could not resolve "#util"` (and similar) when `instrumentation.ts` imports a package with conditional imports.

  The esbuild metafile is now written to `.open-next/middleware/handler.mjs.meta.json`.

## 1.2.0

### Minor Changes

- [#91](https://github.com/aziontech/opennextjs-azion/pull/91) [`1c7df5b`](https://github.com/aziontech/opennextjs-azion/commit/1c7df5bd434c25f17db9e173b5ddeda3aae1a6f6) Thanks [@jose-filho-azion](https://github.com/jose-filho-azion)! - feature: support Turbopack builds

  Next.js 16 builds with Turbopack by default: the adapter no longer forces `--webpack` and runs the build command of the project as is. Projects that want to keep using webpack can add the flag to their build script.

  - the dynamic chunk requires of the Turbopack runtime are inlined so that they are statically bundled
  - the `.wasm` chunks are loaded from the files copied to the assets
  - `process.env.TURBOPACK` is no longer forced to `false` for Turbopack builds
  - the Node.js middleware (`proxy.ts`) is supported with both webpack and Turbopack

### Patch Changes

- [#89](https://github.com/aziontech/opennextjs-azion/pull/89) [`f623a28`](https://github.com/aziontech/opennextjs-azion/commit/f623a2853cf9d91e154104ee63e3fa10d25eb1c1) Thanks [@jose-filho-azion](https://github.com/jose-filho-azion)! - feature: support Node.js middleware (`proxy.ts`)

  Next.js 16 replaces `middleware.ts` with `proxy.ts`, which always runs on the Node.js runtime.

  The Node.js middleware is now bundled into a self-contained `middleware/handler.mjs`: the OpenNext config manifests are inlined at build time (as for the edge middleware) and the middleware compiled by Next.js is statically bundled instead of being loaded from the filesystem at runtime.

  The support is experimental.

## 1.1.6

### Patch Changes

- [#86](https://github.com/aziontech/opennextjs-azion/pull/86) [`fd0a766`](https://github.com/aziontech/opennextjs-azion/commit/fd0a76667d3924968a1d58610cc4ecd8c28a6309) Thanks [@vitor-eltz-azion](https://github.com/vitor-eltz-azion)! - fix: support Next.js 16.4

  - Bump `@opennextjs/aws` to 4.1.15. Next 15.5.27+ and 16.3.8+ scope the response cache keys by route
    (`/route-cache/<kind>/<hash>/$<pathname>`) and only `@opennextjs/aws` 4.1.7+ writes the build cache under
    these keys, so prerendered pages were never served from the cache.
  - Inline `preview-props.json`, loaded by Next 16.4+.
  - Replace `isUtf8` from `node:buffer`, which the polyfill does not implement, when Next 16.4+ inlines the RSC
    payload.
  - Return a Node-like `Immediate` from `setImmediate` and run the global `process.nextTick` callbacks as
    microtasks, as expected by the `setImmediate` tracking of Next 16.4+. `setImmediate` falls back to a macrotask
    when the runtime does not define it.
  - Statically wire the composable (`"use cache"`) cache handler in `loadCustomCacheHandlers` on Next 16, which reads
    the top-level `cacheHandlers` set by `@opennextjs/aws` and failed with `Module not found: "file:///.next/unused"`.
  - Add the static `AsyncLocalStorage.snapshot()` and `AsyncLocalStorage.bind()` used by Next 16 when the runtime does
    not implement them.
  - Define `reportError`, used by the runtime to report the errors thrown in `process.nextTick` callbacks.
  - Scope the Next module-loading `CacheSignal` to the request.
  - Select the experimental React runtime with the helper of the app's Next version.
  - Keep the function names when bundling the server. React compares component names when resuming a partial
    prerender (Cache Components), renamed components made the resume fall back to client rendering.
  - Do not crash when the tags manifest is read while it is being written, which happens with concurrent
    `"use cache"` writes.

- [#85](https://github.com/aziontech/opennextjs-azion/pull/85) [`6ea7866`](https://github.com/aziontech/opennextjs-azion/commit/6ea7866418d2089bdd1c40f142579adad088b5b1) Thanks [@vitor-eltz-azion](https://github.com/vitor-eltz-azion)! - fix: support Next.js 16.2

  Every server-rendered route returned 500 with Next.js 16.2. Inline
  `prefetch-hints.json` and treat the manifests Next loads with
  `handleMissing` as optional, shim `require-hook` and `node-environment`
  when imported by package path, let `Buffer.prototype.indexOf` accept a
  `Uint8Array`, wrap the `timers/promises.setImmediate` override in a
  try/catch, copy and load `yoga.wasm` for `next/og`, fetch the `next/og`
  fallback font from its `file://` URL, patch the pre-16.2 Yoga
  initialization whatever its minified callback name, and key the caches by
  `OPEN_NEXT_BUILD_ID` (the `deploymentId` when set), the same ID `@opennextjs/aws`
  uses for the generated cache assets folder.

  Also seed the `__fetch` cache and the tag cache manifest under that same ID.
  With a `deploymentId`, they used the real build ID, so the storage ended up
  with two different ID folders and `revalidateTag` did not match the entries
  seeded at build time.

  Also make `performance.timeOrigin` follow `Date.now()` when the runtime value
  is not an epoch time. Next computes the current time as
  `performance.timeOrigin + performance.now()` to check whether an ISR page is
  stale, so with the runtime values pages were never revalidated (the response
  kept `x-nextjs-cache: HIT`) unless `revalidatePath` or `revalidateTag` was called.

## 1.1.5

### Patch Changes

- [#72](https://github.com/aziontech/opennextjs-azion/pull/72) [`ddc0a6b`](https://github.com/aziontech/opennextjs-azion/commit/ddc0a6b00ef4e3387c75461268c2b7ae63e63a2d) Thanks [@jose-filho-azion](https://github.com/jose-filho-azion)! - fix: preserve query params in x-original-url render patch

  Query string was stripped when rebuilding req.url from
  x-original-url, so params like ?version=... never
  reached API routes. Preserve url.search in the header and merge
  the reparsed search params into the query object passed to
  super.render.

## 1.1.4

### Patch Changes

- [#70](https://github.com/aziontech/opennextjs-azion/pull/70) [`f960edb`](https://github.com/aziontech/opennextjs-azion/commit/f960edbed64cd592f54d1c9c206060ba37e6a9dc) Thanks [@jose-filho-azion](https://github.com/jose-filho-azion)! - chore: remove peerDependencies constraint on next to avoid false-positive warnings on supported older versions

## 1.1.3

### Patch Changes

- [#65](https://github.com/aziontech/opennextjs-azion/pull/65) [`e2c663b`](https://github.com/aziontech/opennextjs-azion/commit/e2c663b190ebb8614fdf97aecc91959c7751a553) Thanks [@jose-filho-azion](https://github.com/jose-filho-azion)! - fix: restore original request URL for Next.js render() on the edge runtime
  fix: redirect bare node-fetch imports to the native fetch shim
  refactor: apply middleware rewrite-router patch via patchCodeWithValidations

## 1.1.2

### Patch Changes

- [#53](https://github.com/aziontech/opennextjs-azion/pull/53) [`e1a5f17`](https://github.com/aziontech/opennextjs-azion/commit/e1a5f174f4687c61b1e675ff8915bb59ad7c39f2) Thanks [@jcbsfilho](https://github.com/jcbsfilho)! - fix: add in-memory locking mechanism to prevent concurrent manifest writes in tag cache
  chore: upgrade @opennextjs/aws from 3.8.5 to 3.9.0
  fix: remove temporary AsyncLocalStorage snapshot patches for Next.js 15
  docs: add release workflow documentation with mermaid diagram

## 1.1.1

### Patch Changes

- [#47](https://github.com/aziontech/opennextjs-azion/pull/47) [`8ae3365`](https://github.com/aziontech/opennextjs-azion/commit/8ae33654c0b7d5c7d1b4889a2af79960db8121d3) Thanks [@jcbsfilho](https://github.com/jcbsfilho)! - fix: enforce webpack build by disabling Turbopack support in Next.js 16+

## 1.1.0

### Minor Changes

- [#43](https://github.com/aziontech/opennextjs-azion/pull/43) [`383c82c`](https://github.com/aziontech/opennextjs-azion/commit/383c82c001bf9d8aff284f321a4ab638674fcfd1) Thanks [@jcbsfilho](https://github.com/jcbsfilho)! - feat: add environment variable to bypass interactive prompts during build

## 1.0.1

### Patch Changes

- [#41](https://github.com/aziontech/opennextjs-azion/pull/41) [`19e545e`](https://github.com/aziontech/opennextjs-azion/commit/19e545eeab2acc74dffed44eab40b66777a7062b) Thanks [@jcbsfilho](https://github.com/jcbsfilho)! - fix: runtime worker to correctly pass and control route preloading

## 1.0.0

### Major Changes

- [#38](https://github.com/aziontech/opennextjs-azion/pull/38) [`0a04351`](https://github.com/aziontech/opennextjs-azion/commit/0a043514029550cb6149fe33bd70f67ccee50f84) Thanks [@jcbsfilho](https://github.com/jcbsfilho)! - v1.0.0 - First Major Release (Unstable)

  Initial unstable release of OpenNext.js for Azion

  This marks the first major version of @aziontech/opennextjs-azion, an adapter that enables deployment of Next.js applications to Azion's platform.

## 0.0.13

### Patch Changes

- [#36](https://github.com/aziontech/opennextjs-azion/pull/36) [`db73a36`](https://github.com/aziontech/opennextjs-azion/commit/db73a3662c45e0a227704c57d6a841d014d6f30d) Thanks [@jcbsfilho](https://github.com/jcbsfilho)! - fix: remove the Cache API layer to use only the Storage API

## 0.0.12

### Patch Changes

- [#33](https://github.com/aziontech/opennextjs-azion/pull/33) [`05a6b82`](https://github.com/aziontech/opennextjs-azion/commit/05a6b829294155119f1633329fd4f1488d5d6d9c) Thanks [@jcbsfilho](https://github.com/jcbsfilho)! - clone request before passing to middleware

## 0.0.11

### Patch Changes

- [#31](https://github.com/aziontech/opennextjs-azion/pull/31) [`26ac317`](https://github.com/aziontech/opennextjs-azion/commit/26ac317031167609afe1b73576a938da90b5e914) Thanks [@jcbsfilho](https://github.com/jcbsfilho)! - fix: implement AsyncLocalStorage.snapshot for Next.js 15 compatibility

## 0.0.10

### Patch Changes

- [#29](https://github.com/aziontech/opennextjs-azion/pull/29) [`6fe65bb`](https://github.com/aziontech/opennextjs-azion/commit/6fe65bb1eb972b2536b8c81e576adc6a2835764b) Thanks [@jcbsfilho](https://github.com/jcbsfilho)! - fix: update support to next 15.4.x

## 0.0.9

### Patch Changes

- [#27](https://github.com/aziontech/opennextjs-azion/pull/27) [`2fc2c2a`](https://github.com/aziontech/opennextjs-azion/commit/2fc2c2acc7a0192ee4f9d4620af27991238add65) Thanks [@jcbsfilho](https://github.com/jcbsfilho)! - make assetsDir and cacheDir optional parameters with default values

## 0.0.8

### Patch Changes

- [#25](https://github.com/aziontech/opennextjs-azion/pull/25) [`8ee598f`](https://github.com/aziontech/opennextjs-azion/commit/8ee598f92db1d5347df283bb01d46bbf840ddf68) Thanks [@jcbsfilho](https://github.com/jcbsfilho)! - feat: implement route module patching and cache handler improvements for Next.js 15.x

## 0.0.7

### Patch Changes

- [#23](https://github.com/aziontech/opennextjs-azion/pull/23) [`9d55c81`](https://github.com/aziontech/opennextjs-azion/commit/9d55c81734f68518c9d8c016f52dea6515907848) Thanks [@jotanarciso](https://github.com/jotanarciso)! - expand supported static asset extensions

## 0.0.6

### Patch Changes

- [#17](https://github.com/aziontech/opennextjs-azion/pull/17) [`0748c9b`](https://github.com/aziontech/opennextjs-azion/commit/0748c9bd327fb956a238770a28f6eb9b9b97fe3a) Thanks [@jcbsfilho](https://github.com/jcbsfilho)! - fix: add prettier as a dependency and update pnpm lockfile

## 0.0.5

### Patch Changes

- [#14](https://github.com/aziontech/opennextjs-azion/pull/14) [`8dac56e`](https://github.com/aziontech/opennextjs-azion/commit/8dac56ee3493f84147245c378a67b661a4f6278e) Thanks [@jcbsfilho](https://github.com/jcbsfilho)! - chore: add CLA, Code of Conduct, and update documentation for OpenNext integration

## 0.0.4

### Patch Changes

- [`bb6195d`](https://github.com/aziontech/opennextjs-azion/commit/bb6195d2bd504c1b3f954cfb5537c01bc181bcd8) Thanks [@jcbsfilho](https://github.com/jcbsfilho)! - fix: remove context modification in worker self-reference

## 0.0.3

### Patch Changes

- [`2ed9680`](https://github.com/aziontech/opennextjs-azion/commit/2ed9680a4c27ec01e57bc70441d5c4524f16305e) Thanks [@jcbsfilho](https://github.com/jcbsfilho)! - improvements and the addition of a new example

## 0.0.2

### Patch Changes

- [`7a216c1`](https://github.com/aziontech/opennextjs-azion/commit/7a216c1891c345179c5dc8380b1819e06dcef64b) Thanks [@jcbsfilho](https://github.com/jcbsfilho)! - fix: command populateAssets

## 0.0.1

### Patch Changes

- [#4](https://github.com/aziontech/opennextjs-azion/pull/4) [`d3ff38b`](https://github.com/aziontech/opennextjs-azion/commit/d3ff38bbe9357701342c3c74fb2e3e6e2060040d) Thanks [@jcbsfilho](https://github.com/jcbsfilho)! - first release
