# Dashboard Kaptain UI Backstage

The Kaptain dashboard as a Backstage plugin.


## What It Is

One page for a Backstage app, showing
[dashboard-kaptain-ui-components](https://github.com/kube-kaptain/dashboard-kaptain-ui-components).
The components and their stylesheet are inside the plugin, so it is one
package to install. It asks the app only for React and Backstage's own
packages.

The page:

- reads the dashboard api through Backstage's proxy, with Backstage's fetch,
  so requests carry the signed-in user's credentials
- takes light or dark from Backstage's theme
- fills the window below whatever Backstage puts above it
- keeps what is shown in the address's query, so a view can be linked to

**It has not been run inside a real Backstage app.** It is type-checked
against `@backstage/frontend-plugin-api` 1.0 and `@backstage/core-plugin-api`
1.13, and its page has been run in a browser inside Backstage's API context
with stand-ins for the three APIs it uses.


## Installing It

The plugin is not on npm. The build packs it and puts it, alone, in an image.
Copy it out:

```bash
container=$(docker create ghcr.io/kube-kaptain/dashboard/dashboard-kaptain-ui-backstage:<version> /nothing)
docker cp "${container}:/dashboard-kaptain-ui-backstage.tgz" packages/app/
docker rm "${container}"
```

Add it to the app:

```bash
yarn --cwd packages/app add file:./dashboard-kaptain-ui-backstage.tgz
```

Send the proxy to the api, in `app-config.yaml`:

```yaml
proxy:
  endpoints:
    /dashboard-kaptain:
      target: http://dashboard-kaptain-api.<namespace>.svc
      allowedMethods: [GET]
```

Then, on Backstage's frontend system, the app finds the plugin by itself and
the page is at `/dashboard-kaptain`.

On the earlier frontend system, add the route in `App.tsx`:

```tsx
import { DashboardKaptainLegacyPage } from 'dashboard-kaptain-ui-backstage';

<Route path="/dashboard-kaptain" element={<DashboardKaptainLegacyPage />} />
```


## Dependencies and Their Age

The build is done by
[layerset-node-pnpm-build](https://github.com/kube-kaptain/layerset-node-pnpm-build):
pnpm, in a pinned image, natively, before the image build.

- **Nothing younger than two weeks is used.** The builder image sets pnpm's
  minimum release age, and pnpm checks the lockfile against the registry
  before it installs anything from it.
- **No install scripts are run.**
- **`kaptain-out/node-pnpm-update-lock.bash` writes the lockfile.** Run it
  by hand when `package.json` changes. A build puts it there.

The components are not in the lockfile. The build takes them from their
image, named in `KaptainPM.yaml`.


## Layout

```
src/
  package/
    src/
      Page.tsx           # The page
      plugin.tsx         # For Backstage's frontend system
      legacy.tsx         # For the earlier one
      styles.ts          # Adds the stylesheet to the document
    build.mjs
  docker/Dockerfile
.github/bin/
  test-docker-image.bash # Hook: the image holds the package, and it is whole
```
