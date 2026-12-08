/**
 * Вёрстка 2027 (designer mayprogulka-html-2027), страница admin —
 * конвертация из staffViews без изменения разметки.
 * Ветка preview-site (предпросмотр сайта) из движка не переносится.
 */

import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';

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

/** pageLabels движка staffViews. */
const PAGE_LABELS: Array<[string, string]> = [
  ['participants', 'Участникам'],
  ['start', 'Место старта'],
  ['map-pickup', 'Выдача карт'],
  ['fees', 'Об оплате'],
  ['fire-safety', 'Правила пожарной безопасности'],
  ['faq', 'FAQ'],
  ['tips', 'Советы'],
  ['organizers', 'Организаторы'],
  ['insurance', 'Страхование'],
];

/** people движка — статичное состояние по умолчанию. */
const PEOPLE: { query: string; type: string; route: string; page: number } = {
  query: '',
  type: '',
  route: '',
  page: 1,
};

const PAGE_SIZE = 24;

/** content движка — статичное состояние по умолчанию. */
const CONTENT: { routeId: string; pageId: string } = { routeId: '', pageId: 'participants' };

const word = (value: unknown) => String(value ?? '').trim();
const personName = (person: WalkParticipant) =>
  [person.lastName, person.firstName, person.middleName].filter(Boolean).join(' ') || 'Участник';
const routeName = (ctx: WalkCtx, person: WalkParticipant) =>
  ctx.routeById(person.routeId)?.name ?? 'Маршрут не выбран';
const formatted = (value: number) => Number(value).toLocaleString('ru-RU');

const calendarFormatter = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Yekaterinburg',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function datetimeLocal(raw: string) {
  if (!raw) return '';
  if (!/(Z|[+-]\d\d:\d\d)$/i.test(raw)) return raw.slice(0, 16);
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? '' : calendarFormatter.format(parsed).replace(' ', 'T');
}

function tag(label: string, tone = 'neutral') {
  return <span className={`staff-tag staff-tag-${tone}`}>{label}</span>;
}

/** category движка staffViews. */
function category(person: WalkParticipant) {
  if (!person.groupId) return tag('Индивидуально');
  const no = word(person.groupNo);
  return tag(no ? `Группа ${no}` : 'Группа', 'group');
}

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

/** textarea движка staffViews — статичное значение через defaultValue. */
function FieldTextarea({
  label,
  name,
  value,
  rows = 4,
  max = 8000,
  note,
}: {
  label: string;
  name: string;
  value?: string;
  rows?: number;
  max?: number;
  note?: string;
}) {
  const id = `staff-${name}`;
  return (
    <div className="staff-field">
      <label htmlFor={id}>{label}</label>
      <textarea
        id={id}
        name={name}
        rows={rows}
        maxLength={max}
        aria-describedby={note ? `${id}-note` : undefined}
        defaultValue={value}
      />
      {note ? <span className="staff-hint" id={`${id}-note`}>{note}</span> : null}
    </div>
  );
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

/** adminTabs движка staffViews. */
function AdminTabs({ activeKey }: { activeKey: string }) {
  const categories: Array<[string, string]> = [
    ['', 'Анкеты участников'],
    ['content', 'Контент сайта'],
    ['questionnaire', 'Текст анкеты'],
  ];
  return (
    <nav className="staff-tabs" aria-label="Разделы управления">
      {categories.map(([id, label]) => (
        <Link key={id} className="staff-tab" aria-current={id === activeKey ? 'page' : undefined} to={walkHref('admin', id)}>
          {label}
        </Link>
      ))}
    </nav>
  );
}

/** adminPeople движка staffViews: список всех анкет с фильтрами и пагинацией. */
function AdminPeople({ ctx }: { ctx: WalkCtx }) {
  const search = PEOPLE.query.toLocaleLowerCase('ru');
  const found = ctx.state.participants.filter((person) => {
    const rowText = [personName(person), person.formNo, person.participantNo, person.mapNo, person.groupNo, person.email]
      .join(' ')
      .toLocaleLowerCase('ru');
    return (
      (!search || rowText.includes(search)) &&
      (!PEOPLE.type || Boolean(person.groupId) === (PEOPLE.type === 'group')) &&
      (!PEOPLE.route || person.routeId === PEOPLE.route)
    );
  });
  const pages = Math.ceil(found.length / PAGE_SIZE) || 1;
  const page = Math.max(1, Math.min(PEOPLE.page, pages));
  const active = found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  return (
    <StaffShell ctx={ctx} title="Анкеты участников" lead="Просматривайте все записи и редактируйте данные конкретного человека.">
      <AdminTabs activeKey="" />
      {/* TODO: интерактив позже — фильтры staff-filter-people и пагинация staff-list-page */}
      <section className="staff-panel">
        <form className="staff-inline-form staff-admin-filters" data-form="staff-filter-people">
          <FieldInput label="Поиск" name="staff-search" value={PEOPLE.query} options={{ max: '120', placeholder: 'Имя или номер' }} />
          <FieldSelect
            label="Регистрация"
            name="filter-type"
            options={[['', 'Все'], ['group', 'Группа'], ['solo', 'Индивидуально']]}
            value={PEOPLE.type}
          />
          <FieldSelect label="Маршрут" name="filter-route" options={routeOptions(ctx, 'Все маршруты')} value={PEOPLE.route} />
          <button type="submit" className="action action--secondary">Применить фильтры</button>
        </form>
        <p className="staff-meta" role="status">Найдено анкет: {formatted(found.length)}</p>
        {found.length ? (
          <div className="staff-table-scroll staff-people-scroll" role="region" aria-label="Анкеты участников">
            <table className="staff-table staff-people-table">
              <thead>
                <tr>
                  <th scope="col">Участник</th>
                  <th scope="col">Регистрация</th>
                  <th scope="col">Анкета</th>
                  <th scope="col">Маршрут</th>
                  <th scope="col">Действие</th>
                </tr>
              </thead>
              <tbody>
                {active.map((person) => (
                  <tr key={person.id}>
                    <th scope="row">
                      {personName(person)}
                      {person.participantNo ? <small>Номер {person.participantNo}</small> : null}
                    </th>
                    <td data-label="Регистрация">{category(person)}</td>
                    <td data-label="Анкета">
                      <span className={`staff-code${word(person.formNo).length > 18 ? ' staff-code-long' : ''}`}>
                        {person.formNo}
                      </span>
                    </td>
                    <td data-label="Маршрут">{routeName(ctx, person)}</td>
                    <td>
                      <ActionLink to={walkHref('admin', `edit-${person.id}`)} label="Изменить" style="secondary" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="staff-empty">Анкет по заданным условиям нет.</p>
        )}
        {pages > 1 ? (
          <nav className="staff-pagination" aria-label="Страницы анкет">
            <button
              type="button"
              className="action action--secondary"
              data-action="staff-list-page"
              data-id={page - 1}
              disabled={page === 1}
            >
              Назад
            </button>
            <span>
              {page} из {pages}
            </span>
            <button
              type="button"
              className="action action--secondary"
              data-action="staff-list-page"
              data-id={page + 1}
              disabled={page === pages}
            >
              Далее
            </button>
          </nav>
        ) : null}
        <div className="staff-controls">
          <ActionLink to={walkHref('paper')} label="Внести бумажную анкету" style="secondary" />
        </div>
      </section>
    </StaffShell>
  );
}

/** editPerson движка staffViews: редактирование анкеты участника. */
function EditPerson({ ctx, id }: { ctx: WalkCtx; id: string }) {
  const person = ctx.state.participants.find((row) => String(row.id) === id);
  if (!person) {
    return (
      <StaffShell ctx={ctx} title="Анкета участника" lead="Эта запись не найдена.">
        <div className="staff-panel">
          <ActionLink to={walkHref('admin')} label="К списку анкет" style="secondary" />
        </div>
      </StaffShell>
    );
  }
  return (
    <StaffShell ctx={ctx} title="Редактирование анкеты" lead={`Анкета ${person.formNo} · ${personName(person)}`}>
      <AdminTabs activeKey="" />
      {/* TODO: интерактив позже — сохранение формы staff-edit-person */}
      <section className="staff-panel">
        <form className="staff-form" data-form="staff-edit-person">
          <input type="hidden" name="id" defaultValue={person.id} />
          <ApplicationFields ctx={ctx} person={person} />
          <div className="staff-controls">
            <button type="submit" className="action">Сохранить анкету</button>
            <ActionLink to={walkHref('admin')} label="К списку анкет" style="secondary" />
          </div>
        </form>
      </section>
    </StaffShell>
  );
}

/** cms движка staffViews: контент сайта (событие, маршруты, спонсоры, страницы). */
function Cms({ ctx }: { ctx: WalkCtx }) {
  const { event } = ctx.state;
  const route = ctx.routeById(CONTENT.routeId) ?? ctx.routes[0];
  const page = event.pages[CONTENT.pageId];
  // В движке строки тайминга/спонсоров могут быть объектами {time,label}/{name,url,assetKey};
  // статичное состояние (initialState) хранит только строки.
  const schedule = event.schedule.join('\n');
  const sponsors = event.sponsors.join('\n');
  const pageTitle =
    page && typeof page === 'object'
      ? String((page as { title?: string }).title ?? '')
      : (PAGE_LABELS.find(([key]) => key === CONTENT.pageId)?.[1] ?? '');
  const pageText = typeof page === 'string' ? page : '';
  return (
    <StaffShell
      ctx={ctx}
      title="Контент сайта"
      lead="Сохраните данные, которые должны появиться на главной и в информационных разделах."
    >
      <AdminTabs activeKey="content" />
      {/* TODO: интерактив позже — формы staff-edit-event / staff-edit-route / staff-edit-sponsors / staff-edit-page */}
      <section className="staff-panel">
        <h2>Событие</h2>
        <form className="staff-form" data-form="staff-edit-event">
          <div className="staff-field-grid">
            <FieldInput label="Название события" name="event-title" value={event.title} options={{ required: true, max: '85' }} />
            <FieldInput
              label="Год"
              name="event-year"
              value={event.year}
              options={{ type: 'number', required: true, min: '1984', maxValue: '2199' }}
            />
            <FieldInput
              label="Дата и время, Екатеринбург"
              name="event-date"
              value={datetimeLocal(event.date)}
              options={{ type: 'datetime-local' }}
            />
            <FieldInput label="Место старта" name="event-place" value={event.place} options={{ max: '200' }} />
          </div>
          <FieldTextarea
            label="Тайминг"
            name="event-schedule"
            value={schedule}
            note="Одна строка на событие. Формат: 08:00 | Открытие старта."
          />
          <FieldTextarea label="Примечание на сайте" name="event-disclaimer" value={event.disclaimer} />
          <div className="staff-controls">
            <button className="action" type="submit">Сохранить событие</button>
            {/* Ссылка на предпросмотр витрины (preview-site) из движка не переносится. */}
          </div>
        </form>
      </section>
      <section className="staff-panel">
        <h2>Маршруты</h2>
        <FieldSelect
          label="Какой маршрут редактировать"
          name="content-route"
          options={routeOptions(ctx).slice(1)}
          value={route?.id ?? ''}
        />
        {route ? (
          <form className="staff-form staff-content-form" data-form="staff-edit-route">
            <input type="hidden" name="id" defaultValue={route.id} />
            <div className="staff-field-grid">
              <FieldInput label="Название" name="route-name" value={route.name} options={{ required: true, max: '100' }} />
              <FieldInput
                label="Протяжённость"
                name="route-distance"
                value={route.distance}
                options={{ required: true, max: '30' }}
              />
            </div>
            <FieldTextarea label="Описание маршрута" name="route-description" value={route.description} max={5000} />
            <div className="staff-controls">
              <button className="action action--secondary" type="submit">Сохранить маршрут</button>
            </div>
          </form>
        ) : (
          <p className="staff-empty">В каталоге пока нет маршрутов.</p>
        )}
      </section>
      <section className="staff-panel">
        <h2>Спонсоры</h2>
        <form className="staff-form" data-form="staff-edit-sponsors">
          <FieldTextarea
            label="Список спонсоров"
            name="sponsors"
            value={sponsors}
            note="Один спонсор на строку. Формат: название | https://сайт | код встроенного логотипа. Код можно оставить пустым."
          />
          <div className="staff-controls">
            <button className="action action--secondary" type="submit">Сохранить спонсоров</button>
          </div>
        </form>
      </section>
      <section className="staff-panel">
        <h2>Информационные страницы</h2>
        <FieldSelect label="Страница" name="content-page" options={PAGE_LABELS} value={CONTENT.pageId} />
        <form className="staff-form staff-content-form" data-form="staff-edit-page">
          <FieldInput label="Заголовок страницы" name="content-title" value={pageTitle} options={{ max: '100' }} />
          <FieldTextarea
            label="Текст страницы"
            name="content-body"
            value={pageText}
            rows={6}
            note="Добавляйте пустую строку между абзацами."
          />
          <div className="staff-controls">
            <button className="action action--secondary" type="submit">Сохранить страницу</button>
          </div>
        </form>
      </section>
    </StaffShell>
  );
}

/** adminQuestionnaire движка staffViews: текст анкеты. */
function AdminQuestionnaire({ ctx }: { ctx: WalkCtx }) {
  const text = ctx.state.event.questionnaireText;
  return (
    <StaffShell
      ctx={ctx}
      title="Текст анкеты"
      lead="Настройте текст, который участник увидит рядом с данными анкеты и на бланке."
    >
      <AdminTabs activeKey="questionnaire" />
      {/* TODO: интерактив позже — сохранение staff-edit-questionnaire */}
      <section className="staff-panel">
        <form className="staff-form" data-form="staff-edit-questionnaire">
          <FieldTextarea
            label="Инструкция и условия"
            name="questionnaire-text"
            value={text}
            rows={8}
            note="Текст можно разбить на несколько абзацев."
          />
          <div className="staff-controls">
            <button className="action" type="submit">Сохранить текст анкеты</button>
          </div>
        </form>
      </section>
      {text ? (
        <section className="staff-panel">
          <h2>Вид на бланке</h2>
          <p className="staff-preserve-lines">{text}</p>
        </section>
      ) : null}
    </StaffShell>
  );
}

export function WalkAdminPage() {
  // id из маршрута (/staff/admin/content, /staff/admin/questionnaire, /staff/admin/edit-<id>)
  const params = useParams();
  const id = typeof params.id === 'string' ? params.id : '';
  const ctx = useWalkCtx('admin', id);
  let view: ReactNode;
  if (id.startsWith('edit-')) view = <EditPerson ctx={ctx} id={id.slice(5)} />;
  else if (id === 'content') view = <Cms ctx={ctx} />;
  else if (id === 'questionnaire') view = <AdminQuestionnaire ctx={ctx} />;
  else view = <AdminPeople ctx={ctx} />;
  return (
    <WalkShell kind="staff" page="admin" ctx={ctx}>
      {view}
    </WalkShell>
  );
}
