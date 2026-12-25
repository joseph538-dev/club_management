import { lazy, Suspense } from 'react';
import { LoadingState } from './college-admin/shared';

const tabComponents = {
  overview: lazy(() => import('./college-admin/OverviewTab')),
  clubs: lazy(() => import('./college-admin/ClubManageTab')),
  venues: lazy(() => import('./college-admin/VenueManageTab')),
  students: lazy(() => import('./college-admin/StudentManageTab')),
  roles: lazy(() => import('./college-admin/RoleAssignmentTab')),
  notifications: lazy(() => import('./college-admin/NotificationsTab')),
  configuration: lazy(() => import('./college-admin/ConfigurationTab')),
};

export default function CollegeAdminOperations({ activeTab = 'overview', onNavigate }) {
  const Tab = tabComponents[activeTab] || tabComponents.overview;
  return <Suspense fallback={<div className="mx-auto w-full max-w-6xl"><LoadingState label="Opening section…" /></div>}><Tab key={activeTab} onNavigate={onNavigate} /></Suspense>;
}
