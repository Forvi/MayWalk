/**
 * Вёрстка 2027 (designer mayprogulka-html-2027), страница organizer —
 * конвертация из staffViews без изменения разметки.
 */

import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { useWalkCtx, walkHref, type WalkCtx, type WalkPage } from '../../ctx';
import type { WalkParticipant } from '../../data';
import { WalkIcon } from '../../icons';
import { WalkShell } from '../../shell/WalkShell';

const PRIMARY_NAV: Array<[WalkPage, string, string]> = [
  ['numbers', 'hash', 'Номера'],
  ['checkpoint', 'scan', 'Отметки КП'],
  ['progress', 'chart', 'Прогресс'],
  ['admin', 'users', 'Все анкеты'],
];

const SECONDARY_NAV: Array<[WalkPage, string, string]> = [
  ['organizer', 'dashboard', 'Сводка'],
  ['paper', 'form', 'Ввод анкет'],
  ['match', 'map', 'Анкета и карта'],
];

/** points движка staffViews. */
const POINTS: Array<[string, string]> = [
  ['start', 'Старт'],
  ...Array.from({ length: 8 }, (_, index) => [`cp${index + 1}`, `КП ${index + 1}`] as [string, string]),
  ['finish', 'Финиш'],
];

/** filters движка — статичное состояние по умолчанию. */
const FILTERS: { route: string; point: string } = { route: '', point: '' };

const mark = (person: WalkParticipant, point: string) => person.marks?.find((entry) => entry.point === point);
const formatted = (value: number) => Number(value).toLocaleString('ru-RU');

function routeOptions(ctx: WalkCtx, first = 'Выберите маршрут'): Array<[string, string]> {
  return [['', first], ...ctx.routes.map((route) => [route.id, route.name] as [string, string])];
}

function StaffNav({ ctx, items }: { ctx: WalkCtx; items: Array<[WalkPage, string, string]> }) {
  return (
    <>
      {items.map(([page, icon, label]) => {
        const current = page === ctx.route.page;
        return (
          <Link key={page} className="staff-nav-item" aria-current={current ? 'page' : undefined} to={walkHref(page)}>
            <span className="staff-nav-icon" aria-hidden="true">
              <WalkIcon name={icon} />
            </span>
            <span>{label}</span>
          </Link>
        );
      })}
    </>
  );
}

/** shell движка staffViews: сайдбар с навигацией + рабочая поверхность. */
function StaffShell({ ctx, title, lead, children }: { ctx: WalkCtx; title: string; lead: string; children: ReactNode }) {
  return (
    <section className="staff-workspace container">
      <aside className="staff-sidebar">
        <nav className="staff-nav" aria-label="Служебные модули">
          <StaffNav ctx={ctx} items={PRIMARY_NAV} />
        </nav>
        <nav className="staff-nav staff-nav-secondary" aria-label="Операции организаторов">
          <StaffNav ctx={ctx} items={SECONDARY_NAV} />
        </nav>
      </aside>
      <div className="staff-surface">
        <header className="staff-page-heading">
          <h1 className="page-title">{title}</h1>
          {lead ? <p>{lead}</p> : null}
        </header>
        {children}
      </div>
    </section>
  );
}

/** actionLink движка staffViews (внутренние ссылки — Link React Router). */
function ActionLink({ to, label, style = '' }: { to: string; label: string; style?: string }) {
  return <Link className={style ? `action action--${style}` : 'action'} to={to}>{label}</Link>;
}

/** select движка staffViews — статичное значение через defaultValue. */
function FieldSelect({
  label,
  name,
  options,
  value,
  id,
  required = false,
}: {
  label: string;
  name: string;
  options: Array<[string, string]>;
  value: string;
  id?: string;
  required?: boolean;
}) {
  const fieldId = id || `staff-${name}`;
  return (
    <div className="staff-field">
      <label htmlFor={fieldId}>{label}</label>
      <select id={fieldId} name={name} required={required || undefined} defaultValue={value}>
        {options.map(([key, title]) => (
          <option key={key} value={key}>{title}</option>
        ))}
      </select>
    </div>
  );
}

/** overview движка staffViews. */
function Overview({ ctx }: { ctx: WalkCtx }) {
  const records = ctx.state.participants;
  const visible = records.filter((person) => !FILTERS.route || person.routeId === FILTERS.route);
  const totals = ctx.totals(FILTERS.route);
  const issued = visible.filter((person) => person.mapNo).length;
  const metric = (label: string, value: number) => (
    <div>
      <dt>{label}</dt>
      <dd>{formatted(value)}</dd>
    </div>
  );
  const activeRoutes = ctx.routes.filter(
    (route) =>
      (!FILTERS.route || route.id === FILTERS.route) &&
      visible.some((person) => person.routeId === route.id),
  );
  const recordedPoints = new Set(visible.flatMap((person) => (person.marks ?? []).map((entry) => entry.point)));
  const selectedPoints = FILTERS.point
    ? POINTS.filter(([key]) => key === FILTERS.point)
    : POINTS.filter(([key]) => ['start', 'cp1', 'cp2', 'cp3', 'finish'].includes(key) || recordedPoints.has(key));
  return (
    <>
      {/* TODO: интерактив позже — фильтры маршрута и контрольного пункта (change движка не переносится) */}
      <section className="staff-panel">
        <div className="staff-field-grid staff-compact">
          <FieldSelect label="Маршрут" name="overview-route" options={routeOptions(ctx, 'Все маршруты')} value={FILTERS.route} />
          <FieldSelect label="Контрольный пункт" name="overview-point" options={[['', 'Все пункты'], ...POINTS]} value={FILTERS.point} />
        </div>
        <dl className="staff-metrics">
          {metric('Регистрации', totals.registered)}
          {metric('Получили карты', issued)}
          {metric('Стартовали', totals.started)}
          {metric('На маршруте', totals.onRoute)}
          {metric('Финишировали', totals.finished)}
        </dl>
        <h2>По маршрутам</h2>
        {activeRoutes.length ? (
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- tabindex из вёрстки дизайнера (прокручиваемый регион с клавиатуры)
          <div className="staff-table-scroll" tabIndex={0} role="region" aria-label="Статистика по маршрутам">
            <table className="staff-table">
              <thead>
                <tr>
                  <th scope="col">Маршрут</th>
                  <th scope="col">Выдано карт</th>
                  {selectedPoints.map(([, title]) => (
                    <th key={title} scope="col">{title}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activeRoutes.map((route) => {
                  const rows = visible.filter((person) => person.routeId === route.id);
                  return (
                    <tr key={route.id}>
                      <th scope="row">{route.name}</th>
                      <td>{rows.filter((person) => person.mapNo).length}</td>
                      {selectedPoints.map(([key]) => (
                        <td key={key}>{rows.filter((person) => mark(person, key)).length}</td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="staff-empty">По заданным условиям записей нет.</p>
        )}
        <div className="staff-controls">
          <ActionLink to={walkHref('checkpoint')} label="Открыть отметки" />
          <ActionLink to={walkHref('paper')} label="Внести бумажную анкету" style="secondary" />
          <ActionLink to={walkHref('match')} label="Выдать карту" style="secondary" />
        </div>
      </section>
    </>
  );
}

export function WalkOrganizerPage() {
  const ctx = useWalkCtx('organizer');
  return (
    <WalkShell kind="staff" page="organizer" ctx={ctx}>
      <StaffShell ctx={ctx} title="Сводка по прогулке" lead="Регистрация, выдача карт и прохождение контрольных пунктов.">
        <Overview ctx={ctx} />
      </StaffShell>
    </WalkShell>
  );
}
