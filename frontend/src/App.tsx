import { BrowserRouter, Route, Routes } from 'react-router-dom';

import { AuthProvider } from './features/auth/AuthContext';
import { GuestRoute } from './app/GuestRoute';
import { ProtectedRoute } from './app/ProtectedRoute';
import { LoginPage } from './features/auth/pages/LoginPage';
import { NotFoundPage } from './app/NotFoundPage';
import { RecoveryPage } from './features/auth/pages/RecoveryPage';
import { RegisterPage } from './features/auth/pages/RegisterPage';
import { CabinetLayout } from './features/cabinet/CabinetLayout';
import { JourneyPage } from './features/cabinet/pages/JourneyPage';
import { ProfilePage } from './features/cabinet/pages/ProfilePage';
import { WalkHomePage } from './features/walk/pages/WalkHomePage';
import { WalkRoutePage } from './features/walk/pages/WalkRoutePage';
import { WalkInfoPage } from './features/walk/pages/WalkInfoPage';
import { WalkCabinetPage } from './features/walk/pages/WalkCabinetPage';
import { WalkQuestionnairePage } from './features/walk/pages/WalkQuestionnairePage';
import { WalkHistoryPage } from './features/walk/pages/WalkHistoryPage';
import { WalkPaymentPage } from './features/walk/pages/WalkPaymentPage';
import { WalkPrintPage } from './features/walk/pages/WalkPrintPage';
import { WalkOrganizerPage } from './features/walk/pages/staff/WalkOrganizerPage';
import { WalkCheckpointPage } from './features/walk/pages/staff/WalkCheckpointPage';
import { WalkPaperPage } from './features/walk/pages/staff/WalkPaperPage';
import { WalkMatchPage } from './features/walk/pages/staff/WalkMatchPage';
import { WalkNumbersPage } from './features/walk/pages/staff/WalkNumbersPage';
import { WalkProgressPage } from './features/walk/pages/staff/WalkProgressPage';
import { WalkAdminPage } from './features/walk/pages/staff/WalkAdminPage';

/**
 * Корневой компонент: провайдер авторизации и карта маршрутов.
 *
 * Публичные страницы (вёрстка 2027, features/walk):
 *   /                              — главная-витрина (hero, маршруты, спонсоры, FAQ)
 *   /routes/:routeId               — страница маршрута
 *   /info/:infoId                  — «О прогулке» (about, participants, start, faq, …)
 *   /login, /register, /recovery   — «паспортные» страницы входа (только для гостей)
 *   /cabinet                       — личный кабинет (вёрстка 2027)
 *   /cabinet/anketa|oplata|istoriya|pechat — анкета, оплата, история, печать
 * Кабинет предыдущего этапа (демо-логика, переносится на вёрстку 2027 позже):
 *   /cabinet/journey, /cabinet/profile
 * Служебные страницы (organizers/staff):
 *   /staff/organizer|checkpoint|paper|match|numbers|progress|admin
 */
export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<WalkHomePage />} />
          <Route path="/routes/:routeId" element={<WalkRoutePage />} />
          <Route path="/info/:infoId" element={<WalkInfoPage />} />
          <Route
            path="/login"
            element={
              <GuestRoute>
                <LoginPage />
              </GuestRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestRoute>
                <RegisterPage />
              </GuestRoute>
            }
          />
          <Route
            path="/recovery"
            element={
              <GuestRoute>
                <RecoveryPage />
              </GuestRoute>
            }
          />
          <Route path="/cabinet" element={<WalkCabinetPage />} />
          <Route path="/cabinet/anketa" element={<WalkQuestionnairePage />} />
          <Route path="/cabinet/oplata" element={<WalkPaymentPage />} />
          <Route path="/cabinet/istoriya" element={<WalkHistoryPage />} />
          <Route path="/cabinet/pechat" element={<WalkPrintPage />} />
          <Route
            path="/cabinet/journey"
            element={
              <ProtectedRoute>
                <CabinetLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<JourneyPage />} />
          </Route>
          <Route
            path="/cabinet/profile"
            element={
              <ProtectedRoute>
                <CabinetLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<ProfilePage />} />
          </Route>
          <Route path="/staff/organizer" element={<WalkOrganizerPage />} />
          <Route path="/staff/checkpoint" element={<WalkCheckpointPage />} />
          <Route path="/staff/paper" element={<WalkPaperPage />} />
          <Route path="/staff/match" element={<WalkMatchPage />} />
          <Route path="/staff/numbers" element={<WalkNumbersPage />} />
          <Route path="/staff/progress" element={<WalkProgressPage />} />
          <Route path="/staff/admin" element={<WalkAdminPage />} />
          <Route path="/staff/admin/:adminId" element={<WalkAdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
