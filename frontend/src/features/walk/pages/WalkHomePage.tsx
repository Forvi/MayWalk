/*
Вёрстка 2027 (designer mayprogulka-html-2027), страница home — конвертация из publicViews без изменения разметки.
Интерактив движка (data-action pub-select-route, mount с таймером data-pub-timer) не переносится.
*/

import { Fragment, useEffect } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

import {
  FAQ_QUESTIONS,
  HISTORIC_SPONSORS,
  INFO_PAGES,
  OFFICIAL_LINKS,
  PREPARATION,
  ROUTE_TONES,
  type WalkAssetKey,
  type WalkRoute,
  type WalkState,
} from '../data';
import { useWalkCtx, walkHref, type WalkPage } from '../ctx';
import { WalkShell } from '../shell/WalkShell';

/* ─── Helper-функции движка (дословно, перевод в JSX) ─── */

type WalkEvent = WalkState['event'];
type ParsedDate = { date: Date; timed: boolean };

const START_TIME = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Yekaterinburg',
});
const START_DATE = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'long', timeZone: 'Asia/Yekaterinburg',
});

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

function parseDate(value: string): ParsedDate | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  const input = value.trim();
  const dayOnly = /^\d{4}-\d{2}-\d{2}$/.test(input);
  const localDateTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(input);
  const isoDateTime = /^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:?\d{2})$/i.test(input);
  if (!dayOnly && !localDateTime && !isoDateTime) return null;
  const calendarDay = input.slice(0, 10);
  const calendarCheck = new Date(calendarDay + 'T12:00:00Z');
  if (Number.isNaN(calendarCheck.getTime()) || !calendarCheck.toISOString().startsWith(calendarDay)) return null;
  const normalized = dayOnly ? input + 'T12:00:00+05:00' : localDateTime ? input + '+05:00' : input;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return null;
  return { date, timed: !dayOnly };
}

function section(content: ReactNode, tone = 'paper', id = ''): ReactNode {
  return (
    <section className={`pub-section pub-tone-${tone}`} id={id || undefined}>
      <div className="pub-inner">{content}</div>
    </section>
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

function dateAndPlace(event: WalkEvent, date: ParsedDate | null): ReactNode {
  const place = String(event.place ?? '').trim();
  const note = typeof event.disclaimer === 'string' ? event.disclaimer.trim() : '';
  const annotation = note ? <p>{note}</p> : null;
  if (!date && !place) {
    return (
      <>
        <p>Дату и место старта объявят перед прогулкой.</p>
        {annotation}
      </>
    );
  }
  return (
    <>
      <p>
        {date ? (
          <time dateTime={event.date}>{(date.timed ? START_TIME : START_DATE).format(date.date)}</time>
        ) : (
          'Дату старта объявят позднее.'
        )}
      </p>
      <p>{place || 'Место старта объявят позднее.'}</p>
      {annotation}
    </>
  );
}

function hero(event: WalkEvent, date: ParsedDate | null, asset: (key: WalkAssetKey) => string): ReactNode {
  const title = titleText(event.title, 'Майская прогулка');
  const art = asset('hiker');
  return section(
    <>
      <div className={art ? 'pub-hero' : 'pub-hero pub-hero--without-art'}>
        <div className="pub-hero-copy">
          <h1>{title === 'Майская прогулка' ? <>Майская<br />прогулка</> : title}</h1>
          <p className="pub-hero-intro">Пешая прогулка по Екатеринбургу и окрестностям</p>
          <p className="pub-season">Сезон {event.year}</p>
          <div className="pub-event-facts">{dateAndPlace(event, date)}</div>
          {navigation('Принять участие', 'cabinet', '', '', 'pub-action--white')}
        </div>
        {art ? <img className="pub-hero-art" src={art} alt="" width={343} height={372} fetchPriority="high" /> : null}
      </div>
    </>,
    'green',
  );
}

function remaining(target: number, now: number): number[] {
  const seconds = Math.max(0, Math.ceil((target - now) / 1000));
  return [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];
}

function countdown(date: ParsedDate | null): ReactNode {
  const target = date?.timed ? date.date.getTime() : null;
  const now = Date.now();
  const values = target === null ? ['—', '—', '—', '—'] : remaining(target, now);
  const labels = ['Дни', 'Часы', 'Минуты', 'Секунды'];
  const status = target === null ? 'Отсчёт начнётся после объявления даты и времени.'
    : target <= now ? 'Отсчёт завершён.' : 'До начала прогулки в Екатеринбурге';
  return section(
    <>
      <h2>Отсчёт до старта</h2>
      {/* TODO: интерактив позже — mount() движка обновлял data-pub-timer/data-pub-count каждую секунду */}
      <p className="pub-note" data-pub-timer-status="">{status}</p>
      <dl
        className="pub-metrics pub-countdown"
        aria-hidden={target === null || undefined}
        data-pub-timer={target === null ? undefined : target}
      >
        {labels.map((label, index) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd data-pub-count="">{values[index]}</dd>
          </div>
        ))}
      </dl>
    </>,
    'tint',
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

function routeCard(route: WalkRoute, selectedRouteId = ''): ReactNode {
  const name = titleText(route.name, 'Маршрут');
  return (
    <article className="pub-route-card">
      {distance(route)}
      <div className="pub-route-copy">
        <h3>{name}</h3>
        <p className="pub-route-year">Сезон {route.year}</p>
        <p>{route.description}</p>
      </div>
      <div className="pub-actions">
        <Link
          className="action pub-action pub-action--white pub-route-card-link"
          to={walkHref('route', route.id)}
          aria-label={`Описание маршрута «${name}»`}
        >
          Описание маршрута
        </Link>
        {chooseRoute(route, false, selectedRouteId)}
      </div>
    </article>
  );
}

function routeCatalogue(event: WalkEvent, routes: WalkRoute[], archiveOnly = false, selectedRouteId = ''): ReactNode {
  const current = routes.filter((route) => Number(route.year) === Number(event.year));
  const past = routes.filter((route) => Number(route.year) < Number(event.year));
  if (archiveOnly) {
    return section(
      <>
        <h2>Маршруты прошлых сезонов</h2>
        <div className="pub-routes">{past.map((route) => <Fragment key={route.id}>{routeCard(route, selectedRouteId)}</Fragment>)}</div>
      </>,
      'tint',
      'routes',
    );
  }
  const upcoming = current.length ? (
    <>
      <h2>Маршруты сезона {event.year}</h2>
      <div className="pub-routes">{current.map((route) => <Fragment key={route.id}>{routeCard(route, selectedRouteId)}</Fragment>)}</div>
    </>
  ) : (
    <>
      <h2>Маршруты</h2>
      <p className="pub-note">Дистанции и карты сезона {event.year} появятся после утверждения маршрутов.</p>
    </>
  );
  return section(
    <>
      {upcoming}
      {past.length > 0 ? (
        <div className="pub-archive-sample">
          <h2>Маршруты прошлых сезонов</h2>
          <div className="pub-routes">{past.map((route) => <Fragment key={route.id}>{routeCard(route, selectedRouteId)}</Fragment>)}</div>
        </div>
      ) : null}
    </>,
    'tint',
    'routes',
  );
}

function schedule(rows: ReadonlyArray<string | { label?: string; time?: string }>, headingLabel = 'Тайминг мероприятия'): ReactNode {
  const entries = (Array.isArray(rows) ? rows : []).flatMap((row) => {
    if (typeof row === 'string' && row.trim()) return [{ label: row.trim(), time: '' }];
    if (row && typeof row === 'object' && typeof row.label === 'string' && row.label.trim()) {
      return [{ label: row.label.trim(), time: String(row.time ?? '').trim() }];
    }
    return [];
  });
  return (
    <>
      <h2>{headingLabel}</h2>
      {entries.length > 0 ? (
        <ul className="pub-schedule">
          {entries.map((item, index) => (
            <li key={index}>
              {item.time ? <strong>{item.time}</strong> : null}
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="pub-note">Интервалы старта по дистанциям и время работы финиша опубликуют вместе с программой прогулки.</p>
      )}
    </>
  );
}

function infoList(pairs: Array<[string, string]>): ReactNode {
  return (
    <div className="pub-read-list">
      {pairs.map(([label, detail]) => (
        <article key={label}>
          <h3>{label}</h3>
          <p>{detail}</p>
        </article>
      ))}
    </div>
  );
}

function infoDirectory(onHome = false): ReactNode {
  return section(
    <>
      {onHome ? <h2>О прогулке</h2> : null}
      <ul className="pub-info-list">
        {INFO_PAGES.map(([id, name, detail]) => (
          <li key={id}>
            <Link className="pub-info-link" to={walkHref('info', id)}>
              <strong>{name}</strong>
              <span>{detail}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>,
    'tint',
    'about',
  );
}

function faq(all = false): ReactNode {
  const entries = all ? FAQ_QUESTIONS : FAQ_QUESTIONS.slice(0, 3);
  return (
    <div className="pub-faq">
      {entries.map(([question, answer], index) => (
        <details key={question} open={index === 0 || undefined}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  );
}

function sponsorItem(
  item: string | { name: string; url?: string; assetKey?: WalkAssetKey },
  asset: (key: WalkAssetKey) => string,
): ReactNode {
  const sponsor = typeof item === 'string' ? { name: item } : item;
  if (!sponsor || typeof sponsor.name !== 'string' || !sponsor.name.trim()) return null;
  const url = outside(sponsor.url ?? '');
  const image = sponsor.assetKey ? asset(sponsor.assetKey) : '';
  const content = (
    <>
      {image ? <img src={image} alt="" loading="lazy" /> : null}
      <span>{sponsor.name.trim()}</span>
    </>
  );
  return (
    <li>
      {url ? (
        <a className="pub-partner-link" href={url} target="_blank" rel="noopener noreferrer">{content}</a>
      ) : (
        <div className="pub-partner-link">{content}</div>
      )}
    </li>
  );
}

function sponsors(event: WalkEvent, asset: (key: WalkAssetKey) => string): ReactNode {
  const current = Array.isArray(event.sponsors)
    ? event.sponsors
        .map((item) => sponsorItem(item, asset))
        .filter((node): node is ReactElement => node !== null)
    : [];
  return section(
    <>
      <h2>Партнёры прогулки</h2>
      {current.length > 0 ? (
        <ul className="pub-partners">{current.map((node, index) => <Fragment key={index}>{node}</Fragment>)}</ul>
      ) : (
        <>
          <p className="pub-note">Партнёров сезона {event.year} объявят отдельно.</p>
          <h3 className="pub-group-title">Партнёры сезона 2026</h3>
          <ul className="pub-partners">{HISTORIC_SPONSORS.map((item) => sponsorItem(item, asset))}</ul>
        </>
      )}
    </>,
    'paper',
    'partners',
  );
}

function statsBlock(standalone = false): ReactNode {
  const Tag = standalone ? 'h1' : 'h2';
  return section(
    <>
      <div className="pub-stats-heading">
        <Tag>Прогулка в цифрах</Tag>
        <p className="pub-note">Сезон 2025</p>
      </div>
      <dl className="pub-metrics pub-metrics--history">
        <div><dt>Участников</dt><dd>15&#8239;242</dd></div>
        <div><dt>Маршрутов</dt><dd>4</dd></div>
        <div className="pub-range-metric"><dt>Длины дистанций</dt><dd>14–50&nbsp;<small>км</small></dd></div>
      </dl>
      <p className="pub-source">{outsideLink('Архив результатов «Майской прогулки»', OFFICIAL_LINKS.archive)}</p>
    </>,
    'tint',
    'stats',
  );
}

/* ─── Вьюха home движка ─── */

export function WalkHomePage() {
  const ctx = useWalkCtx('home');
  const event = ctx.state.event;
  const date = parseDate(event.date);
  const location = useLocation();

  // переход на главную по ссылке-якорю (/#routes, /#about, /#stats) — плавный скролл
  useEffect(() => {
    const anchor = location.hash.slice(1);
    if (!anchor) return;
    requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' }));
  }, [location.hash]);

  return (
    <WalkShell kind="public" page="home" stick ctx={ctx}>
      {hero(event, date, ctx.asset)}
      {countdown(date)}
      {routeCatalogue(event, ctx.routes, false, ctx.state.selectedRouteId)}
      {section(schedule(event.schedule), 'paper', 'schedule')}
      {section(
        <>
          <h2>Как проходит прогулка</h2>
          {infoList(PREPARATION)}
          <div className="pub-actions">
            {navigation('Оформить участие', 'cabinet')}
            {navigation('Памятка участнику', 'info', 'participants', '', 'pub-action--outline')}
          </div>
        </>,
        'paper',
      )}
      {statsBlock(false)}
      {infoDirectory(true)}
      {sponsors(event, ctx.asset)}
      {section(
        <>
          <h2>Частые вопросы</h2>
          {faq(false)}
          <div className="pub-actions">
            {navigation('Все вопросы', 'info', 'faq', '', 'pub-action--outline')}
          </div>
        </>,
        'tint',
        'faq',
      )}
    </WalkShell>
  );
}
