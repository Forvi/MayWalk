import { Link } from 'react-router-dom';

import { useAuth } from '../auth/AuthContext';
import { FlowerMark } from '../../shared/components/BrandMark';
import { PageShell } from '../../shared/components/PageShell';
import { SiteFooter } from '../../shared/components/SiteFooter';
import { SiteHeader } from '../../shared/components/SiteHeader';

/**
 * Главная страница. Сейчас — заглушка: регистрация и вход вынесены
 * в отдельные «паспортные» страницы (/register, /login), поэтому с главной
 * только переходы на них. Контентная витрина появится по макету дизайнера.
 */
export function HomePage() {
  const { user } = useAuth();

  return (
    <PageShell page="registration">
      <SiteHeader signedIn={user !== null} />

      <main>
        <section className="registration-lead shell" aria-labelledby="home-title">
          <h1 id="home-title">
            <span>ТВОЯ</span>{' '}
            <span className="title-tail">
              ПРОГУЛ<span className="word-ending">КА</span>
            </span>
          </h1>
          <FlowerMark className="lead-mark" size={105} />
        </section>

        <section className="registration-outro shell" aria-label="Участие в прогулке">
          <p className="outro-title">Каждый идёт своим ходом</p>
          <p>Лесные тропы, городские маршруты и день, который хочется провести на ногах.</p>
        </section>

        <section className="shell" aria-label="Вход и регистрация">
          {user ? (
            <div className="home-actions">
              <Link to="/cabinet/journey">Перейти в личный кабинет</Link>
            </div>
          ) : (
            <div className="home-actions">
              <Link to="/register">Зарегистрироваться</Link>
              <Link to="/login">Войти</Link>
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </PageShell>
  );
}
