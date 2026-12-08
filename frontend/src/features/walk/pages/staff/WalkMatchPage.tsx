/**
 * Вёрстка 2027 (designer mayprogulka-html-2027), страница match —
 * конвертация из staffViews без изменения разметки.
 */

import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { useWalkCtx, walkHref, type WalkCtx, type WalkPage } from '../../ctx';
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

/** matchCards движка staffViews. */
export function WalkMatchPage() {
  const ctx = useWalkCtx('match');
  return (
    <WalkShell kind="staff" page="match" ctx={ctx}>
      <StaffShell
        ctx={ctx}
        title="Анкета и карта"
        lead="Введите номер анкеты и отсканируйте штрихкод со стикера на карте."
      >
        {/* TODO: интерактив позже — связывание анкеты и карты (форма staff-match) */}
        <section className="staff-panel">
          <form className="staff-form" data-form="staff-match">
            <div className="staff-field-grid staff-compact">
              <FieldInput
                label="Номер анкеты"
                name="match-form"
                options={{ required: true, max: '40', placeholder: 'МП-01001' }}
              />
              <FieldInput
                label="Штрихкод карты"
                name="match-map"
                options={{ required: true, max: '48', placeholder: '202700000041', inputmode: 'numeric' }}
              />
            </div>
            <div className="staff-controls">
              <button className="action" type="submit">Связать анкету с картой</button>
              <ActionLink to={walkHref('numbers')} label="Присвоить номер участника" style="secondary" />
            </div>
            <div className="staff-match-result" id="staff-match-result" aria-live="polite" />
          </form>
        </section>
      </StaffShell>
    </WalkShell>
  );
}
