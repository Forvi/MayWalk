import { SITE_LINKS } from './SiteHeader';

/**
 * Единый футер всех страниц сайта: копирайт, юридические ссылки, слоган.
 * Одна разметка и один набор стилей (.app-footer) для всех страниц.
 */
export function SiteFooter() {
  return (
    <footer className="app-footer shell">
      <p>© Майская прогулка, 2026 · Екатеринбург</p>
      <div className="app-footer-links">
        <a href={SITE_LINKS.privacy} target="_blank" rel="noopener noreferrer">
          Политика конфиденциальности
        </a>
        <a href={SITE_LINKS.consent} target="_blank" rel="noopener noreferrer">
          Обработка персональных данных
        </a>
      </div>
      <span className="app-footer-note">Встретимся на старте.</span>
    </footer>
  );
}
