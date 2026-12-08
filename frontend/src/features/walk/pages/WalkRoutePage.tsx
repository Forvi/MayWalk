/*
Вёрстка 2027 (designer mayprogulka-html-2027), страница route — конвертация из publicViews без изменения разметки.
Интерактив движка (data-action pub-select-route) не переносится: кнопка рендерит статическое состояние по умолчанию.
*/

import { Link, useParams } from 'react-router-dom';
import type { ReactNode } from 'react';

import { OFFICIAL_LINKS, ROUTE_TONES, type WalkAssetKey, type WalkRoute } from '../data';
import { useWalkCtx, walkHref, type WalkPage } from '../ctx';
import { WalkShell } from '../shell/WalkShell';

/* ─── Helper-функции движка (дословно, перевод в JSX) ─── */

function titleText(value: string, fallback: string): string {
  return (typeof value === 'string' ? value.trim().replace(/[.。]+\s*$/u, '') : '') || fallback;
}

function outside(value: string): string {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function section(content: ReactNode, tone = 'paper', id = ''): ReactNode {
  return (
    <section className={`pub-section pub-tone-${tone}`} id={id || undefined}>
      <div className="pub-inner">{content}</div>
    </section>
  );
}

function heading(name: string, intro = '', route = false): ReactNode {
  return section(
    <div className={route ? 'pub-heading pub-heading--route' : 'pub-heading'}>
      <h1>{name}</h1>
      {intro ? <p>{intro}</p> : null}
    </div>,
    'green',
  );
}

function navigation(label: string, page: WalkPage, id = '', anchor = '', appearance = ''): ReactNode {
  return (
    <Link className={`action pub-action ${appearance}`} to={walkHref(page, id, anchor)}>
      {label}
    </Link>
  );
}

function outsideLink(label: string, url: string): ReactNode {
  const destination = outside(url);
  if (!destination) return null;
  return (
    <a className="pub-link" href={destination} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  );
}

function distance(route: WalkRoute): ReactNode {
  const raw = String(route.distance ?? '').trim();
  const value = raw.replace(/\s*км\s*$/iu, '');
  const tone = ROUTE_TONES[route.id] ?? 'green';
  if (!value) return null;
  return (
    <span className={`pub-distance pub-distance--${tone}`}>
      <strong>{value}</strong>
      <span>км</span>
    </span>
  );
}

function chooseRoute(route: WalkRoute, detail = false, selectedRouteId = ''): ReactNode {
  const selected = selectedRouteId === route.id;
  return (
    <button
      className={`action pub-action${detail ? '' : ' pub-action--outline'}`}
      type="button"
      data-action="pub-select-route"
      data-id={route.id}
      aria-label={`${selected ? 'Перейти в кабинет, выбран маршрут' : 'Выбрать маршрут'} «${route.name}»`}
    >
      {selected ? 'Перейти в кабинет' : 'Выбрать маршрут'}
    </button>
  );
}

function unavailable(title: string, description: string, back: WalkPage, id = '', anchor = ''): ReactNode {
  return (
    <>
      {heading(title, description)}
      {section(navigation('Вернуться', back, id, anchor))}
    </>
  );
}

/* ─── Вьюха routeDetail движка ─── */

export function WalkRoutePage() {
  const { routeId = '' } = useParams();
  const ctx = useWalkCtx('route', routeId);
  const route = ctx.routeById(routeId);
  if (!route) {
    return (
      <WalkShell kind="public" page="route" ctx={ctx}>
        {unavailable('Маршрут не найден', 'Посмотрите доступные дистанции.', 'home', '', 'routes')}
      </WalkShell>
    );
  }
  const eventYear = Number(ctx.state.event.year);
  const oldSeason = Number(route.year) < eventYear;
  const features = Array.isArray(route.features) ? route.features.filter(Boolean) : [];
  const points = Array.isArray(route.points) ? route.points.filter(Boolean) : [];
  // В каталоге дизайнера у маршрутов мог быть imageKey (картинка детали); в текущих данных его нет — ветка пустая.
  const imageKey = (route as Partial<Record<'imageKey', WalkAssetKey>>).imageKey;
  const picture = imageKey ? ctx.asset(imageKey) : '';
  return (
    <WalkShell kind="public" page="route" ctx={ctx}>
      {heading(
        titleText(route.name, 'Маршрут'),
        `${oldSeason ? 'Архив · ' : ''}Сезон ${route.year}`,
        true,
      )}
      {section(
        <div className="pub-route-detail">
          <div>
            {distance(route)}
            <h2>Описание пути</h2>
            <p>{route.description}</p>
            {features.length > 0 ? (
              <>
                <h3>Особенности маршрута</h3>
                <ul className="pub-bullet-list">
                  {features.map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
              </>
            ) : null}
            <div className="pub-actions">
              {chooseRoute(route, true, ctx.state.selectedRouteId)}
              {navigation('Все маршруты', 'home', '', 'routes', 'pub-action--outline')}
            </div>
          </div>
          {picture ? <img src={picture} alt="" className="pub-route-image" /> : null}
        </div>,
        'paper',
      )}
      {points.length > 0 ? section(
        <>
          <h2>Схема маршрута</h2>
          <p className="pub-note">Порядок прохождения контрольных пунктов</p>
          <ol className="pub-route-sequence">
            {points.map((point) => <li key={point}>{point}</li>)}
          </ol>
          <p className="pub-source">{outsideLink('Описание и карты на официальном сайте', route.source || OFFICIAL_LINKS.routes)}</p>
        </>,
        'tint',
      ) : null}
    </WalkShell>
  );
}
