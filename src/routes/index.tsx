import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { ROUTES } from '@/lib/constants'
import { ProtectedRoute } from './ProtectedRoute'
import { PublicRoute } from './PublicRoute'
import { RoleRoute } from './RoleRoute'
import { AppShell } from '@/components/layout/AppShell'

// Loading fallback
function PageLoader() {
    return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'rgb(var(--color-primary))', borderTopColor: 'transparent' }} />
        </div>
    )
}

// Lazy-loaded pages
const SplashScreen = lazy(() => import('@/pages/splash/SplashScreen'))
const OnboardingPage = lazy(() => import('@/pages/onboarding/OnboardingPage'))
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'))

const HomePage = lazy(() => import('@/pages/home/HomePage'))
const SearchPage = lazy(() => import('@/pages/search/SearchPage'))
const SavedPage = lazy(() => import('@/pages/saved/SavedPage'))
const MessagesPage = lazy(() => import('@/pages/messages/MessagesPage'))
const ConversationPage = lazy(() => import('@/pages/messages/ConversationPage'))
const ProfilePage = lazy(() => import('@/pages/profile/ProfilePage'))
const EditProfilePage = lazy(() => import('@/pages/profile/EditProfilePage'))
const SettingsPage = lazy(() => import('@/pages/profile/SettingsPage'))
const PublicProfilePage = lazy(() => import('@/pages/profile/PublicProfilePage'))

const PropertyDetailPage = lazy(() => import('@/pages/property/PropertyDetailPage'))
const AddPropertyPage = lazy(() => import('@/pages/property/AddPropertyPage'))

const ReservationsPage = lazy(() => import('@/pages/reservations/ReservationsPage'))

const SellerDashboardPage = lazy(() => import('@/pages/seller/SellerDashboardPage'))
const MyListingsPage = lazy(() => import('@/pages/seller/MyListingsPage'))
const EditPropertyPage = lazy(() => import('@/pages/seller/EditPropertyPage'))

const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'))
const AdminUsersPage = lazy(() => import('@/pages/admin/AdminUsersPage'))
const AdminPropertiesPage = lazy(() => import('@/pages/admin/AdminPropertiesPage'))
const AdminReportsPage = lazy(() => import('@/pages/admin/AdminReportsPage'))
const AdminReservationsPage = lazy(() => import('@/pages/admin/AdminReservationsPage'))
const AdminActivityLogPage = lazy(() => import('@/pages/admin/AdminActivityLogPage'))

const SuperAdminDashboardPage = lazy(() => import('@/pages/super-admin/SuperAdminDashboardPage'))
const SuperAdminManagePage = lazy(() => import('@/pages/super-admin/SuperAdminManagePage'))
const PlatformSettingsPage = lazy(() => import('@/pages/super-admin/PlatformSettingsPage'))

const NotFoundPage = lazy(() => import('@/pages/error/NotFoundPage'))
const UnauthorizedPage = lazy(() => import('@/pages/error/UnauthorizedPage'))

export function AppRoutes() {
    return (
        <Suspense fallback={<PageLoader />}>
            <Routes>
                {/* Public / Auth */}
                <Route path={ROUTES.SPLASH} element={<PublicRoute><SplashScreen /></PublicRoute>} />
                <Route path={ROUTES.ONBOARDING} element={<PublicRoute><OnboardingPage /></PublicRoute>} />
                <Route path={ROUTES.LOGIN} element={<PublicRoute><LoginPage /></PublicRoute>} />
                <Route path={ROUTES.REGISTER} element={<PublicRoute><RegisterPage /></PublicRoute>} />
                <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
                <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />

                {/* Main App (Mixed Access with AppShell layout) */}
                <Route element={<AppShell />}>
                    {/* Publicly Accessible */}
                    <Route path={ROUTES.HOME} element={<HomePage />} />
                    <Route path={ROUTES.SEARCH} element={<SearchPage />} />
                    <Route path={ROUTES.PROPERTY_DETAIL} element={<PropertyDetailPage />} />
                    <Route path={ROUTES.PUBLIC_PROFILE} element={<PublicProfilePage />} />

                    {/* Authenticated Only */}
                    <Route element={<ProtectedRoute><Outlet /></ProtectedRoute>}>
                        <Route path={ROUTES.SAVED} element={<SavedPage />} />
                        <Route path={ROUTES.MESSAGES} element={<MessagesPage />} />
                        <Route path={ROUTES.CONVERSATION} element={<ConversationPage />} />
                        <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
                        <Route path={ROUTES.EDIT_PROFILE} element={<EditProfilePage />} />
                        <Route path={ROUTES.SETTINGS} element={<SettingsPage />} />
                        <Route path={ROUTES.RESERVATIONS} element={<ReservationsPage />} />

                        {/* Seller Routes */}
                        <Route path={ROUTES.ADD_PROPERTY} element={<RoleRoute allowedRoles={['seller']}><AddPropertyPage /></RoleRoute>} />
                        <Route path={ROUTES.SELLER_DASHBOARD} element={<RoleRoute allowedRoles={['seller']}><SellerDashboardPage /></RoleRoute>} />
                        <Route path={ROUTES.MY_LISTINGS} element={<RoleRoute allowedRoles={['seller']}><MyListingsPage /></RoleRoute>} />
                        <Route path={ROUTES.EDIT_PROPERTY} element={<RoleRoute allowedRoles={['seller']}><EditPropertyPage /></RoleRoute>} />

                        {/* Admin Routes */}
                        <Route path={ROUTES.ADMIN_DASHBOARD} element={<RoleRoute allowedRoles={['admin']}><AdminDashboardPage /></RoleRoute>} />
                        <Route path={ROUTES.ADMIN_USERS} element={<RoleRoute allowedRoles={['admin']}><AdminUsersPage /></RoleRoute>} />
                        <Route path={ROUTES.ADMIN_PROPERTIES} element={<RoleRoute allowedRoles={['admin']}><AdminPropertiesPage /></RoleRoute>} />
                        <Route path={ROUTES.ADMIN_REPORTS} element={<RoleRoute allowedRoles={['admin']}><AdminReportsPage /></RoleRoute>} />
                        <Route path={ROUTES.ADMIN_RESERVATIONS} element={<RoleRoute allowedRoles={['admin']}><AdminReservationsPage /></RoleRoute>} />
                        <Route path={ROUTES.ADMIN_ACTIVITY_LOG} element={<RoleRoute allowedRoles={['admin']}><AdminActivityLogPage /></RoleRoute>} />

                        {/* Super Admin Routes */}
                        <Route path={ROUTES.SUPER_ADMIN_DASHBOARD} element={<RoleRoute allowedRoles={['super_admin']}><SuperAdminDashboardPage /></RoleRoute>} />
                        <Route path={ROUTES.SUPER_ADMIN_MANAGE} element={<RoleRoute allowedRoles={['super_admin']}><SuperAdminManagePage /></RoleRoute>} />
                        <Route path={ROUTES.PLATFORM_SETTINGS} element={<RoleRoute allowedRoles={['super_admin']}><PlatformSettingsPage /></RoleRoute>} />
                    </Route>
                </Route>

                {/* Error Pages */}
                <Route path={ROUTES.UNAUTHORIZED} element={<UnauthorizedPage />} />
                <Route path={ROUTES.NOT_FOUND} element={<NotFoundPage />} />
                <Route path="*" element={<Navigate to={ROUTES.NOT_FOUND} replace />} />
            </Routes>
        </Suspense>
    )
}
