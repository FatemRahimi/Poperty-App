import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { FaRobot, FaBars, FaTimes } from 'react-icons/fa';
import { AI_NAV, AI_PLATFORM_TAGLINE, AI_PRODUCT_NAME } from '../../config/aiNavigation';
import { displayAiCredits, refreshAiCredits, subscribeAiCredits } from '../../services/aiCreditState';
import { useAuth } from '../../context/AuthContext';
import './AiWorkspaceLayout.css';

const AiPageMetaContext = createContext(null);

/**
 * Child AI routes set the shared shell header without remounting the workspace chrome.
 * Safe no-op when rendered outside AiWorkspaceLayout (unit tests).
 */
export function useAiPageMeta(title, subtitle) {
  const ctx = useContext(AiPageMetaContext);
  useEffect(() => {
    if (!ctx) return undefined;
    ctx.setPageMeta({
      title: title || null,
      subtitle: subtitle || null,
    });
    return () => {
      ctx.setPageMeta({ title: null, subtitle: null });
    };
  }, [ctx, title, subtitle]);
}

const AiWorkspaceLayout = ({ children, title: titleProp, subtitle: subtitleProp }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem('pi-shell-collapsed') === '1';
    } catch {
      return false;
    }
  });
  const [credits, setCredits] = useState(null);
  const [pageMeta, setPageMeta] = useState({
    title: titleProp || null,
    subtitle: subtitleProp || null,
  });

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    try {
      window.localStorage.setItem('pi-shell-collapsed', collapsed ? '1' : '0');
    } catch {
      // The shell still collapses for this visit when storage is blocked.
    }
  }, [collapsed]);

  useEffect(() => {
    if (titleProp !== undefined || subtitleProp !== undefined) {
      setPageMeta({
        title: titleProp || null,
        subtitle: subtitleProp || null,
      });
    }
  }, [titleProp, subtitleProp]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const unsub = subscribeAiCredits((snap) => {
      setCredits(displayAiCredits(snap));
    });
    Promise.resolve(refreshAiCredits()).catch(() => {});
    return unsub;
  }, [isAuthenticated, location.pathname]);

  const metaApi = useMemo(() => ({ setPageMeta }), []);
  const title = pageMeta.title;
  const subtitle = pageMeta.subtitle;
  const body = children !== undefined ? children : <Outlet />;

  return (
    <AiPageMetaContext.Provider value={metaApi}>
      <div className={`ai-workspace ai-workspace--light${collapsed ? ' ai-workspace--collapsed' : ''}`} data-testid="ai-workspace-shell">
        <header className="ai-workspace-topbar">
          <button type="button" className="ai-sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle menu">
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>
          <Link to="/ai-services" className="ai-workspace-brand">
            <FaRobot />
            <span>{AI_PRODUCT_NAME}</span>
          </Link>
          <Link to="/" className="ai-workspace-home-link">
            Site
          </Link>
          <div className="ai-workspace-topbar-meta">
            {isAuthenticated && credits !== null && (
              <span className="ai-credits-pill">Credits: {credits}</span>
            )}
            {isAuthenticated ? (
              <Link to="/logout" className="ai-workspace-account">Sign out</Link>
            ) : (
              <Link to="/login" state={{ from: `${location.pathname}${location.search || ''}` }} className="ai-btn ai-btn-primary ai-btn-sm">
                Sign in
              </Link>
            )}
          </div>
        </header>

        <div className="ai-workspace-body">
          {sidebarOpen && (
            <button
              type="button"
              className="ai-sidebar-backdrop"
              aria-label="Close menu"
              onClick={() => setSidebarOpen(false)}
            />
          )}
          <aside className={`ai-workspace-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Property Intelligence">
            {AI_PLATFORM_TAGLINE ? (
              <p className="ai-sidebar-tagline">{AI_PLATFORM_TAGLINE}</p>
            ) : null}
            <nav aria-label="Primary">
              <ul className="ai-nav-list">
                {AI_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = item.isActive
                    ? item.isActive(location)
                    : item.exact
                      ? location.pathname === item.to
                      : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
                  return (
                    <li key={item.id}>
                      <NavLink
                        to={item.to}
                        end={item.exact}
                        className={() => `ai-nav-link ${active ? 'active' : ''}`}
                        aria-current={active ? 'page' : undefined}
                        title={item.label}
                        data-testid={`nav-${item.id}`}
                      >
                        <Icon aria-hidden />
                        <span className="ai-nav-link-label">{item.label}</span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <button
              type="button"
              className="ai-sidebar-collapse"
              aria-pressed={collapsed}
              onClick={() => setCollapsed((value) => !value)}
            >
              <span className="ai-sidebar-collapse-label">{collapsed ? 'Expand sidebar' : 'Collapse sidebar'}</span>
            </button>
          </aside>

          <main className="ai-workspace-main">
            {(title || subtitle) && (
              <header className="ai-page-header">
                {title && <h1>{title}</h1>}
                {subtitle && <p>{subtitle}</p>}
              </header>
            )}
            {body}
          </main>
        </div>
      </div>
    </AiPageMetaContext.Provider>
  );
};

export default AiWorkspaceLayout;
