// Вёрстка 2027 (designer mayprogulka-html-2027), страница print — конвертация из participantViews без изменения разметки.
import { Link } from 'react-router-dom';

import { useWalkCtx, walkHref, type WalkCtx, type WalkPage } from '../ctx';
import { WalkShell } from '../shell/WalkShell';
import type { WalkParticipant, WalkRoute, WalkState } from '../data';

/* ─── Хелперы вьюх участника (participantViews) — перенесены дословно ─── */

const ACCOUNT = 'local';

const identifier = (value: unknown): string => String(value ?? '');

const owned = (state: WalkState): WalkParticipant[] =>
  (state.participants || []).filter((person) => person?.accountId === ACCOUNT);

const fullName = (person: { firstName?: string; lastName?: string; middleName?: string }): string =>
  [person.firstName, person.lastName, person.middleName].filter(Boolean).join(' ');

const routeName = (ctx: WalkCtx, id: string): string => {
  const route = id && ctx.routeById(id);
  return route ? route.name || (route as { title?: string }).title || 'Выбранный маршрут' : '';
};

const archiveLabel = (ctx: WalkCtx, route?: WalkRoute): string =>
  route?.year && Number(route.year) < Number(ctx.state.event?.year || 2027) ? `Архив ${route.year}` : '';

const readableDate = (value: unknown): string => {
  if (!value) return '';
  const parts = identifier(value).split('-');
  return parts.length === 3 ? [parts[2], parts[1], parts[0]].join('.') : identifier(value);
};

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (ch) => ( { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] ?? ch ));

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

export function WalkPrintPage() {
  const ctx = useWalkCtx('print');
  const group = identifier(ctx.route.id);
  const mine = owned(ctx.state);
  const paid = mine.filter((person) => person.paid);
  const picked = group ? paid.filter((person) => identifier(person.groupId) === group || identifier(person.id) === group) : paid;
  // TODO: интерактив позже — id заказа в пути (/print/<groupId>) выбирает анкеты конкретного заказа
  if (!picked.length) {
    return (
      <WalkShell kind="public" page="print" ctx={ctx}>
        <Empty title="Анкеты после оплаты" explanation="Оплаченные анкеты появятся после оформления участия." target="payment" label="К оплате" />
      </WalkShell>
    );
  }
  const sheets = picked.map((person) => {
    const items = ([
      ['Номер анкеты', person.formNo],
      ['Номер участника', person.participantNo],
      ['Маршрут', [routeName(ctx, person.routeId), archiveLabel(ctx, ctx.routeById(person.routeId))].filter(Boolean).join(' · ')],
      ['Дата рождения', readableDate(person.birthDate)],
      ['Город', person.city],
    ] as Array<[string, string]>).filter(([, value]) => value !== undefined && value !== null && identifier(value) !== '');
    const barcode = person.formNo ? ctx.barcode(identifier(person.formNo)) : '';
    return (
      <article className="member-panel member-print-document" key={person.id}>
        <div className="member-print-name">
          <h2>{fullName(person)}</h2>
          <p>Майская прогулка · 2027</p>
        </div>
        <dl>
          {items.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{identifier(value)}</dd>
            </div>
          ))}
        </dl>
        {barcode ? (
          <figure
            className="member-barcode"
            dangerouslySetInnerHTML={{ __html: `${barcode}<figcaption>${escapeHtml(identifier(person.formNo))}</figcaption>` }}
          />
        ) : null}
        <p className="member-signature">
          Подпись участника
          <span aria-hidden="true" />
        </p>
      </article>
    );
  });
  return (
    <WalkShell kind="public" page="print" ctx={ctx}>
      <MemberPage
        heading="Анкеты после оплаты"
        intro="Подпишите распечатанные анкеты и предъявите их для получения карт на старте."
        active="family"
        className="member-print-page"
      >
        <section className="member-panel member-print-toolbar">
          <h2>Документы заказа</h2>
          <p>
            Анкет к печати — {picked.length}
            {group && picked[0].groupNo ? ` · Заказ ${picked[0].groupNo}` : ''}.
          </p>
          <MemberActions>
            <button type="button" className="member-button member-button--primary" data-action="member-print">
              Распечатать анкеты
            </button>
            <button
              type="button"
              className="member-button member-button--secondary"
              data-action="member-pdf"
              aria-controls="member-pdf-note"
              aria-expanded={false}
            >
              Скачать все одним PDF
            </button>
            <MemberButton label="К участникам" page="cabinet" anchor="member-family" />
          </MemberActions>
          <p id="member-pdf-note" role="status" hidden>
            В один PDF входят анкеты всех участников заказа, каждая на отдельной странице.
          </p>
        </section>
        <section className="member-print-documents" aria-label="Анкеты заказа">{sheets}</section>
      </MemberPage>
    </WalkShell>
  );
}
