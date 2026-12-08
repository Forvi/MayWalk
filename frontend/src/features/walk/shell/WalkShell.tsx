import { useEffect, useRef, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { ASSETS } from '../data';
import type { WalkCtx, WalkKind, WalkPage } from '../ctx';

/**
 * Каркас страниц 2027 — перенос шаблонов дизайнера (brand, publicHeader,
 * staffHeader, footer, render) без изменения разметки и классов.
 * Оболочка вешает data-page/data-kind на корень (.walk-root) и body —
 * как рендер движка (document.body.dataset.page).
 */

function Brand({ target }: { target: string }) {
  return (
    <Link className="walk-brand" to={target} aria-label="Майская прогулка, начало">
      <img src={ASSETS.mark} alt="" width={42} height={42} />
      <span>
        майская
        <br />
        прогулка
      </span>
    </Link>
  );
}

const HEADER_MENU: Array<[string, string]> = [
  ['О прогулке', '/#about'],
  ['Маршруты', '/#routes'],
  ['В цифрах', '/#stats'],
  ['Личный кабинет', '/cabinet'],
];

function PublicHeader() {
  const location = useLocation();
  const scrollHome = (event: ReactMouseEvent<HTMLAnchorElement>, anchor: string) => {
    // повторный клик по секции, когда мы уже на главной: hash не меняется,
    // поэтому скроллим вручную вместо полагания на router
    if (location.pathname !== '/') return;
    event.preventDefault();
    history.replaceState(null, '', `/#${anchor}`);
    document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' });
  };
  return (
    <header className="walk-topbar">
      <div className="walk-top-inner">
        <Brand target="/" />
        <nav className="walk-wide-nav" aria-label="Главная навигация">
          {HEADER_MENU.map(([label, link]) => (
            <Link
              key={link}
              to={link}
              aria-current={location.pathname + location.hash === link ? 'page' : undefined}
              onClick={link.startsWith('/#') ? (event) => scrollHome(event, link.slice(2)) : undefined}
            >
              {label}
            </Link>
          ))}
          <Link className="action walk-top-join" to="/cabinet">
            Принять участие
          </Link>
        </nav>
        <details className="walk-narrow-nav">
          <summary>Меню</summary>
          <nav aria-label="Главная навигация на телефоне">
            {HEADER_MENU.map(([label, link]) => (
              <Link
                key={link}
                to={link}
                onClick={link.startsWith('/#') ? (event) => scrollHome(event, link.slice(2)) : undefined}
              >
                {label}
              </Link>
            ))}
            <Link className="action walk-top-join" to="/cabinet">
              Принять участие
            </Link>
          </nav>
        </details>
      </div>
    </header>
  );
}

function StaffHeader() {
  return (
    <header className="walk-topbar walk-topbar--staff">
      <div className="walk-top-inner">
        <Brand target="/staff/organizer" />
        <a className="walk-staff-origin" href="/staff/organizer">
          Кабинет организатора
        </a>
      </div>
    </header>
  );
}

function Footer({ kind }: { kind: WalkKind }) {
  if (kind === 'staff') return <footer className="walk-footer container">Майская прогулка · Екатеринбург</footer>;
  return (
    <footer className="walk-footer container">
      <div>
        <Brand target="/" />
        <p>Екатеринбург</p>
      </div>
      <nav aria-label="Документы и контакты">
        <Link to="/info/organizers">Организаторы</Link>
        <a href="mailto:mayprogulka@yandex.ru">Электронная почта</a>
        <a href="https://vk.com/mayprogulka">ВКонтакте</a>
        <Link to="/info/privacy">Политика обработки персональных данных</Link>
        <Link to="/info/offer">Договор-оферта</Link>
      </nav>
    </footer>
  );
}

type WalkShellProps = {
  kind: WalkKind;
  page: WalkPage;
  /** Главная сцена: контент в .walk-scroll-area + плавающая кнопка «Принять участие». */
  stick?: boolean;
  ctx: WalkCtx;
  children: ReactNode;
};

export function WalkShell({ kind, page, stick = false, ctx, children }: WalkShellProps) {
  const mainRef = useRef<HTMLElement>(null);

  // как render() движка: body несёт страницу и тип для CSS (body[data-…]).
  // Значения data-page неймспейсим walk-* — иначе скины старых страниц
  // (stage-original: :is([data-page=registration],[data-page=cabinet]) …)
  // перехватывают разметку 2027 и ломают цвета кнопок.
  useEffect(() => {
    const body = document.body;
    const nsPage = `walk-${page}`;
    body.dataset.page = nsPage;
    body.dataset.kind = kind;
    return () => {
      delete body.dataset.page;
      delete body.dataset.kind;
    };
  }, [page, kind]);

  const jumpMain = () => mainRef.current?.focus({ preventScroll: true });

  return (
    <div className="walk-root" data-page={`walk-${page}`} data-kind={kind}>
      {(
        <a
          className="walk-skip"
          href="#walk-main"
          onClick={(event) => {
            event.preventDefault();
            jumpMain();
          }}
        >
          К содержанию
        </a>
      )}
      {(kind === 'staff' ? <StaffHeader /> : <PublicHeader />)}
      <main id="walk-main" tabIndex={-1} ref={mainRef}>
        {stick ? <div className="walk-scroll-area">{children}</div> : children}
      </main>
      <Footer kind={kind} />
      {stick && (
        <nav className="walk-mobile-join" aria-label="Участие">
          <Link className="action" to={ctx.href('cabinet')}>
            Принять участие
          </Link>
        </nav>
      )}
    </div>
  );
}
