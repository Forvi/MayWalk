/**
 * Вёрстка 2027 (designer mayprogulka-html-2027), страница progress —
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

/** lookup движка — статичное состояние: поиск ещё не выполнялся. */
const LOOKUP: { kind: 'group' | 'solo'; number: string } = { kind: 'group', number: '' };

const word = (value: unknown) => String(value ?? '').trim();
const code = (value: unknown) => word(value).toUpperCase();
const numberKey = (value: unknown) => {
  const key = code(value);
  return /^\d+$/.test(key) ? key.replace(/^0+(?=\d)/, '') : key;
};
const sameNumber = (left: unknown, right: unknown) => Boolean(word(left)) && numberKey(left) === numberKey(right);
const byGroup = (rows: WalkParticipant[], value: unknown) =>
  rows.filter((person) => person.groupId && sameNumber(person.groupNo, value));
const personName = (person: WalkParticipant) =>
  [person.lastName, person.firstName, person.middleName].filter(Boolean).join(' ') || 'Участник';
const mark = (person: WalkParticipant, point: string) => person.marks?.find((entry) => entry.point === point);
const routeName = (ctx: WalkCtx, person: WalkParticipant) =>
  ctx.routeById(person.routeId)?.name ?? 'Маршрут не выбран';

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Asia/Yekaterinburg',
  hour: '2-digit',
  minute: '2-digit',
});

function clock(at: string) {
  const parsed = new Date(at);
  return Number.isNaN(parsed.getTime()) ? '' : dateFormatter.format(parsed);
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

type InputOptions = {
  id?: string;
  type?: string;
  required?: boolean;
  inputmode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search';
  list?: string;
  autocomplete?: string;
  max?: string;
  min?: string;
  maxValue?: string;
  placeholder?: string;
  note?: string;
};

/** input движка staffViews — статичное значение через defaultValue. */
function FieldInput({
  label,
  name,
  value = '',
  options = {},
}: {
  label: string;
  name: string;
  value?: string | number;
  options?: InputOptions;
}) {
  const id = options.id || `staff-${name}`;
  const type = options.type ?? 'text';
  return (
    <div className="staff-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        defaultValue={value}
        required={options.required || undefined}
        inputMode={options.inputmode}
        list={options.list || undefined}
        autoComplete={options.autocomplete ?? 'off'}
        maxLength={options.max ? Number(options.max) : undefined}
        min={options.min}
        max={options.maxValue}
        placeholder={options.placeholder}
        aria-describedby={options.note ? `${id}-note` : undefined}
      />
      {options.note ? (
        <span className="staff-hint" id={`${id}-note`}>{options.note}</span>
      ) : null}
    </div>
  );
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

/** personProgress движка staffViews: карточка прохождения маршрута участником. */
function PersonProgress({ ctx, person }: { ctx: WalkCtx; person: WalkParticipant }) {
  const stops = ctx.routeById(person.routeId)?.points ?? [];
  const planned = stops
    .map((stop) => /КП\s*(\d+)/iu.exec(stop))
    .filter((match): match is RegExpExecArray => Boolean(match))
    .map((match) => `cp${match[1]}`);
  const recorded = (person.marks ?? []).map((entry) => entry.point);
  const checkpoints = new Set([
    ...(planned.length ? planned : ['cp1', 'cp2', 'cp3']),
    ...recorded.filter((key) => key.startsWith('cp')),
  ]);
  const progressPoints = POINTS.filter(([key]) => key === 'start' || key === 'finish' || checkpoints.has(key));
  const checkpointCount = progressPoints.filter(([key]) => key.startsWith('cp') && mark(person, key)).length;
  return (
    <article className="staff-person-progress">
      <div className="staff-section-heading">
        <h3>{personName(person)}</h3>
        <span className={`staff-tag staff-tag-${checkpointCount ? 'group' : 'neutral'}`}>
          Контрольных точек: {checkpointCount} из {progressPoints.length - 2}
        </span>
      </div>
      <p className="staff-meta">
        {routeName(ctx, person)}
        {person.participantNo ? ` · участник ${person.participantNo}` : ''}
      </p>
      <ol className="staff-progress-points">
        {progressPoints.map(([key, label]) => {
          const passed = mark(person, key);
          return (
            <li key={key} className={`staff-progress-point${passed ? ' staff-progress-point-done' : ''}`}>
              <span>{label}</span>
              {passed ? (
                <strong>Пройдено{clock(passed.at) ? ` · ${clock(passed.at)}` : ''}</strong>
              ) : (
                <small>Нет отметки</small>
              )}
            </li>
          );
        })}
      </ol>
    </article>
  );
}

export function WalkProgressPage() {
  const ctx = useWalkCtx('progress');
  const rows =
    LOOKUP.kind === 'group'
      ? byGroup(ctx.state.participants, LOOKUP.number)
      : ctx.state.participants.filter(
          (person) => !person.groupId && sameNumber(person.participantNo, LOOKUP.number),
        );
  const lookupLabel = LOOKUP.kind === 'group' ? 'Номер группы' : 'Номер участника';
  return (
    <WalkShell kind="staff" page="progress" ctx={ctx}>
      <StaffShell
        ctx={ctx}
        title="Прохождение маршрута"
        lead="Проверьте отметки группы или участника, который зарегистрировался самостоятельно."
      >
        {/* TODO: интерактив позже — форма поиска staff-progress */}
        <section className="staff-panel">
          <form className="staff-inline-form" data-form="staff-progress">
            <FieldSelect
              label="Кого найти"
              name="progress-kind"
              options={[['group', 'Группа'], ['solo', 'Индивидуальный участник']]}
              value={LOOKUP.kind}
            />
            <FieldInput
              label={lookupLabel}
              name="progress-no"
              value={LOOKUP.number}
              options={{ required: true, max: '30', inputmode: 'numeric' }}
            />
            <button type="submit" className="action">Показать отметки</button>
          </form>
        </section>
        {LOOKUP.number ? (
          <section className="staff-panel">
            <h2>
              {LOOKUP.kind === 'group' ? 'Группа ' : 'Участник '}
              {LOOKUP.number}
            </h2>
            {rows.length ? (
              <div className="staff-progress-list">
                {rows.map((person) => (
                  <PersonProgress key={person.id} ctx={ctx} person={person} />
                ))}
              </div>
            ) : (
              <p className="staff-empty">По этому номеру не найдено анкет нужной категории.</p>
            )}
          </section>
        ) : null}
      </StaffShell>
    </WalkShell>
  );
}
