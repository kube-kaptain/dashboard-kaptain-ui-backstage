// SPDX-License-Identifier: MIT
// Copyright (c) 2025-2026 Kaptain contributors (Fred Cooke)
//
// The dashboard's stylesheet, carried inside the plugin and added to the
// document when the page is first shown. That way the plugin is one module
// and asks nothing of whatever bundles the Backstage app.
//
// Every rule in it is under the dashboard's own root class, so it does not
// touch the rest of Backstage.

import styles from 'dashboard-kaptain-ui-components/style.css';

const MARK = 'data-dashboard-kaptain';

export function addStyles(): void {
  if (typeof document === 'undefined' || document.head.querySelector('style[' + MARK + ']')) return;
  const element = document.createElement('style');
  element.setAttribute(MARK, '');
  element.textContent = styles;
  document.head.appendChild(element);
}
