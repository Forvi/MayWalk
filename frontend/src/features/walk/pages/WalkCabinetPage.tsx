// Вёрстка 2027 (designer mayprogulka-html-2027), страница cabinet — конвертация из participantViews без изменения разметки.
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

const participantCount = (count: number): string => {
  const term = new Intl.PluralRules('ru').select(count);
  return `${count} ${( { one: 'участник', few: 'участника', many: 'участников' } as Record<string, string> )[term] || 'участника'}`;
};

const routeName = (ctx: WalkCtx, id: string): string => {
  const route = id && ctx.routeById(id);
  return route ? route.name || (route as { title?: string }).title || 'Выбранный маршрут' : '';
};

const archiveLabel = (ctx: WalkCtx, route?: WalkRoute): string =>
  route?.year && Number(route.year) < Number(ctx.state.event?.year || 2027) ? `Архив ${route.year}` : '';

const routeText = (ctx: WalkCtx, id: string): string => {
  const route = id && ctx.routeById(id);
  if (!route) return 'Маршрут не выбран';
  return [`Маршрут «${routeName(ctx, id)}»`, archiveLabel(ctx, route)].filter(Boolean).join(' · ');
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

function MemberBadge({ label, kind = '' }: { label: string; kind?: string }) {
  return <span className={`member-badge${kind ? ` member-badge--${kind}` : ''}`}>{label}</span>;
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

function ChosenRoute({ ctx }: { ctx: WalkCtx }) {
  const route = ctx.state.selectedRouteId && ctx.routeById(ctx.state.selectedRouteId);
  if (!route) {
    return (
      <section className="member-panel member-route">
        <div>
          <h2>Маршрут сезона</h2>
          <p>Выберите дистанцию, чтобы добавить её в анкету участника.</p>
        </div>
        <MemberButton label="Выбрать маршрут" page="home" anchor="routes" style="primary" />
      </section>
    );
  }
  const routeId = route.id || ctx.state.selectedRouteId;
  const distance = identifier(route.distance);
  const number = distance && (/км$/i.test(distance) ? distance : `${distance} км`);
  const period = archiveLabel(ctx, route);
  return (
    <section className="member-panel member-route">
      {number ? <div className="member-distance">{identifier(number)}</div> : null}
      <div className="member-route-copy">
        <h2>{route.name || (route as { title?: string }).title}</h2>
        <p>{period ? `Выбранный маршрут для новой анкеты · ${period}` : 'Выбранный маршрут для новой анкеты.'}</p>
        <MemberActions>
          <MemberButton label="О маршруте" page="route" id={routeId} />
          <MemberButton label="Сменить маршрут" page="home" anchor="routes" style="primary" />
        </MemberActions>
      </div>
    </section>
  );
}

export function WalkCabinetPage() {
  const ctx = useWalkCtx('cabinet');
  const current = owned(ctx.state);
  const unpaid = current.filter((person) => !person.paid && ctx.routeById(person.routeId));
  const paid = current.filter((person) => person.paid);
  const records = current.map((person, index) => (
    <li className="member-record" key={person.id ?? `record-${index}`}>
      <div className="member-record-text">
        <h3>{fullName(person)}</h3>
        <p>{routeText(ctx, person.routeId)}</p>
        <MemberBadge
          label={person.paid ? 'Оплачено' : ctx.routeById(person.routeId) ? 'Готово к оплате' : 'Выберите маршрут'}
          kind={person.paid ? 'paid' : ''}
        />
      </div>
      <MemberActions>
        <MemberButton label="Изменить анкету" page="questionnaire" id={person.id ?? ''} />
        <MemberButton label="Сменить маршрут" page="questionnaire" id={person.id ?? ''} anchor="member-route-field" />
      </MemberActions>
    </li>
  ));
  const family = (
    <div className="member-layout member-layout--family">
      <section className="member-panel">
        <h2>Семейные записи</h2>
        {records.length ? (
          <ul className="member-records">{records}</ul>
        ) : (
          <p>Добавьте свою анкету или оформите участие за близких.</p>
        )}
        <MemberActions>
          <MemberButton label="Добавить участника" page="questionnaire" id="new" style="primary" />
          <MemberButton label="Выбрать из истории" page="history" />
        </MemberActions>
      </section>
      <section className="member-panel member-panel--aside">
        <h2>Оплата семьи</h2>
        {unpaid.length ? (
          <>
            <p className="member-emphasis">К оплате — {participantCount(unpaid.length)}</p>
            <p>Выберите, за кого оформить участие одним заказом.</p>
            <MemberButton label="Выбрать участников" page="payment" style="primary" />
          </>
        ) : paid.length ? (
          <p>Оплата отмечена. Анкеты готовы к печати.</p>
        ) : (
          <p>Добавьте участников, чтобы собрать заказ.</p>
        )}
        {paid.length ? <MemberButton label="Открыть анкеты" page="print" /> : null}
      </section>
    </div>
  );
  // TODO: интерактив позже — вкладка «Участники» включается якорем #member-family из движка
  const isFamily = ctx.route.anchor === 'member-family';
  return (
    <WalkShell kind="public" page="cabinet" ctx={ctx}>
      <MemberPage
        heading={isFamily ? 'Участники' : 'Моя прогулка'}
        intro="Сезон 2027. Оформляйте участие за себя и близких из одного аккаунта."
        active={isFamily ? 'family' : 'journey'}
        id={isFamily ? 'member-family' : ''}
      >
        {isFamily ? null : <ChosenRoute ctx={ctx} />}
        {family}
      </MemberPage>
    </WalkShell>
  );
}
