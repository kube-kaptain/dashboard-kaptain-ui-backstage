// SPDX-License-Identifier: MIT
// Copyright (c) 2025-2026 Kaptain contributors (Fred Cooke)
//
// The Kaptain dashboard as a Backstage plugin.
//
// The default export is the plugin for Backstage's frontend system, which an
// app finds by itself once the package is installed. The named exports are
// for an app on the earlier system, and for one that wants to place the page
// itself.

export { dashboardKaptainPlugin as default, dashboardKaptainPlugin, rootRouteRef } from './plugin';
export { DashboardKaptainLegacyPage, dashboardKaptainLegacyPlugin, legacyRootRouteRef } from './legacy';
export { DashboardKaptainPage, PROXY_PATH } from './Page';
