// Вёрстка 2027 (designer mayprogulka-html-2027), страница questionnaire — конвертация из participantViews без изменения разметки.
import { Link } from 'react-router-dom';

import { useWalkCtx, walkHref, type WalkCtx, type WalkPage } from '../ctx';
import { WalkShell } from '../shell/WalkShell';
import type { SAMPLE_HISTORY, WalkParticipant, WalkRoute, WalkState } from '../data';

/* ─── Хелперы вьюх участника (participantViews) — перенесены дословно ─── */

const ACCOUNT = 'local';

const identifier = (value: unknown): string => String(value ?? '');

const owned = (state: WalkState): WalkParticipant[] =>
  (state.participants || []).filter((person) => person?.accountId === ACCOUNT);

const matchPerson = (state: WalkState, id: string): WalkParticipant | undefined =>
  owned(state).find((person) => identifier(person.id) === identifier(id));

type HistoricRecord = (typeof SAMPLE_HISTORY)[number] & { lookup: string; routeName?: string };

const historic = (state: WalkState): HistoricRecord[] =>
  (state.history || [])
    .map((item, index) => ({ ...item, lookup: identifier(item?.id ?? index) }))
    .filter((item) => item.accountId === ACCOUNT);

const archiveLabel = (ctx: WalkCtx, route?: WalkRoute): string =>
  route?.year && Number(route.year) < Number(ctx.state.event?.year || 2027) ? `Архив ${route.year}` : '';

const routeOption = (ctx: WalkCtx, route: WalkRoute): string =>
  [route.name || (route as { title?: string }).title, archiveLabel(ctx, route)].filter(Boolean).join(' · ');

function MemberButton({ label, page, id = '', anchor = '', style = 'secondary', current = false }: {
  label: string;
  page: WalkPage;
  id?: string;
  anchor?: string;
  style?: string;
  current?: boolean;
}) {
  return (
    <Link
      className={`member-button member-button--${style}`}
      to={walkHref(page, id, anchor)}
      aria-current={current ? 'page' : undefined}
    >
      {label}
    </Link>
  );
}

function MemberActions({ children }: { children: React.ReactNode }) {
  return <div className="member-actions">{children}</div>;
}

const CABINET_TABS: Array<[string, WalkPage, string, string, string]> = [
  ['Моя прогулка', 'cabinet', '', '', 'journey'],
  ['Участники', 'cabinet', '', 'member-family', 'family'],
  ['История', 'history', '', '', 'history'],
];

function MemberPage({ heading, intro, active, className = '', id = '', children }: {
  heading: string;
  intro: string;
  active: string;
  className?: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`member-page ${className}`} id={id || undefined}>
      <nav className="member-nav" aria-label="Личный кабинет">
        {CABINET_TABS.map(([label, target, tabId, anchor, key]) => (
          <MemberButton
            key={key}
            label={label}
            page={target}
            id={tabId}
            anchor={anchor}
            style={key === active ? 'selected' : 'tab'}
            current={key === active}
          />
        ))}
      </nav>
      <header className="member-heading">
        <h1>{heading}</h1>
        {intro ? <p>{intro}</p> : null}
      </header>
      {children}
    </section>
  );
}

/* ─── Подсказки полей анкеты (suggestions из participantViews) ─── */

const SUGGESTIONS: Record<string, string[]> = {
  city: ['Екатеринбург', 'Берёзовский', 'Верхняя Пышма', 'Среднеуральск', 'Арамиль', 'Сысерть',
    'Первоуральск', 'Ревда', 'Нижний Тагил', 'Каменск-Уральский', 'Тюмень', 'Челябинск', 'Пермь'],
  university: ['Уральский федеральный университет', 'Уральский государственный экономический университет',
    'Уральский государственный университет путей сообщения', 'Уральский государственный медицинский университет',
    'Уральский государственный педагогический университет', 'Уральский государственный горный университет'],
  profession: ['Инженер', 'Инженер-программист', 'Учитель', 'Преподаватель', 'Врач', 'Медицинская сестра',
    'Бухгалтер', 'Менеджер', 'Дизайнер', 'Исследователь', 'Студент', 'Школьник'],
};

function Field({ label, name, value, options = {} }: {
  label: string;
  name: string;
  value: unknown;
  options?: { type?: string; required?: boolean; auto?: string; placeholder?: string; min?: number; max?: string | number };
}) {
  const { type = 'text', required = false, auto, placeholder = '', min, max } = options;
  const id = `member-${name}`;
  const list = SUGGESTIONS[name];
  return (
    <div className="member-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        defaultValue={identifier(value)}
        required={required}
        autoComplete={auto}
        min={min !== undefined ? String(min) : undefined}
        max={max !== undefined ? String(max) : undefined}
        list={list ? `${id}-suggestions` : undefined}
        maxLength={type === 'text' || type === 'tel' ? 150 : undefined}
        placeholder={placeholder || undefined}
      />
      {list ? (
        <datalist id={`${id}-suggestions`}>
          {list.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
      ) : null}
    </div>
  );
}

type QuestionnaireSource = {
  person?: WalkParticipant;
  fromHistory?: HistoricRecord;
  fresh?: boolean;
  reuse?: boolean;
};

function questionnaireState(ctx: WalkCtx): QuestionnaireSource {
  const id = identifier(ctx.route.id);
  if (id.startsWith('past.')) {
    return { fromHistory: historic(ctx.state).find((record) => record.lookup === id.slice(5)), reuse: true };
  }
  if (!id || id === 'new') return { fresh: true };
  return { person: matchPerson(ctx.state, id) };
}

function Empty({ title, explanation, target = 'cabinet', label = 'К участникам' }: {
  title: string;
  explanation: string;
  target?: WalkPage;
  label?: string;
}) {
  return (
    <MemberPage heading={title} intro="" active="family">
      <section className="member-panel">
        <p>{explanation}</p>
        <MemberButton label={label} page={target} anchor={target === 'cabinet' ? 'member-family' : ''} style="primary" />
      </section>
    </MemberPage>
  );
}

export function WalkQuestionnairePage() {
  const ctx = useWalkCtx('questionnaire');
  // TODO: интерактив позже — id анкеты (/new, /past.<id>, /<id участника>) разбирается questionnaireState движка
  const { person, fromHistory, fresh, reuse } = questionnaireState(ctx);
  if (!person && !fromHistory && !fresh) {
    return (
      <WalkShell kind="public" page="questionnaire" ctx={ctx}>
        <Empty title="Анкета участника" explanation="Запись не найдена в этом аккаунте." />
      </WalkShell>
    );
  }
  const source: Partial<WalkParticipant> & Partial<HistoricRecord> = person || fromHistory || {};
  const sourceCount = Math.max(0, Number(source.participationCount) || 0);
  const count = reuse ? sourceCount + 1 : sourceCount || 1;
  const selected = identifier(reuse ? ctx.state.selectedRouteId : source.routeId || ctx.state.selectedRouteId);
  const selectedRoute = ctx.routeById(selected);
  const title = person ? 'Изменение анкеты' : 'Анкета участника';
  const routes = ctx.routes || [];
  const dateNow = new Date();
  const lastBirth = [
    dateNow.getFullYear(),
    String(dateNow.getMonth() + 1).padStart(2, '0'),
    String(dateNow.getDate()).padStart(2, '0'),
  ].join('-');
  const routeOptions = routes.map((route) => {
    const id = identifier(route.id);
    return (
      <option key={id} value={id} selected={id === selected || undefined}>
        {routeOption(ctx, route)}
      </option>
    );
  });
  return (
    <WalkShell kind="public" page="questionnaire" ctx={ctx}>
      <MemberPage heading={title} intro="Заполните данные и выберите маршрут." active="family">
        <form className="member-panel member-form" data-form="member-questionnaire">
          {fromHistory ? (
            <section className="member-check-source">
              <h2>Проверьте перенесённые данные</h2>
              <p>
                {fromHistory.year ? `Данные из анкеты за ${fromHistory.year} год.` : 'Данные из прошлой анкеты.'}
                {' '}
                Участие обновлено до {count}-го раза.
              </p>
            </section>
          ) : null}
          <div className="member-fields">
            <Field label="Фамилия" name="lastName" value={source.lastName} options={{ required: true, auto: 'family-name' }} />
            <Field label="Имя" name="firstName" value={source.firstName} options={{ required: true, auto: 'given-name' }} />
            <Field label="Отчество" name="middleName" value={source.middleName} options={{ auto: 'additional-name' }} />
            <Field label="Дата рождения" name="birthDate" value={source.birthDate} options={{ type: 'date', required: true, auto: 'bday', max: lastBirth }} />
            <Field label="Электронная почта" name="email" value={source.email} options={{ type: 'email', auto: 'email' }} />
            <Field label="Телефон" name="phone" value={source.phone} options={{ type: 'tel', auto: 'tel' }} />
            <Field label="Город" name="city" value={source.city} options={{ required: true, auto: 'address-level2', placeholder: 'Название города' }} />
            <Field label="Университет" name="university" value={source.university} options={{ auto: 'off', placeholder: 'Название вуза' }} />
            <Field label="Профессия" name="profession" value={source.profession} options={{ auto: 'off', placeholder: 'Начните вводить' }} />
            <Field label="Участвую в прогулке, раз" name="participationCount" value={count} options={{ type: 'number', min: 1, max: 100, required: true }} />
            <div className="member-field" id="member-route-field">
              <label htmlFor="member-route">Маршрут</label>
              <select id="member-route" name="routeId" aria-describedby="member-route-help" required defaultValue="">
                <option value="">Выберите маршрут</option>
                {routeOptions}
              </select>
              <p className="member-route-help" id="member-route-help" hidden>
                {selectedRoute ? routeOption(ctx, selectedRoute) : ''}
              </p>
            </div>
          </div>
          {fromHistory ? (
            <label className="member-choice">
              <input type="checkbox" name="reviewed" value="yes" required />
              <span>Подтверждаю актуальность данных</span>
            </label>
          ) : null}
          <MemberActions>
            <button className="member-button member-button--primary" type="submit">Сохранить анкету</button>
            <MemberButton label="К участникам" page="cabinet" anchor="member-family" />
          </MemberActions>
        </form>
      </MemberPage>
    </WalkShell>
  );
}
