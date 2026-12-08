import { useMemo } from 'react';

import {
  ASSETS,
  ROUTE_CATALOG,
  makeWalkState,
  routeTotals,
  type WalkAssetKey,
  type WalkRoute,
  type WalkState,
} from './data';
import { barcodeSvg } from './barcode';

/**
 * Контекст страниц 2027 — React-аналог ctx движка дизайнера (context()):
 * маршрут, состояние-образцы, href → пути React Router, ресурсы, счётчики.
 * Вёрстка страниц получает его пропсом; интерактив движка (update/go/store)
 * не переносится — вёрстка статична, функционал подключается позже.
 */

export type WalkPage =
  | 'home' | 'route' | 'info'
  | 'cabinet' | 'questionnaire' | 'history' | 'payment' | 'print'
  | 'organizer' | 'checkpoint' | 'paper' | 'match' | 'numbers' | 'progress' | 'admin';

export type WalkKind = 'public' | 'staff';

export type WalkRouteInfo = { page: WalkPage; id: string; anchor: string };

const PATHS: Record<WalkPage, string> = {
  home: '/',
  route: '/routes',
  info: '/info',
  cabinet: '/cabinet',
  questionnaire: '/cabinet/anketa',
  payment: '/cabinet/oplata',
  history: '/cabinet/istoriya',
  print: '/cabinet/pechat',
  organizer: '/staff/organizer',
  checkpoint: '/staff/checkpoint',
  paper: '/staff/paper',
  match: '/staff/match',
  numbers: '/staff/numbers',
  progress: '/staff/progress',
  admin: '/staff/admin',
};

/** href движка дизайнера → путь React Router (id — сегмент, anchor — hash). */
export function walkHref(page: WalkPage, id = '', anchor = ''): string {
  const base = PATHS[page];
  if (page === 'home') return anchor ? `/#${anchor}` : '/';
  return `${base}${id ? '/' + encodeURIComponent(id) : ''}${anchor ? `#${anchor}` : ''}`;
}

export type WalkCtx = {
  route: WalkRouteInfo;
  state: WalkState;
  href: typeof walkHref;
  asset: (key: WalkAssetKey) => string;
  routes: WalkRoute[];
  routeById: (id: string) => WalkRoute | undefined;
  totals: (routeId?: string) => ReturnType<typeof routeTotals>;
  fmt: (value: number) => string;
  barcode: (value: string) => string;
};

export function useWalkCtx(page: WalkPage, id = ''): WalkCtx {
  const kind = PATHS[page]?.startsWith('/staff') ? 'staff' : 'public';
  const state = useMemo(() => makeWalkState(kind), [kind]);
  return useMemo(
    () => ({
      route: { page, id, anchor: '' },
      state,
      href: walkHref,
      asset: (key: WalkAssetKey) => ASSETS[key] ?? '',
      routes: ROUTE_CATALOG,
      routeById: (rid: string) => ROUTE_CATALOG.find((route) => route.id === rid),
      totals: (routeId = '') => routeTotals(state.participants, routeId),
      fmt: (value: number) => new Intl.NumberFormat('ru-RU').format(value),
      barcode: barcodeSvg,
    }),
    [page, id, state],
  );
}
