#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Copyright (c) 2025-2026 Kaptain contributors (Fred Cooke)
#
# test-docker-image.bash - postDockerTests hook: check each built image holds
# the package, and that the package holds what a host needs.
#
# The image has nothing in it to run. The package is copied out of a
# container that is made and never started, which is also how a build that
# uses the image gets at it.
#
# Inputs (environment variables):
#   DOCKER_IMAGE_FULL_URI - The image built, without its platform suffix
#   DOCKER_PLATFORM       - The platforms built, comma separated
#   IMAGE_BUILD_COMMAND   - podman or docker (default: docker)
#   OUTPUT_SUB_PATH       - Build output directory (default: kaptain-out)
#
set -euo pipefail

DOCKER_IMAGE_FULL_URI="${DOCKER_IMAGE_FULL_URI:?DOCKER_IMAGE_FULL_URI is required}"
DOCKER_PLATFORM="${DOCKER_PLATFORM:?DOCKER_PLATFORM is required}"
IMAGE_BUILD_COMMAND="${IMAGE_BUILD_COMMAND:-docker}"
OUTPUT_SUB_PATH="${OUTPUT_SUB_PATH:-kaptain-out}"

PACKAGE_FILE="dashboard-kaptain-ui-backstage.tgz"

fail() {
  echo "FAILED: $1" >&2
  exit 1
}

IFS=',' read -r -a platforms <<< "${DOCKER_PLATFORM}"

for platform in "${platforms[@]}"; do
  suffix="${platform//\//-}"
  image="${DOCKER_IMAGE_FULL_URI}-${suffix}"
  work_dir="${OUTPUT_SUB_PATH}/test-docker-image/${suffix}"
  mkdir -p "${work_dir}"

  echo "--- ${image}"
  # The image has no command of its own, and create wants one named
  container=$("${IMAGE_BUILD_COMMAND}" create --platform "${platform}" "${image}" /nothing)
  "${IMAGE_BUILD_COMMAND}" cp "${container}:/${PACKAGE_FILE}" "${work_dir}/${PACKAGE_FILE}"
  "${IMAGE_BUILD_COMMAND}" rm "${container}" > /dev/null

  listing=$(tar -tzf "${work_dir}/${PACKAGE_FILE}")
  for wanted in package/package.json package/dist/index.js package/dist/types/index.d.ts; do
    grep -qx "${wanted}" <<< "${listing}" || fail "${wanted} is not in the package of ${image}"
  done
  # Nothing but the built package belongs in it
  if grep -q -e '^package/src/' -e '^package/test/' -e 'node_modules' <<< "${listing}"; then
    fail "the package of ${image} holds more than what was built"
  fi

  # The dashboard's components are published nowhere an app could install
  # them from, so the plugin must carry them, and their stylesheet, inside
  # itself. What it may still ask the app for is React and Backstage.
  module="${work_dir}/index.js"
  tar -xzOf "${work_dir}/${PACKAGE_FILE}" package/dist/index.js > "${module}"
  if grep -q -E '^import .* from "dashboard-kaptain-ui-components' "${module}"; then
    fail "the plugin in ${image} asks the app for the dashboard's components"
  fi
  strays=$(grep -E '^import .* from "' "${module}" | sed -E 's/.* from "([^"]+)".*/\1/' | sort -u \
    | grep -v -E '^(react|react/jsx-runtime|react-dom|react-router-dom|@backstage/[a-z-]+)$' || true)
  [[ -z "${strays}" ]] || fail "the plugin in ${image} asks the app for more than React and Backstage: ${strays}"
  grep -q '\.dk-root' "${module}" || fail "the plugin in ${image} does not carry the dashboard's stylesheet"
  echo "  package holds its module and types, with the components and stylesheet inside"
done

echo "Image tests passed"
