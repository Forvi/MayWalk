import { Link } from 'react-router-dom';

import { BrandMark } from './BrandMark';

/** Внешние ссылки на действующий сайт mayprogulka.ru: контентные страницы там, пока не перенесены. */
export const SITE_LINKS = {
  about: 'https://mayprogulka.ru/about/uchast/',
  routes: 'https://mayprogulka.ru/about/distance/',
  faq: 'https://mayprogulka.ru/faq',
  privacy: 'https://mayprogulka.ru/about/pdpol/',
  consent: 'https://mayprogulka.ru/about/pdsogl/',
} as const;

type SiteHeaderProps = {
  /** Вошедший участник: в шапке появляется «Личный кабинет» вместо «Войти». */
  signedIn: boolean;
};

/**
 * Единая шапка всех страниц сайта: бренд, основная навигация, помощь и вход/кабинет.
 * Одна разметка и один набор стилей (.app-*) — шапка одинакова на главной,
 * паспортных страницах и в кабинете на любой ширине экрана.
 */
export function SiteHeader({ signedIn }: SiteHeaderProps) {
  return (
    <header className="app-header shell">
      <Link className="app-brand" to="/" aria-label="Майская прогулка — главная">
        <BrandMark />
        <span className="app-brand-name">
          майская
          <br />
          прогулка.
        </span>
      </Link>

      <nav className="app-nav" aria-label="Основная навигация">
        <Link to="/">Главная</Link>
        <a href={SITE_LINKS.about}>О прогулке</a>
        <a href={SITE_LINKS.routes}>Маршруты</a>
      </nav>

      <div className="app-header-links">
        <a
          className="app-help"
          href={SITE_LINKS.faq}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="FAQ — частые вопросы"
        >
          <span className="app-help-text">FAQ</span>{' '}
          <span className="app-help-icon" aria-hidden="true">?</span>
        </a>
        {signedIn ? (
          <Link className="app-signin" to="/cabinet/journey">
            Личный кабинет
          </Link>
        ) : (
          <Link className="app-signin" to="/login">
            Войти
          </Link>
        )}
      </div>
    </header>
  );
}
