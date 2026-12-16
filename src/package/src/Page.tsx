// SPDX-License-Identifier: MIT
// Copyright (c) 2025-2026 Kaptain contributors (Fred Cooke)
//
// The dashboard as a Backstage page.
//
// It reads the dashboard api through Backstage's own proxy, at the path
// below, with Backstage's own fetch, so that requests carry the signed-in
// user's credentials and nothing has to be opened up to browsers directly.
// It takes its light or dark look from Backstage's theme.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { appThemeApiRef, discoveryApiRef, fetchApiRef, useApi } from '@backstage/core-plugin-api';
import { Dashboard } from 'dashboard-kaptain-ui-components';
import type { Fetch, View } from 'dashboard-kaptain-ui-components';
import { searchForView, viewFromSearch } from './address';
import { addStyles } from './styles';

// Where the Backstage proxy is expected to pass requests on to the dashboard
// api: proxy.endpoints./dashboard-kaptain in the app's config.
export const PROXY_PATH = '/dashboard-kaptain';

function systemPrefersDark(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

// Light or dark, as Backstage has it: the theme chosen there, or the
// system's setting where none has been.
function useBackstageTheme(): 'light' | 'dark' {
  const themes = useApi(appThemeApiRef);
  const [chosen, setChosen] = useState<string | undefined>(() => themes.getActiveThemeId());
  const [systemDark, setSystemDark] = useState<boolean>(systemPrefersDark);

  useEffect(() => {
    const subscription = themes.activeThemeId$().subscribe((id) => setChosen(id));
    return () => subscription.unsubscribe();
  }, [themes]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const changed = () => setSystemDark(query.matches);
    query.addEventListener('change', changed);
    return () => query.removeEventListener('change', changed);
  }, []);

  const theme = themes.getInstalledThemes().filter((candidate) => candidate.id === chosen)[0];
  if (theme) return theme.variant;
  return systemDark ? 'dark' : 'light';
}

// The height left in the window below wherever the page starts, so the
// dashboard fills it whatever Backstage puts above.
function useHeightBelow(): [(element: HTMLDivElement | null) => void, number] {
  const frame = useRef<HTMLDivElement | null>(null);
  const [height, setHeight] = useState(600);

  const measure = useCallback(() => {
    if (!frame.current) return;
    const top = frame.current.getBoundingClientRect().top + window.scrollY;
    setHeight(Math.max(480, Math.floor(window.innerHeight - top)));
  }, []);

  useEffect(() => {
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  const attach = useCallback(
    (element: HTMLDivElement | null) => {
      frame.current = element;
      measure();
    },
    [measure],
  );
  return [attach, height];
}

function follow(view: View): void {
  const address = window.location.pathname + searchForView(view) + window.location.hash;
  if (address !== window.location.pathname + window.location.search + window.location.hash) {
    // Backstage's router keeps its own notes in the history entry: they stay.
    window.history.replaceState(window.history.state, '', address);
  }
}

export function DashboardKaptainPage() {
  const discovery = useApi(discoveryApiRef);
  const fetchApi = useApi(fetchApiRef);
  const theme = useBackstageTheme();
  const [attach, height] = useHeightBelow();
  const [base, setBase] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  useLayoutEffect(addStyles, []);

  useEffect(() => {
    let current = true;
    discovery.getBaseUrl('proxy').then(
      (url) => {
        if (current) setBase(url.replace(/\/+$/, '') + PROXY_PATH);
      },
      (error) => {
        if (current) setFailure(error instanceof Error ? error.message : String(error));
      },
    );
    return () => {
      current = false;
    };
  }, [discovery]);

  const request = useCallback<Fetch>((input, init) => fetchApi.fetch(input, init), [fetchApi]);
  const [initialView] = useState(() => viewFromSearch(window.location.search));

  return (
    <div ref={attach} style={{ height, minHeight: 480 }}>
      {base !== null ? (
        <Dashboard apiBaseUrl={base} fetch={request} theme={theme} initialView={initialView} onViewChange={follow} />
      ) : failure !== null ? (
        <p role="alert" style={{ padding: 24 }}>
          The address of the Backstage proxy could not be found: {failure}
        </p>
      ) : null}
    </div>
  );
}
