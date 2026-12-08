import { NavLink, Outlet, useNavigate } from 'react-router-dom';

import { useAuth } from '../../features/auth/AuthContext';
import { PageShell } from '../../shared/components/PageShell';
import { SiteFooter } from '../../shared/components/SiteFooter';
import { SiteHeader } from '../../shared/components/SiteHeader';
import { CABINET_COPY } from './content';

/**
 * Каркас личного кабинета: единая шапка сайта, табы «Моя прогулка» / «Профиль», выход.
 * Разметка перенесена из cabinet-*.html дизайн-макета.
 */
export function CabinetLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleExit = () => {
    logout();
    navigate('/login');
  };

  return (
    <PageShell page="cabinet">
      <SiteHeader signedIn={user !== null} />

      <nav className="cabinet-nav shell" aria-label="Личный кабинет">
        <div className="cabinet-nav-tabs" role="tablist" aria-label="Раздел кабинета">
          <NavLink
            to="journey"
            id="tab-journey"
            role="tab"
            aria-controls="cabinet-content"
            className={({ isActive }) => `cabinet-tab${isActive ? ' active' : ''}`}
          >
            {CABINET_COPY.page.journeyTitle}
          </NavLink>
          <NavLink
            to="profile"
            id="tab-profile"
            role="tab"
            aria-controls="cabinet-content"
            className={({ isActive }) => `cabinet-tab${isActive ? ' active' : ''}`}
          >
            {CABINET_COPY.page.profileTitle}
          </NavLink>
        </div>
        <button type="button" className="exit-link" onClick={handleExit}>
          {CABINET_COPY.actions.exit}
        </button>
      </nav>

      <main className="shell">
        <Outlet />
      </main>

      <SiteFooter />
    </PageShell>
  );
}
