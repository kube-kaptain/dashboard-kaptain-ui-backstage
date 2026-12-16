// SPDX-License-Identifier: MIT
// Copyright (c) 2025-2026 Kaptain contributors (Fred Cooke)
//
// What the dashboard shows, kept in the query of the Backstage page's
// address, so that a view can be linked to. The path is Backstage's.
//
//   ?tab=pipeline:<id>&at=<time>&strategy=<id>&view=<mode>&sort=<key>&filter=<text>

import { viewFromQuery, viewToQuery } from 'dashboard-kaptain-ui-components';
import type { View } from 'dashboard-kaptain-ui-components';

export function viewFromSearch(search: string): Partial<View> {
  const view = viewFromQuery(search);
  const tab = new URLSearchParams(search).get('tab');
  if (tab && /^(pipeline|environment):.+/.test(tab)) view.tab = tab;
  return view;
}

export function searchForView(view: View): string {
  const parts: string[] = [];
  if (view.tab) parts.push('tab=' + encodeURIComponent(view.tab));
  const rest = viewToQuery(view);
  if (rest) parts.push(rest);
  return parts.length > 0 ? '?' + parts.join('&') : '';
}
