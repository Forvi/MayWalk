// Вёрстка 2027 (designer mayprogulka-html-2027), страница payment — конвертация из participantViews без изменения разметки.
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

export function WalkPaymentPage() {
  const ctx = useWalkCtx('payment');
  const current = owned(ctx.state);
  const unpaid = current.filter((person) => !person.paid && ctx.routeById(person.routeId));
  const paid = current.filter((person) => person.paid);
  // TODO: интерактив позже — ветки пустого заказа движка (выбор маршрута / печать / добавление участников)
  if (!unpaid.length) {
    return (
      <WalkShell kind="public" page="payment" ctx={ctx}>
        {current.some((person) => !person.paid) ? (
          <Empty title="Оплата участия" explanation="Выберите маршрут в анкете каждого участника заказа." />
        ) : paid.length ? (
          <Empty title="Оплата участия" explanation="Участие оплачено. Анкеты уже можно распечатать." target="print" label="Открыть анкеты" />
        ) : (
          <Empty title="Оплата участия" explanation="Добавьте хотя бы одного участника, чтобы создать заказ." target="questionnaire" label="Заполнить анкету" />
        )}
      </WalkShell>
    );
  }
  return (
    <WalkShell kind="public" page="payment" ctx={ctx}>
      <MemberPage heading="Оплата участия" intro="Выберите анкеты для оформления одним заказом." active="family">
        <form className="member-layout member-layout--payment" data-form="member-payment">
          <section className="member-panel">
            <h2>Участники заказа</h2>
            <ul className="member-order">
              {unpaid.map((person) => (
                <li key={person.id}>
                  <label className="member-choice member-order-row">
                    <input type="checkbox" name="participantId" value={identifier(person.id)} defaultChecked />
                    <span className="member-order-person">
                      <strong>{fullName(person)}</strong>
                      <span>{routeText(ctx, person.routeId)}</span>
                    </span>
                    <span className="member-fee" aria-label="Взнос не объявлен">— ₽</span>
                  </label>
                </li>
              ))}
            </ul>
            <MemberButton label="Изменить анкеты" page="cabinet" anchor="member-family" />
          </section>
          <section className="member-panel member-panel--aside">
            <h2>К оплате</h2>
            <p className="member-payment-value" aria-label="Взнос не объявлен">— ₽</p>
            <p data-member-order-count="" aria-live="polite">В заказе {participantCount(unpaid.length)}</p>
            <p>Суммы появятся после публикации взносов за 2027 год. Сейчас можно отметить заказ для печати анкет.</p>
            <button type="submit" className="member-button member-button--primary" aria-label="Отметить заказ как оплаченный">
              Отметить оплату
            </button>
          </section>
        </form>
      </MemberPage>
    </WalkShell>
  );
}
