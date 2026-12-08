// Вёрстка 2027 (designer mayprogulka-html-2027), страница history — конвертация из participantViews без изменения разметки.
import { Link } from 'react-router-dom';

import { useWalkCtx, walkHref, type WalkCtx, type WalkPage } from '../ctx';
import { WalkShell } from '../shell/WalkShell';
import type { SAMPLE_HISTORY, WalkState } from '../data';

/* ─── Хелперы вьюх участника (participantViews) — перенесены дословно ─── */

const ACCOUNT = 'local';

const identifier = (value: unknown): string => String(value ?? '');

type HistoricRecord = (typeof SAMPLE_HISTORY)[number] & { lookup: string; routeName?: string };

const historic = (state: WalkState): HistoricRecord[] =>
  (state.history || [])
    .map((item, index) => ({ ...item, lookup: identifier(item?.id ?? index) }))
    .filter((item) => item.accountId === ACCOUNT);

const fullName = (person: { firstName?: string; lastName?: string; middleName?: string }): string =>
  [person.firstName, person.lastName, person.middleName].filter(Boolean).join(' ');

const routeName = (ctx: WalkCtx, id: string): string => {
  const route = id && ctx.routeById(id);
  return route ? route.name || (route as { title?: string }).title || 'Выбранный маршрут' : '';
};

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

export function WalkHistoryPage() {
  const ctx = useWalkCtx('history');
  const records = historic(ctx.state);
  const body = records.length ? (
    <ul className="member-records">
      {records.map((record) => (
        <li className="member-record" key={record.lookup}>
          <div className="member-record-text">
            <h3>{fullName(record)}</h3>
            <p>
              {[
                record.year,
                record.routeName || routeName(ctx, record.routeId),
                record.participationCount ? `${record.participationCount}-е участие` : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
          <MemberButton label="Перенести данные" page="questionnaire" id={`past.${record.lookup}`} />
        </li>
      ))}
    </ul>
  ) : (
    <>
      <p>В аккаунте пока нет записей о прошлых прогулках.</p>
      <MemberButton label="Заполнить анкету" page="questionnaire" id="new" style="primary" />
    </>
  );
  return (
    <WalkShell kind="public" page="history" ctx={ctx}>
      <MemberPage heading="История участий" intro="Выберите прошлую запись, чтобы восстановить данные анкеты." active="history">
        <section className="member-panel">
          <h2>Прошлые участия</h2>
          {body}
        </section>
      </MemberPage>
    </WalkShell>
  );
}
