/**
 * Вёрстка 2027 (designer mayprogulka-html-2027), страница numbers —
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

/** addNumberState движка — статичное состояние: поиск ещё не выполнялся. */
const ADD_NUMBER_STATE: { query: string } = { query: '' };

const word = (value: unknown) => String(value ?? '').trim();
const code = (value: unknown) => word(value).toUpperCase();
const numberKey = (value: unknown) => {
  const key = code(value);
  return /^\d+$/.test(key) ? key.replace(/^0+(?=\d)/, '') : key;
};
const formKey = (value: unknown) => numberKey(code(value).replace(/^(?:MP|МП)[\s-]*/u, ''));
const byForm = (rows: WalkParticipant[], value: unknown) => {
  const key = formKey(value);
  return key ? rows.find((person) => formKey(person.formNo) === key) : undefined;
};
const personName = (person: WalkParticipant) =>
  [person.lastName, person.firstName, person.middleName].filter(Boolean).join(' ') || 'Участник';

function tag(label: string, tone = 'neutral') {
  return <span className={`staff-tag staff-tag-${tone}`}>{label}</span>;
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

/** Результат поиска движка numbers: блок анкеты/группы или пусто до запроса. */
function NumbersResult({ ctx }: { ctx: WalkCtx }) {
  const person = byForm(ctx.state.participants, ADD_NUMBER_STATE.query);
  const group = person?.groupId
    ? ctx.state.participants.filter((row) => row.groupId === person.groupId)
    : person
      ? [person]
      : [];
  const groupNo = group.find((row) => row.groupNo)?.groupNo;
  const complete = group.length > 0 && group.every((row) => row.participantNo && (!row.groupId || row.groupNo));
  if (!group.length) {
    return ADD_NUMBER_STATE.query ? (
      <p className="staff-empty staff-panel">Анкета с номером {ADD_NUMBER_STATE.query} не найдена.</p>
    ) : null;
  }
  return (
    <section className="staff-panel">
      <div className="staff-section-heading">
        <h2>{person?.groupId ? 'Анкеты группы' : 'Анкета участника'}</h2>
        {person?.groupId
          ? groupNo
            ? tag(`Группа ${groupNo}`, 'group')
            : tag('Группа без номера', 'group')
          : tag('Индивидуально')}
      </div>
      <ul className="staff-result-list">
        {group.map((row) => (
          <li key={row.id}>
            <div>
              <strong>{personName(row)}</strong>
              <span>Анкета {row.formNo}</span>
            </div>
            <span>{row.participantNo ? `Участник ${row.participantNo}` : 'Номер ещё не присвоен'}</span>
          </li>
        ))}
      </ul>
      <div className="staff-controls">
        {/* TODO: интерактив позже — кнопка присвоения номеров (staff-assign-numbers) */}
        {!complete ? (
          <button type="button" className="action" data-action="staff-assign-numbers" data-id={person?.id}>
            Присвоить номера
          </button>
        ) : null}
        <ActionLink to={walkHref('match')} label="Перейти к выдаче карты" style={complete ? '' : 'secondary'} />
      </div>
    </section>
  );
}

export function WalkNumbersPage() {
  const ctx = useWalkCtx('numbers');
  return (
    <WalkShell kind="staff" page="numbers" ctx={ctx}>
      <StaffShell
        ctx={ctx}
        title="Присвоение номеров"
        lead="Найдите анкету, чтобы выдать каждому участнику свой номер, а группе — один общий."
      >
        {/* TODO: интерактив позже — форма поиска staff-find-form */}
        <section className="staff-panel">
          <form className="staff-inline-form" data-form="staff-find-form">
            <FieldInput
              label="Номер анкеты"
              name="number-form"
              value={ADD_NUMBER_STATE.query}
              options={{ required: true, max: '40', placeholder: 'МП-01001' }}
            />
            <button type="submit" className="action">Найти анкету</button>
          </form>
        </section>
        <NumbersResult ctx={ctx} />
      </StaffShell>
    </WalkShell>
  );
}
