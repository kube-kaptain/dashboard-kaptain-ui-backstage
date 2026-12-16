# SPDX-License-Identifier: MIT
# Copyright (c) 2025-2026 Kaptain contributors (Fred Cooke)
#
# The plugin as an npm package, and nothing else. The image is how the
# package is versioned and handed on: whoever builds a Backstage app copies
# the package out and never runs the image.
#
# The package is built before this, by the preDockerPrepare hook, which puts
# it in the build context.

FROM scratch

COPY dashboard-kaptain-ui-backstage.tgz /dashboard-kaptain-ui-backstage.tgz
