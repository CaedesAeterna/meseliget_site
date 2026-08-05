import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import AboutPage from './pages/AboutPage'
import TeamPage from './pages/TeamPage'
import TeamMemberPage from './pages/TeamMemberPage'
import ActivitiesPage from './pages/ActivitiesPage'
import ActivityDetailPage from './pages/ActivityDetailPage'
import ProjectsPage from './pages/ProjectsPage'
import ProjectDetailPage from './pages/ProjectDetailPage'
import PublicationsPage from './pages/PublicationsPage'
import PartnersPage from './pages/PartnersPage'
import ContactPage from './pages/ContactPage'

// HashRouter keeps routing entirely client-side (URLs look like `/#/rolunk`), so
// the static build works on any host — the cPanel docroot, GitHub Pages, Netlify —
// with no server-side redirect/rewrite config. Same approach as the ECA site.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        {/* Shared layout (header + footer) wraps every page via <Outlet />. */}
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/rolunk" element={<AboutPage />} />
          <Route path="/csapatunk" element={<TeamPage />} />
          <Route path="/csapatunk/:slug" element={<TeamMemberPage />} />
          <Route path="/foglalkozasok" element={<ActivitiesPage />} />
          <Route path="/foglalkozasok/:slug" element={<ActivityDetailPage />} />
          <Route path="/projektek" element={<ProjectsPage />} />
          <Route path="/projektek/:slug" element={<ProjectDetailPage />} />
          <Route path="/kiadvanyok" element={<PublicationsPage />} />
          <Route path="/tarskozossegek" element={<PartnersPage />} />
          <Route path="/kapcsolat" element={<ContactPage />} />
          {/* Unknown paths fall back to the home page. */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
