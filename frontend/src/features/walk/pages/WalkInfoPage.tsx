/*
Вёрстка 2027 (designer mayprogulka-html-2027), страница info — конвертация из publicViews (вьюха information) без изменения разметки.
*/

import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';

import {
  FAQ_QUESTIONS,
  INFO_PAGES,
  OFFICIAL_LINKS,
  ORGANIZER_EMAIL,
  PREPARATION,
  ROUTE_TONES,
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

function unavailable(title: string, description: string, back: WalkPage, id = '', anchor = ''): ReactNode {
  return (
    <>
      {heading(title, description)}
      {section(navigation('Вернуться', back, id, anchor))}
    </>
  );
}

/* pageOverride движка: замещающий текст из event.pages[id].
   В данных замещаемые страницы — строки (объектная форма {title, text} движка не используется). */
function pageOverride(event: WalkEvent, id: string): { title: string; paragraphs: ReactNode[] } {
  const fields = event.pages?.[id];
  const copy = typeof fields === 'string' ? fields : '';
  const paragraphs = copy
    ? copy
        .split(/\r?\n+/)
        .map((item) => item.trim())
        .filter(Boolean)
        .map((item, index) => <p key={index}>{item}</p>)
    : [];
  return { title: '', paragraphs };
}

/* ─── Вьюха information движка ─── */

export function WalkInfoPage() {
  const { infoId } = useParams();
  const id = infoId || 'about';
  const ctx = useWalkCtx('info', id);
  const event = ctx.state.event;
  const { title, paragraphs } = pageOverride(event, id);
  const header = (name: string, intro = '') => heading(title || name, intro);
  const content = (defaultBody: ReactNode, tone = 'paper') =>
    section(<div className="pub-prose">{paragraphs.length > 0 ? paragraphs : defaultBody}</div>, tone);
  const actions = (links: ReactNode[]) => section(<div className="pub-actions">{links}</div>, 'tint');
  const cabinet = () => navigation('Принять участие', 'cabinet');

  let view: ReactNode;
  switch (id) {
    case 'participants':
      view = (
        <>
          {header('Участникам', 'Выберите подходящую дистанцию и проходите её в своём темпе.')}
          {content(<><h2>Как проходит прогулка</h2>{infoList(PREPARATION)}</>)}
          {actions([
            cabinet(),
            navigation('Посмотреть маршруты', 'home', '', 'routes', 'pub-action--outline'),
          ])}
        </>
      );
      break;
    case 'start':
      view = (
        <>
          {header('Место старта')}
          {content(
            <>
              <div className="pub-event-facts">{dateAndPlace(event, parseDate(event.date))}</div>
              {schedule(event.schedule, 'Программа старта')}
            </>,
          )}
          {actions([navigation('Выдача карт', 'info', 'map-pickup')])}
        </>
      );
      break;
    case 'map-pickup':
      view = (
        <>
          {header('Выдача карт', 'Карта маршрута нужна для ориентирования и отметок на дистанции.')}
          {content(infoList([
            ['На старте', 'Обменяйте подписанную анкету на бумажную карту выбранного маршрута.'],
            ['Предварительная выдача', 'Адреса, даты и часы выдачи опубликуют перед мероприятием.'],
            ['Что взять', 'Возьмите подписанную анкету. Сведения об оплате можно проверить в своём кабинете.'],
          ]))}
          {actions([
            navigation('Место старта', 'info', 'start'),
            navigation('Открыть кабинет', 'cabinet', '', '', 'pub-action--outline'),
          ])}
        </>
      );
      break;
    case 'fees':
      view = (
        <>
          {header('Об оплате участия', 'Стартовый взнос можно оформить через личный кабинет после заполнения анкеты.')}
          {content(
            <>
              <h2>Стартовые взносы</h2>
              <dl className="pub-definition-list">
                <div><dt>При регистрации заранее</dt><dd>Размер взноса опубликуют перед стартом</dd></div>
                <div><dt>В день прогулки</dt><dd>Размер взноса опубликуют перед стартом</dd></div>
              </dl>
              <h2>Реквизиты</h2>
              <p>Реквизиты и условия перевода появятся вместе с утверждёнными взносами.</p>
            </>,
          )}
          {actions([
            navigation('Открыть кабинет', 'cabinet'),
            navigation('Договор-оферта', 'info', 'offer', '', 'pub-action--outline'),
          ])}
        </>
      );
      break;
    case 'fire-safety':
      view = (
        <>
          {header('Пожарная безопасность в лесу', 'Правила для участников лесных дистанций.')}
          {content(
            <>
              <h2>Поведение на маршруте</h2>
              <ul className="pub-bullet-list">
                <li>Избегайте открытого огня и не оставляйте в лесу спички, окурки, бутылки или осколки стекла.</li>
                <li>Если заметили дым или огонь, сообщите экстренным службам о возгорании и укажите место.</li>
              </ul>
              <p>{outsideLink('Правила на официальном сайте', OFFICIAL_LINKS.safety)}</p>
            </>,
          )}
        </>
      );
      break;
    case 'faq':
      view = (
        <>
          {header('Частые вопросы', 'Регистрация, оплата и подготовка к маршруту.')}
          {content(faq(true))}
          {actions([navigation('Связаться с организаторами', 'info', 'organizers'), cabinet()])}
        </>
      );
      break;
    case 'tips':
      view = (
        <>
          {header('Советы в дорогу', 'Что взять с собой и проверить перед выходом.')}
          {content(
            <>
              {infoList([
                ['Одежда и обувь', 'Наденьте удобную обувь и одежду по погоде. Возьмите дождевик и головной убор.'],
                ['Вода и перекус', 'Возьмите запас питьевой воды и лёгкий перекус для выбранной дистанции.'],
                ['Маршрут и документы', 'Проверьте время старта, сохраните описание маршрута и возьмите подписанную анкету.'],
              ])}
              <p>{outsideLink('Памятки на официальном сайте', OFFICIAL_LINKS.tips)}</p>
            </>,
          )}
        </>
      );
      break;
    case 'organizers':
      view = (
        <>
          {header('Организаторы', '«Майскую прогулку» организуют УрФУ и Федерация спортивного туризма Свердловской области.')}
          {content(
            <>
              <h2>Контакты</h2>
              <p><a className="pub-link" href={`mailto:${ORGANIZER_EMAIL}`}>{ORGANIZER_EMAIL}</a></p>
              <p>{outsideLink('Сообщество ВКонтакте', OFFICIAL_LINKS.vk)}</p>
              <p>{outsideLink('Организации и партнёры', OFFICIAL_LINKS.organizers)}</p>
            </>,
          )}
        </>
      );
      break;
    case 'insurance':
      view = (
        <>
          {header('Страхование участников')}
          {content(<p>Условия сезона {event.year} и контакты страховщика будут опубликованы перед стартом.</p>)}
          {actions([navigation('Контакты организаторов', 'info', 'organizers')])}
        </>
      );
      break;
    case 'privacy':
      view = (
        <>
          {header('Политика обработки персональных данных')}
          {content(
            <>
              <p>Порядок обработки данных и права участников изложены в официальной политике.</p>
              <p>{outsideLink('Читать опубликованный документ', OFFICIAL_LINKS.privacy)}</p>
            </>,
          )}
        </>
      );
      break;
    case 'offer':
      view = (
        <>
          {header('Договор-оферта')}
          {content(
            <>
              <p>Условия участия и оплаты изложены в договоре организаторов.</p>
              <p>{outsideLink('Читать договор-оферту', OFFICIAL_LINKS.offer)}</p>
            </>,
          )}
        </>
      );
      break;
    case 'archive':
      view = (
        <>
          {header('Архив прогулки', 'Маршруты, даты и итоги прошлых сезонов.')}
          {statsBlock(false)}
          {routeCatalogue(event, ctx.routes, true, ctx.state.selectedRouteId)}
          {content(<p>{outsideLink('Официальный архив по годам', OFFICIAL_LINKS.archive)}</p>)}
        </>
      );
      break;
    case 'about':
      view = (
        <>
          {header('О прогулке', 'Подготовьтесь к маршруту и узнайте, как проходит участие.')}
          {infoDirectory(false)}
        </>
      );
      break;
    default:
      view = unavailable('Страница не найдена', 'Выберите нужный раздел на главной.', 'home');
  }

  return <WalkShell kind="public" page="info" ctx={ctx}>{view}</WalkShell>;
}
