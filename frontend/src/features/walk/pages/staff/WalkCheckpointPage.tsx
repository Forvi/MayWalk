/**
 * Вёрстка 2027 (designer mayprogulka-html-2027), страница checkpoint —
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

/** scanner движка — статичное состояние по умолчанию. */
const SCANNER: { point: string; group: string } = { point: 'cp1', group: '' };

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
const pointName = (key: string) => POINTS.find((entry) => entry[0] === key)?.[1] ?? key;
const mark = (person: WalkParticipant, point: string) => person.marks?.find((entry) => entry.point === point);

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Asia/Yekaterinburg',
  hour: '2-digit',
  minute: '2-digit',
});

function clock(at: string) {
  const parsed = new Date(at);
  return Number.isNaN(parsed.getTime()) ? '' : dateFormatter.format(parsed);
}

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

/** staffPoint движка: выбор места отметки. */
function StaffPoint() {
  return <FieldSelect label="Место отметки" name="checkpoint-point" options={POINTS} value={SCANNER.point} />;
}

/** recentList движка: scanner.recent — статичное состояние, отметок в смене пока нет. */
function RecentList() {
  const recent: Array<{ name: string; mapNo: string; at: string; point: string }> = [];
  if (!recent.length) return <p className="staff-empty">В текущей смене ещё нет отметок.</p>;
  return (
    <ul className="staff-result-list">
      {recent.map((entry) => (
        <li key={`${entry.at}-${entry.point}`}>
          <div>
            <strong>{entry.name}</strong>
            <span>
              {pointName(entry.point)}
              {entry.mapNo ? ` · карта ${entry.mapNo}` : ''}
            </span>
          </div>
          <time dateTime={entry.at}>{clock(entry.at)}</time>
        </li>
      ))}
    </ul>
  );
}

type ImportBatch = {
  name: string;
  point: string;
  added: number;
  duplicates: number;
  unknown: string[];
  groupIds: string[];
};

/** importReport движка: scanner.batch — статичное состояние, импорт ещё не выполнялся. */
function ImportReport() {
  const batch = null as ImportBatch | null;
  if (!batch) return null;
  const { name, point, added, duplicates, unknown, groupIds } = batch;
  return (
    <div className="staff-result staff-import-report" role="status">
      <strong>{name} · {pointName(point)}</strong>
      <span>Добавлено: {added} · дубли: {duplicates} · ошибок: {unknown.length}</span>
      {unknown.length ? (
        <details>
          <summary>Нераспознанные строки</summary>
          <ul>
            {unknown.slice(0, 20).map((value, index) => (
              <li key={index}>{value}</li>
            ))}
          </ul>
          {unknown.length > 20 ? <p>Показаны первые 20 из {unknown.length} строк.</p> : null}
        </details>
      ) : null}
      {groupIds.length ? <span>Обработано групп: {groupIds.length}</span> : null}
    </div>
  );
}

/** groupCheckpoint движка: до интерактива группа не выбрана — блок не показывается. */
function GroupCheckpoint({ records }: { records: WalkParticipant[] }) {
  if (!SCANNER.group) return null;
  const rows = byGroup(records, SCANNER.group);
  if (!rows.length) {
    return <p className="staff-result staff-result-error">{`Группа ${SCANNER.group} не найдена.`}</p>;
  }
  const remaining = rows.filter((person) => !mark(person, SCANNER.point));
  return (
    <form className="staff-form staff-group-checklist" data-form="staff-mark-group">
      <div className="staff-section-heading">
        <h3>Группа {SCANNER.group}</h3>
        {tag(`${remaining.length} без отметки на «${pointName(SCANNER.point)}»`, 'group')}
      </div>
      {rows.map((person) => {
        const passed = mark(person, SCANNER.point);
        return (
          <label key={person.id} className="staff-check-row">
            <input
              type="checkbox"
              name="participant"
              value={person.id}
              defaultChecked
              disabled={Boolean(passed)}
            />
            <span>
              <strong>{personName(person)}</strong>
              <span>{person.participantNo ? `Участник ${person.participantNo}` : `Анкета ${person.formNo}`}</span>
            </span>
            <span>
              {passed
                ? `Отмечен${clock(passed.at) ? ` в ${clock(passed.at)}` : ''}`
                : 'Ожидает отметки'}
            </span>
          </label>
        );
      })}
      {remaining.length ? (
        <div className="staff-controls">
          <button className="action" type="submit">Отметить выбранных</button>
        </div>
      ) : null}
    </form>
  );
}

export function WalkCheckpointPage() {
  const ctx = useWalkCtx('checkpoint');
  return (
    <WalkShell kind="staff" page="checkpoint" ctx={ctx}>
      <StaffShell ctx={ctx} title="Отметки на КП" lead="Сканируйте карты, находите группы или загружайте списки отметок.">
        {/* TODO: интерактив позже — сканер staff-scan, поиск группы staff-lookup-group, импорт staff-import */}
        <section className="staff-panel staff-scan-panel">
          <div className="staff-field-grid staff-compact">
            <StaffPoint />
          </div>
          <form className="staff-inline-form staff-scan-form" data-form="staff-scan">
            <FieldInput
              label="Штрихкод карты"
              name="scan-code"
              options={{ required: true, max: '48', inputmode: 'numeric', placeholder: 'Введите номер' }}
            />
            <button className="action" type="submit">Записать отметку</button>
          </form>
          <p className="staff-hint staff-scan-hint">Enter сразу записывает отметку.</p>
          <div id="staff-scan-feedback" aria-live="polite" />
          <form className="staff-inline-form" data-form="staff-lookup-group" aria-label="Поиск группы для отметки">
            <FieldInput
              label="Номер группы"
              name="checkpoint-group"
              value={SCANNER.group}
              options={{ required: true, max: '30', inputmode: 'numeric' }}
            />
            <button type="submit" className="action action--secondary">Показать участников</button>
          </form>
          <div id="staff-checkpoint-matches">
            <GroupCheckpoint records={ctx.state.participants} />
          </div>
        </section>
        <section className="staff-panel">
          <h2>Импорт списка</h2>
          <form className="staff-inline-form" data-form="staff-import">
            <div className="staff-field">
              <label htmlFor="staff-import-file">Файл .txt</label>
              <input
                id="staff-import-file"
                name="file"
                type="file"
                accept=".txt,text/plain"
                required
                aria-describedby="staff-import-note"
              />
              <span className="staff-hint" id="staff-import-note">
                По одному штрихкоду карты на строку. Отметки относятся к выбранному пункту.
              </span>
            </div>
            <button className="action action--secondary" type="submit">Загрузить отметки</button>
          </form>
          <div id="staff-import-feedback">
            <ImportReport />
          </div>
        </section>
        <section className="staff-panel">
          <h2>Последние отметки</h2>
          <div id="staff-recent">
            <RecentList />
          </div>
        </section>
      </StaffShell>
    </WalkShell>
  );
}
