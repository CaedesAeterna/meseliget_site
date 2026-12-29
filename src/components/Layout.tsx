import { useEffect, useState, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import meseligetLogo from '../assets/logo/meseliget-logo.png'
import { useContent, type Content } from '../lib/content'
import { FacebookIcon, YouTubeIcon } from './links'

type NavChild = { to: string; label: string }
type NavItem = { to: string; key: string; children?: NavChild[] }

// Top-level navigation, mirroring the live meseligetalapitvany.hu menu. What the
// CMS adds to the team, activities or projects appears in their dropdowns.
function navItems({ team, activities, projects, events }: Content): NavItem[] {
  const children = (path: string, items: { id: string; label: string }[]) =>
    items.length > 0 ? items.map((i) => ({ to: `${path}/${i.id}`, label: i.label })) : undefined
  return [
    { to: '/', key: 'nav.home' },
    { to: '/rolunk', key: 'nav.about' },
    { to: '/csapatunk', key: 'nav.team', children: children('/csapatunk', team.map((m) => ({ id: m.id, label: m.name }))) },
    {
      to: '/foglalkozasok',
      key: 'nav.activities',
      children: children('/foglalkozasok', activities.map((a) => ({ id: a.id, label: a.title }))),
    },
    { to: '/projektek', key: 'nav.projects', children: children('/projektek', projects.map((p) => ({ id: p.id, label: p.title }))) },
    ...(events.length > 0 ? [{ to: '/esemenyek', key: 'nav.events' }] : []),
    { to: '/kiadvanyok', key: 'nav.publications' },
    { to: '/tarskozossegek', key: 'nav.partners' },
    { to: '/kapcsolat', key: 'nav.contact' },
  ]
}

const Caret = () => (
  <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-3.5 w-3.5">
    <path d="M5.5 7.5 10 12l4.5-4.5z" />
  </svg>
)

// Desktop pill link — active/hover renders as an aqua pill, matching the WP theme.
// Tighter below xl, where all nine entries would not fit otherwise.
const pillClass = ({ isActive }: { isActive: boolean }) =>
  'rounded-full px-2 py-1.5 font-display text-[0.95rem] font-medium transition-colors xl:px-3 ' +
  (isActive ? 'bg-aqua text-ink' : 'text-ink hover:bg-aqua/50')

export default function Layout() {
  const { t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [openGroup, setOpenGroup] = useState<string | null>(null)
  const location = useLocation()
  const navigation = useNavigationType()
  const content = useContent()
  const nav = navItems(content)

  // Close the mobile menu (and any expanded group) whenever the route changes,
  // and start a newly opened page at its top. Back and forward keep their place.
  useEffect(() => {
    setMenuOpen(false)
    setOpenGroup(null)
    if (navigation !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname, navigation])

  return (
    <>
      {/* White header floating over the mint page, with a soft shadow. */}
      <header className="sticky top-0 z-30 border-b border-aqua/40 bg-white/95 shadow-sm backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
          {/* Logo — links home. */}
          <NavLink to="/" className="shrink-0" aria-label={t('brand.name')}>
            <img src={meseligetLogo} alt={content.site.contact.org} className="h-11 w-auto sm:h-14" />
          </NavLink>

          {/* Desktop navigation */}
          <div className="hidden items-center gap-0.5 lg:flex">
            {nav.map((item) =>
              item.children ? (
                <div key={item.key} className="group relative">
                  <NavLink to={item.to} className={pillClass}>
                    <span className="inline-flex items-center gap-1">
                      {t(item.key)}
                      <Caret />
                    </span>
                  </NavLink>
                  {/* Dropdown — shown on hover or keyboard focus within the group. */}
                  <div className="invisible absolute left-0 top-full z-20 max-h-[75vh] w-max min-w-56 max-w-xs translate-y-1 overflow-y-auto rounded-xl border border-aqua/40 bg-white p-2 opacity-0 shadow-lg transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                    {item.children.map((c) => (
                      <NavLink
                        key={c.to}
                        to={c.to}
                        className="block rounded-lg px-3 py-2 text-sm text-ink transition-colors hover:bg-aqua/40"
                      >
                        {c.label}
                      </NavLink>
                    ))}
                  </div>
                </div>
              ) : (
                <NavLink key={item.key} to={item.to} className={pillClass} end={item.to === '/'}>
                  {t(item.key)}
                </NavLink>
              ),
            )}
          </div>

          {/* Mobile: hamburger */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Menü"
            aria-expanded={menuOpen}
            className="grid h-11 w-11 place-items-center rounded-lg text-ink transition-colors hover:bg-aqua/40 lg:hidden"
          >
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </nav>

        {/* Mobile menu panel */}
        {menuOpen && (
          <div className="border-t border-aqua/40 bg-white lg:hidden">
            <div className="mx-auto max-w-7xl px-5 py-3">
              {nav.map((item) => (
                <div key={item.key} className="border-b border-aqua/20 last:border-0">
                  <div className="flex items-center justify-between">
                    <NavLink
                      to={item.to}
                      className="block flex-1 py-3 font-display text-base font-medium text-ink"
                    >
                      {t(item.key)}
                    </NavLink>
                    {item.children && (
                      <button
                        type="button"
                        onClick={() => setOpenGroup((g) => (g === item.key ? null : item.key))}
                        aria-label="Almenü"
                        aria-expanded={openGroup === item.key}
                        className="grid h-9 w-9 place-items-center rounded-md text-muted hover:bg-aqua/30"
                      >
                        <span className={openGroup === item.key ? 'rotate-180 transition-transform' : 'transition-transform'}>
                          <Caret />
                        </span>
                      </button>
                    )}
                  </div>
                  {item.children && openGroup === item.key && (
                    <div className="pb-2 pl-4">
                      {item.children.map((c) => (
                        <NavLink key={c.to} to={c.to} className="block py-2 text-sm text-muted hover:text-brand">
                          {c.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <SiteFooter />
    </>
  )
}

// Widget-style heading with a short aqua underline, echoing the WP footer titles.
function FooterHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="font-display text-lg font-semibold uppercase tracking-wide text-white">
      {children}
      <span className="mt-2 block h-0.5 w-10 bg-aqua" />
    </h3>
  )
}

function SiteFooter() {
  const { t } = useTranslation()
  const { contact } = useContent().site
  return (
    <footer className="bg-footer text-white/85">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {/* Rólunk */}
        <div className="space-y-4">
          <FooterHeading>{t('footer.aboutTitle')}</FooterHeading>
          <p className="whitespace-pre-line text-sm leading-relaxed">{contact.footerText}</p>
          <NavLink to="/rolunk" className="inline-block text-sm font-semibold text-aqua hover:underline">
            {t('common.readMore')} →
          </NavLink>
        </div>

        {/* Kapcsolat */}
        <div className="space-y-4">
          <FooterHeading>{t('footer.contactTitle')}</FooterHeading>
          <ul className="space-y-2 text-sm">
            {contact.address && <li>{contact.address}</li>}
            {contact.email && (
              <li>
                <a href={`mailto:${contact.email}`} className="hover:text-aqua">{contact.email}</a>
              </li>
            )}
            {contact.phone && (
              <li>
                <a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`} className="hover:text-aqua">{contact.phone}</a>
              </li>
            )}
          </ul>
        </div>

        {/* Egyéb infó */}
        <div className="space-y-4">
          <FooterHeading>{t('footer.infoTitle')}</FooterHeading>
          <ul className="space-y-2 text-sm">
            <li>{contact.org}</li>
            {contact.taxId && <li>Adószám: {contact.taxId}</li>}
            {contact.bank && <li>Bankszámla: {contact.bank}</li>}
            {contact.documents.map((d) => (
              <li key={d.file}>
                <a href={d.file} target="_blank" rel="noopener" className="text-aqua hover:underline">{d.label}</a>
              </li>
            ))}
          </ul>
        </div>

        {/* Kövess minket */}
        {(contact.facebook || contact.youtube) && (
          <div className="space-y-4">
            <FooterHeading>{t('footer.followTitle')}</FooterHeading>
            <div className="flex flex-wrap gap-3">
              {contact.facebook && (
                <a
                  href={contact.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-aqua px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-white"
                >
                  <FacebookIcon />
                  Facebook
                </a>
              )}
              {contact.youtube && (
                <a
                  href={contact.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-coral px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-coral-dark"
                >
                  <YouTubeIcon />
                  YouTube
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Copyright strip */}
      <div className="border-t border-white/15">
        <div className="mx-auto max-w-7xl px-6 py-5 text-center text-xs text-white/70">
          © {new Date().getFullYear()} {contact.org} — {t('footer.rights')}
        </div>
      </div>
    </footer>
  )
}
