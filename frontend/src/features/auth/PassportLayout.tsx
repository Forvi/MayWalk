import { NavLink } from 'react-router-dom';

import type { ReactNode } from 'react';

import { useAuth } from './AuthContext';
import { PageShell } from '../../shared/components/PageShell';
import { SiteFooter } from '../../shared/components/SiteFooter';
import { SiteHeader } from '../../shared/components/SiteHeader';

type PassportLayoutProps = {
  children: ReactNode;
  /** Заголовок вкладки, которая подсвечена в табах (login/register). */
  activeTab: 'login' | 'register';
};

/**
 * Постерная графика «маршрута»: в оригинальной концепции — фоновые PNG
 * из дизайн-макета (задаются стилями .poster-art). SVG-карта относилась
 * к авторской концепции и удалена вместе с ней.
 */
function PosterArt() {
  return <div className="poster-art" aria-hidden="true" />;
}

/**
 * «Паспортная» страница входа: единая шапка сайта, постер, бланк-паспорт с формой.
 * Разметка из auth-original-*.html дизайн-макета (оригинальная концепция).
 * Вход через Яндекс ID — общий YandexIdButton (ссылка на бэкенд).
 */
export function PassportLayout({ children, activeTab }: PassportLayoutProps) {
  const { user } = useAuth();

  return (
    <PageShell page="auth">
      <SiteHeader signedIn={user !== null} />

      <main className="access-stage shell">
        <section className="poster" aria-label="Майская прогулка в Екатеринбурге">
          <h2 className="poster-title">
            <span>Пора</span>
            <span>гулять</span>
          </h2>
          <p className="poster-description">
            Лесные тропы, городские маршруты и день, который хочется провести на ногах.
          </p>
          <PosterArt />
          <div className="poster-note">
            <span>
              <strong>У каждого свой темп.</strong>
              <br />
              У всех — своя Майская прогулка.
            </span>
          </div>
        </section>

        <section className="passport" aria-labelledby="form-title">
          <div className="auth-tabs" role="tablist" aria-label="Вход или регистрация">
            <NavLink
              to="/login"
              id="tab-login"
              role="tab"
              tabIndex={activeTab === 'login' ? 0 : -1}
              className={`auth-tab${activeTab === 'login' ? ' active' : ''}`}
              aria-selected={activeTab === 'login'}
              aria-controls="auth-content"
            >
              Вход
            </NavLink>
            <NavLink
              to="/register"
              id="tab-register"
              role="tab"
              className={`auth-tab${activeTab === 'register' ? ' active' : ''}`}
              aria-selected={activeTab === 'register'}
              aria-controls="auth-content"
              tabIndex={activeTab === 'register' ? 0 : -1}
            >
              Регистрация
            </NavLink>
          </div>
          <div id="auth-content" data-auth-panel="" role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
            {children}
          </div>
        </section>
      </main>

      <SiteFooter />
    </PageShell>
  );
}
