import { useEffect, useRef } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'

import Footer from '@/components/layout/footer'
import Header from '@/components/layout/header'
import { useSocketInit } from '@/module/messages/useSocketInit'
import { useNotificationStream } from '@/module/notifications/useNotificationStream'
import BrowsePage from '@/pages/BrowsePage'
import ContactPage from '@/pages/ContactPage'
import DashboardOverviewPage from '@/pages/dashboard/DashboardOverviewPage'
import HomePage from '@/pages/HomePage'
import MessagesPage from '@/pages/MessagesPage'
import NotificationsPage from '@/pages/NotificationsPage'
import PrivacyPolicyPage from '@/pages/PrivacyPolicyPage'
import SafetyGuidelinesPage from '@/pages/SafetyGuidelinesPage'
import SettingsPage from '@/pages/SettingsPage'
import TermsOfServicePage from '@/pages/TermsOfServicePage'
import { ROUTES } from '@/routes'

import { cn } from './lib/utils'
import { smoothScrollToTop } from './module/common/constants/common'
import {
  destroyPac,
  usePreventScrollWhenPacVisible
} from './module/common/utils/googleMapsScrollPrevention'
import BecomeAVendor from './pages/BecomeAVendor'
import HowItWorks from './pages/HowItWorks'

const App = () => {
  const location = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const isHomeRoute = location.pathname === ROUTES.HOME
  const isMessagesRoute = location.pathname === ROUTES.MESSAGES
  const isStaticPageRoute =
    location.pathname === ROUTES.TERMS ||
    location.pathname === ROUTES.PRIVACY ||
    location.pathname === ROUTES.SAFETY ||
    location.pathname === ROUTES.CONTACT ||
    location.pathname === ROUTES.HOW_IT_WORKS ||
    location.pathname === ROUTES.BECOME_VENDOR ||
    location.pathname === ROUTES.BROWSE ||
    isHomeRoute

  useNotificationStream()
  useSocketInit()

  // Prevent page scroll when Google Places dropdown is visible
  usePreventScrollWhenPacVisible()

  // Production-grade: Destroy Google Places dropdown on every route change
  useEffect(() => {
    destroyPac()
  }, [location.pathname])

  // Scroll to top on route change with smooth animation
  useEffect(() => {
    if (mainRef.current) {
      smoothScrollToTop(mainRef.current, 1000)
    }
  }, [location.pathname])

  return (
    <div className="flex h-[100dvh] flex-col bg-gray-50">
      <Header />
      <main
        ref={mainRef}
        className={cn(
          'mx-auto flex min-h-0 w-full flex-1 flex-col overflow-y-auto overflow-x-hidden',
          {
            'gap-6 p-4 md:p-4': isMessagesRoute
          }
        )}
      >
        <div
          className={cn({
            // Messages needs a constrained, full-height flex container
            'flex min-h-0 flex-1 flex-col': isMessagesRoute,
            // Other pages should size to content so footer doesn't overlap
            'w-full gap-6 p-4 md:p-6 lg:p-8': !isMessagesRoute && !isHomeRoute
          })}
        >
          <Routes>
            <Route path={ROUTES.HOME} element={<HomePage />} />
            <Route path={ROUTES.HOW_IT_WORKS} element={<HowItWorks />} />
            <Route path={ROUTES.BECOME_VENDOR} element={<BecomeAVendor />} />
            <Route path={ROUTES.BROWSE} element={<BrowsePage />} />
            <Route
              path={`${ROUTES.DASHBOARD}/*`}
              element={<DashboardOverviewPage />}
            />
            <Route path={ROUTES.MESSAGES} element={<MessagesPage />} />
            <Route
              path={ROUTES.NOTIFICATIONS}
              element={<NotificationsPage />}
            />
            <Route path={ROUTES.SETTINGS} element={<SettingsPage />} />
            <Route path={ROUTES.CONTACT} element={<ContactPage />} />
            <Route path={ROUTES.SAFETY} element={<SafetyGuidelinesPage />} />
            <Route path={ROUTES.TERMS} element={<TermsOfServicePage />} />
            <Route path={ROUTES.PRIVACY} element={<PrivacyPolicyPage />} />
            <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
          </Routes>
        </div>
        {isStaticPageRoute ? <Footer /> : null}
      </main>
    </div>
  )
}

export default App
