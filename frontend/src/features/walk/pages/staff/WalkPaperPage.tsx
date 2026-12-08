/**
 * Вёрстка 2027 (designer mayprogulka-html-2027), страница paper —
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

function routeOptions(ctx: WalkCtx, first = 'Выберите маршрут'): Array<[string, string]> {
  return [['', first], ...ctx.routes.map((route) => [route.id, route.name] as [string, string])];
}

/** applicationFields движка staffViews: поля анкеты + подсказки-словари. */
function ApplicationFields({ ctx, person = {} }: { ctx: WalkCtx; person?: Partial<WalkParticipant> }) {
  return (
    <>
      <div className="staff-field-grid">
        <FieldInput label="Фамилия" name="last-name" value={person.lastName ?? ''} options={{ required: true, max: '70' }} />
        <FieldInput label="Имя" name="first-name" value={person.firstName ?? ''} options={{ required: true, max: '70' }} />
        <FieldInput label="Отчество" name="middle-name" value={person.middleName ?? ''} options={{ max: '70' }} />
        <FieldInput
          label="Дата рождения"
          name="birth"
          value={person.birthDate ?? ''}
          options={{ type: 'date', maxValue: new Date().toISOString().slice(0, 10) }}
        />
        <FieldInput
          label="Город"
          name="city"
          value={person.city ?? ''}
          options={{ required: true, max: '90', list: 'staff-cities' }}
        />
        <FieldSelect label="Маршрут" name="route-id" options={routeOptions(ctx)} value={person.routeId ?? ''} required />
        <FieldInput
          label="Учебное заведение"
          name="university"
          value={person.university ?? ''}
          options={{ max: '160', list: 'staff-universities' }}
        />
        <FieldInput
          label="Профессия"
          name="profession"
          value={person.profession ?? ''}
          options={{ max: '90', list: 'staff-professions' }}
        />
        <FieldInput label="Почта" name="email" value={person.email ?? ''} options={{ type: 'email', max: '150' }} />
        <FieldInput label="Телефон" name="phone" value={person.phone ?? ''} options={{ type: 'tel', max: '40' }} />
        <FieldInput
          label="Участий с учётом этого года"
          name="participation-count"
          value={person.participationCount ?? 1}
          options={{ type: 'number', min: '1', maxValue: '100' }}
        />
      </div>
      <datalist id="staff-cities">
        <option value="Екатеринбург" />
        <option value="Верхняя Пышма" />
        <option value="Берёзовский" />
        <option value="Первоуральск" />
        <option value="Ревда" />
      </datalist>
      <datalist id="staff-universities">
        <option value="УрФУ" />
        <option value="УрГЭУ" />
        <option value="УрГЮУ" />
        <option value="УрГПУ" />
        <option value="УГМУ" />
      </datalist>
      <datalist id="staff-professions">
        <option value="Инженер" />
        <option value="Учитель" />
        <option value="Студент" />
        <option value="Разработчик" />
        <option value="Врач" />
      </datalist>
    </>
  );
}

export function WalkPaperPage() {
  const ctx = useWalkCtx('paper');
  // paperSaved/paperRoute движка — статичное состояние: анкета ещё не сохранена,
  // маршрут предыдущей анкеты не выбран.
  return (
    <WalkShell kind="staff" page="paper" ctx={ctx}>
      <StaffShell
        ctx={ctx}
        title="Ввод бумажной анкеты"
        lead="Перенесите данные с подписанного бланка. После сохранения откроется чистая форма."
      >
        {/* TODO: интерактив позже — сохранение формы staff-paper */}
        <section className="staff-panel">
          <form className="staff-form" data-form="staff-paper">
            <div className="staff-field-grid">
              <FieldInput
                label="Номер бумажной анкеты"
                name="paper-form-no"
                options={{ max: '40', note: 'Если на бланке нет номера, он будет присвоен при сохранении.' }}
              />
              <FieldInput
                label="Номер или код группы"
                name="paper-group"
                options={{ max: '40', note: 'Оставьте поле пустым для индивидуальной регистрации.' }}
              />
            </div>
            <ApplicationFields ctx={ctx} />
            <div className="staff-controls">
              <button type="submit" className="action">Сохранить и внести следующую</button>
            </div>
          </form>
        </section>
      </StaffShell>
    </WalkShell>
  );
}
