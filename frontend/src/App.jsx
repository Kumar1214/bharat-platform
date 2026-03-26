import React, { useEffect, useState } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate, useParams } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import MainLayout from './layout/MainLayout';
import Home from './pages/Home';

import ScrollToTop from './components/ScrollToTop';
import NotificationListener from './components/NotificationListener';
import GlobalErrorBoundary from './components/GlobalErrorBoundary';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ResetPassword from './pages/ResetPassword';
import Shop from './pages/Shop';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import CourseLearning from './pages/CourseLearning';
import CourseCheckout from './pages/CourseCheckout';
import CourseSearch from './pages/CourseSearch';
import Entertainment from './pages/Entertainment';
import PodcastDetail from './pages/PodcastDetail';
import PodcastListing from './pages/PodcastListing';
import PodcastSearch from './pages/PodcastSearch';
import PodcastReview from './pages/PodcastReview';
import MusicPlayer from './pages/MusicPlayer';
import MusicListing from './pages/MusicListing';
import MusicSearch from './pages/MusicSearch';
import MusicSingle from './pages/MusicSingle';
import MusicReview from './pages/MusicReview';
import MeditationListing from './pages/MeditationListing';
import MeditationSearch from './pages/MeditationSearch';
import MeditationSingle from './pages/MeditationSingle';

import ExamListing from './pages/ExamListing';
import ExamSearch from './pages/ExamSearch';
import ExamSingle from './pages/ExamSingle';
import ExamCheckout from './pages/ExamCheckout';
import QuizListing from './pages/QuizListing';
import QuizSearch from './pages/QuizSearch';
import QuizSingle from './pages/QuizSingle';
import KnowledgebaseListing from './pages/KnowledgebaseListing';
import KnowledgebaseSearch from './pages/KnowledgebaseSearch';
import KnowledgebaseSingle from './pages/KnowledgebaseSingle';
import GaushalaListing from './pages/GaushalaListing';
import GaushalaSingle from './pages/GaushalaSingle';
import Community from './pages/Community';
import Chat from './pages/Chat';
import ProductDetail from './pages/ProductDetail';
import Wishlist from './pages/Wishlist';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import ThankYou from './pages/ThankYou';
import AboutUs from './pages/AboutUs';
import FAQ from './pages/FAQ';
import ContactUs from './pages/ContactUs';
import NewsListing from './pages/NewsListing';
import NewsDetail from './pages/NewsDetail';
import Advertise from './pages/Advertise';
import MyOrders from './pages/MyOrders';
import MyCourses from './pages/MyCourses';
import MyResults from './pages/MyResults';
import Panchang from './pages/Panchang';
import Astrologers from './pages/Astrologers';
import AstrologyPremium from './pages/AstrologyPremium';
import AstrologyKundali from './pages/AstrologyKundali';
import AstrologyHoroscope from './pages/AstrologyHoroscope';
import AstrologyCompatibility from './pages/AstrologyCompatibility';
import AstrologyDasha from './pages/AstrologyDasha';
import AstrologyRemedies from './pages/AstrologyRemedies';
import AstrologyMuhurat from './pages/AstrologyMuhurat';

import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsConditions from './pages/TermsConditions';
import ShippingPolicy from './pages/ShippingPolicy';
import Feedback from './pages/Feedback';
import ExamRunner from './pages/ExamRunner';
import QuizRunner from './pages/QuizRunner';
import UserDashboard from './pages/UserDashboard';
import Wallet from './pages/Wallet';
import UserCertificates from './pages/UserCertificates';
import UserNotifications from './pages/UserNotifications';
import InstructorDashboard from './pages/InstructorDashboard';
import ArtistDashboard from './pages/ArtistDashboard';
import AuthorDashboard from './pages/AuthorDashboard';
import GaushalaOwnerDashboard from './pages/GaushalaOwnerDashboard';
import VendorDashboard from './pages/VendorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import EditorDashboard from './pages/EditorDashboard';
import CertificateVerification from './pages/CertificateVerification';
import ShopPreview from './pages/ShopPreview';
import NotFound from './pages/NotFound';
import DynamicPage from './pages/DynamicPage';


// New Admin Dashboard
import DashboardLayout from './components/admin-new/DashboardLayout';
import NewAdminDashboard from './pages/admin-new/Dashboard';
import SearchResults from './pages/SearchResults';
import AllProducts from './pages/admin-new/ECommerce/AllProducts';
import AllUsers from './pages/admin-new/AllUsers';
import AddUser from './pages/admin-new/AddUser';
import AllInstructors from './pages/admin-new/AllInstructors';
import AllCourses from './pages/admin-new/Education/AllCourses';
import CourseCategories from './pages/admin-new/Education/CourseCategories';
import Musics from './pages/admin-new/Musics/Musics';
import Podcasts from './pages/admin-new/Musics/Podcasts';
import Meditations from './pages/admin-new/Musics/Meditations';
import News from './pages/admin-new/Content/News';
import Knowledgebase from './pages/admin-new/Content/Knowledgebase';
import Gaushalas from './pages/admin-new/Gaushala/Gaushalas';
import Donations from './pages/admin-new/Gaushala/Donations';
import VerifyUsers from './pages/admin-new/Education/VerifyUsers';
import RolesAndPermission from './pages/admin-new/Education/RolesAndPermission';
import Meetings from './pages/admin-new/Education/Meetings';
import ECommerceCategories from './pages/admin-new/ECommerce/Categories';
import Brands from './pages/admin-new/ECommerce/Brands';
import Attributes from './pages/admin-new/ECommerce/Attributes';
import ECommerceOrders from './pages/admin-new/ECommerce/Orders';
import Vendors from './pages/admin-new/ECommerce/Vendors';
import Payouts from './pages/admin-new/ECommerce/Payouts';
import Commissions from './pages/admin-new/ECommerce/Commissions';
import Refunds from './pages/admin-new/ECommerce/Refunds';
import MusicCategories from './pages/admin-new/Musics/MusicCategories';
import Exams from './pages/admin-new/Education/Exams';
import CreateExam from './pages/admin-new/Education/CreateExam';
import Quizzes from './pages/admin-new/Education/Quizzes';
import CreateQuiz from './pages/admin-new/Education/CreateQuiz';
import QuizQuestions from './pages/admin-new/Education/QuizQuestions'; // Added import
import QuestionBank from './pages/admin-new/Education/QuestionBank';
import Assignments from './pages/admin-new/Education/Assignments';
import AssignmentSubmissions from './pages/admin-new/Education/AssignmentSubmissions';
import CourseProgress from './pages/admin-new/Education/CourseProgress';
import SubCategories from './pages/admin-new/ECommerce/SubCategories';
import CommunityManager from './pages/admin-new/Community/CommunityManager';

import Banners from './pages/admin-new/Marketing/Banners';
import Approvals from './pages/admin-new/Moderation/Approvals';
import ReviewModeration from './pages/admin-new/Moderation/Reviews';
import AdManagement from './pages/admin-new/Moderation/Advertisements';
import WalletManagement from './pages/admin-new/Management/Wallet';
import CouponManagement from './pages/admin-new/Management/Coupons';

// Marketplace Enhancement Components
import MarketplaceEnhancement from './pages/admin-new/ECommerce/MarketplaceEnhancement';
import AffiliateEngine from './pages/admin-new/ECommerce/AffiliateEngine';
import AffiliateApply from './pages/AffiliateApply';
import AffiliateDashboard from './pages/AffiliateDashboard';
import AffiliateProfile from './pages/AffiliateProfile';
import SliderManagement from './pages/admin-new/Management/Sliders';

import SettingsGeneral from './pages/admin-new/Settings/SettingsGeneral';
import SettingsApp from './pages/admin-new/Settings/SettingsApp';
import SettingsNotifications from './pages/admin-new/Settings/SettingsNotifications';
import SettingsSecurity from './pages/admin-new/Settings/SettingsSecurity';
import SettingsProfile from './pages/admin-new/Settings/SettingsProfile';
import SettingsPayment from './pages/admin-new/Settings/SettingsPayment';
import SettingsHeaderFooter from './pages/admin-new/Settings/SettingsHeaderFooter';
import SettingsEmail from './pages/admin-new/Settings/SettingsEmail';
import SettingsAI from './pages/admin-new/Settings/SettingsAI';
import EmailTemplates from './pages/admin-new/Settings/EmailTemplates';
import BulkEmail from './pages/admin-new/Communication/BulkEmail';
import Subscribers from './pages/admin-new/Communication/Subscribers';
import ShippingSettings from './pages/admin-new/Settings/ShippingSettings';
import SettingsIntegrations from './pages/admin-new/Settings/SettingsIntegrations';
import SettingsPWA from './pages/admin-new/Settings/SettingsPWA';
import FeedbackAdmin from './pages/admin-new/Communication/Feedback';
import NotificationsAdmin from './pages/admin-new/Communication/Notifications';
import PluginsSettings from './pages/admin-new/PluginsSettings';
import FileManager from './pages/admin-new/FileManager';
import GaugyanAIDashboard from './pages/admin-new/GaugyanAI/Dashboard';
import AllPages from './pages/admin-new/Content/AllPages';
import PageBuilder from './pages/admin-new/Content/PageBuilder';

// New Communication and Finance Management Components
import CommunicationManagement from './pages/admin-new/Communication/CommunicationManagement';
import FinanceManagement from './pages/admin-new/Payments/FinanceManagement';
import NotificationManagement from './pages/admin-new/Notifications/NotificationManagement';

// Services Management Components
import AstrologyManagement from './pages/admin-new/Astrology/AstrologyManagement';
import ShippingManagement from './pages/admin-new/Shipping/ShippingManagement';
import ProductListingForm from './pages/admin-new/ECommerce/ProductListingForm';
import CowManagement from './components/admin/CowManagement';


// Legacy Admin Components (Preserved for functionality)
import AdminContactMessages from './pages/admin/AdminContactMessages';
import SettingsCertificates from './pages/admin-new/Settings/SettingsCertificates';
import AdminAdvertisement from './pages/admin/AdminAdvertisement';
import AdminMediaLibrary from './pages/admin/AdminMediaLibrary';

// Orphaned Admin Pages (F5 - Wire unreachable pages)
import MusicAlbums from './pages/admin-new/Musics/MusicAlbums';
import MusicGenres from './pages/admin-new/Musics/MusicGenres';
import MusicMoods from './pages/admin-new/Musics/MusicMoods';
import PodcastCategoriesMgmt from './pages/admin-new/Musics/PodcastCategoriesManagement';
import PodcastSeriesMgmt from './pages/admin-new/Musics/PodcastSeriesManagement';
import NewsCategories from './pages/admin-new/News/NewsCategories';
import Verifications from './pages/admin-new/Management/Verifications';
import Wallets from './pages/admin-new/Payments/Wallets';
import UsersPayment from './pages/admin-new/Payments/UsersPayment';
import MarketingDashboard from './pages/admin-new/MarketingDashboard';

import ProtectedRoute from './components/ProtectedRoute';
import Onboarding from './pages/Onboarding';
import UserProfile from './pages/UserProfile';
import { Toaster } from 'react-hot-toast';

import PreScreen from './components/PreScreen';
import { settingsService } from './services/api';

const CategoryRedirect = () => {
  const { id } = useParams();
  return <Navigate to={`/shop?category=${id}`} replace />;
};

// Separate Content Component to use Context
const AppContent = () => {
  const [showPreScreen, setShowPreScreen] = useState(true);
  const [appSettings, setAppSettings] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin } = useAuth();

  useEffect(() => {
    const fetchAppSettings = async () => {
      try {
        const response = await settingsService.getSettings('app');
        if (response.data && response.data.settings) {
          setAppSettings(response.data.settings);
        }
      } catch (error) {
        console.error("Failed to load app settings", error);
      }
    };
    fetchAppSettings();
  }, []);

  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('onboarding_seen');
    const publicPaths = ['/onboarding', '/login', '/signup', '/reset-password', '/admin/login'];
    
    // Only redirect to onboarding if NOT seen AND NOT already on a public/auth path AND NOT logged in
    if (!hasSeenOnboarding && !publicPaths.includes(location.pathname) && !user) {
      navigate('/onboarding');
    }
  }, [navigate, location.pathname, user]);


  // Logic: Calculate visibility based on settings
  const shouldSkipPreScreen = (() => {
    // 1. Session Reload Check (Immediate skip)
    if (sessionStorage.getItem('session_active')) return true;

    // 2. Returning User Check (Skip if 2nd timer)
    if (localStorage.getItem('has_visited_before')) return true;

    if (!appSettings) return false;
    if (appSettings.preloaderEnabled === false) return true;
    if (appSettings.preloaderOnce && sessionStorage.getItem('preloader_seen')) return true;
    if (appSettings.preloaderHideLoggedIn && user) return true;
    if (appSettings.preloaderHideAdmin && isAdmin && isAdmin()) return true;
    return false;
  })();

  const handlePreScreenComplete = () => {
    setShowPreScreen(false);

    // Mark session as active (for reloads)
    sessionStorage.setItem('session_active', 'true');

    // Mark user as visited (for returning users)
    localStorage.setItem('has_visited_before', 'true');

    if (appSettings?.preloaderOnce) {
      sessionStorage.setItem('preloader_seen', 'true');
    }
  };

  // While settings are loading, show nothing or minimal loader
  if (!appSettings) {
    // Optional: loading state or just proceed with defaults
    // Proceeding to rendering with default showPreScreen=true state
  }

  return (
    <>
      {showPreScreen && !shouldSkipPreScreen && (
        <PreScreen onComplete={handlePreScreenComplete} configs={appSettings} />
      )}

      <NotificationListener />
      <Toaster position="top-right" reverseOrder={false} />
      <ScrollToTop />
      <Routes>
        {/* New Admin Dashboard */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['Admin', 'admin']}><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<NewAdminDashboard />} />
          <Route path="search" element={<SearchResults />} />

          <Route path="users/all-users" element={<AllUsers />} />
          <Route path="users/add" element={<AddUser />} />
          <Route path="users/roles" element={<RolesAndPermission />} />
          <Route path="users/verify-users" element={<VerifyUsers />} />
          <Route path="community" element={<CommunityManager />} />
          <Route path="instructors" element={<AllInstructors />} />

          {/* Standardized Education Routes */}
          <Route path="education/courses" element={<AllCourses />} />
          <Route path="education/courses/create" element={<AllCourses />} />
          <Route path="education/courses/edit/:id" element={<AllCourses />} />
          <Route path="education/categories" element={<CourseCategories />} />
          <Route path="education/meetings" element={<Meetings />} />
          <Route path="education/exams" element={<Exams />} />
          <Route path="education/exams/create" element={<CreateExam />} />
          <Route path="education/exams/:id" element={<CreateExam />} />
          <Route path="education/quizzes" element={<Quizzes />} />
          <Route path="education/quizzes/create" element={<CreateQuiz />} />
          <Route path="education/quizzes/:id" element={<CreateQuiz />} />
          <Route path="education/questions" element={<QuizQuestions />} />
          <Route path="education/questions/bank" element={<QuestionBank />} />
          <Route path="education/study-material" element={<QuestionBank />} />
          <Route path="education/assignments" element={<Assignments />} />
          <Route path="education/assignments/:id/submissions" element={<AssignmentSubmissions />} />
          <Route path="education/course-progress" element={<CourseProgress />} />

          {/* Legacy Redirects for backwards compatibility if needed, but best to stick to standard */}
          {/* <Route path="courses/courses" element={<Navigate to="education/courses" replace />} /> */}

          <Route path="ecommerce/products" element={<AllProducts />} />

          <Route path="ecommerce/brands" element={<Brands />} />
          <Route path="ecommerce/attributes" element={<Attributes />} />
          <Route path="ecommerce/categories" element={<ECommerceCategories />} />
          <Route path="ecommerce/subcategories" element={<SubCategories />} />
          <Route path="ecommerce/orders" element={<ECommerceOrders />} />
          <Route path="ecommerce/vendors" element={<Vendors />} />
          <Route path="ecommerce/payouts" element={<Payouts />} />
          <Route path="ecommerce/commissions" element={<Commissions />} />
          <Route path="ecommerce/refunds" element={<Refunds />} />
          <Route path="ecommerce/enhancement" element={<MarketplaceEnhancement />} />
          <Route path="ecommerce/affiliate" element={<AffiliateEngine />} />

          {/* Astrology Management Routes */}
          <Route path="astrology" element={<AstrologyManagement />} />
          <Route path="astrology/bookings" element={<AstrologyManagement />} />
          <Route path="astrology/consultations" element={<AstrologyManagement />} />

          {/* Shipping Management Routes */}
          <Route path="shipping/rules" element={<ShippingManagement />} />
          <Route path="shipping/carriers" element={<ShippingManagement />} />
          <Route path="shipping/orders" element={<ShippingManagement />} />

          {/* Product Management Routes */}
          <Route path="ecommerce/products/create" element={<ProductListingForm />} />
          <Route path="ecommerce/products/:id" element={<ProductListingForm />} />
          <Route path="ecommerce/products/:id/edit" element={<ProductListingForm />} />


          {/* Quizzes - Kept Education Routes above */}
          <Route path="education/quizzes/:id/questions" element={<div className="p-6"><h1 className="text-2xl font-bold">Quiz Questions - Coming Soon</h1></div>} />

          <Route path="music/all" element={<Musics />} />
          <Route path="music/categories" element={<MusicCategories />} />
          <Route path="music/albums" element={<MusicAlbums />} />
          <Route path="music/genres" element={<MusicGenres />} />
          <Route path="music/moods" element={<MusicMoods />} />
          <Route path="podcasts/all" element={<Podcasts />} />
          <Route path="podcasts/categories" element={<PodcastCategoriesMgmt />} />
          <Route path="podcasts/series" element={<PodcastSeriesMgmt />} />
          <Route path="meditation/all" element={<Meditations />} />
          <Route path="media" element={<AdminMediaLibrary />} />

          <Route path="news" element={<News />} />
          <Route path="news/categories" element={<NewsCategories />} />
          <Route path="gaushala/all" element={<Gaushalas />} />
          <Route path="gaushala/cows" element={<CowManagement />} />
          <Route path="gaushala/donations" element={<Donations />} />

          <Route path="knowledgebase/all" element={<Knowledgebase />} />

          {/* System Settings */}
          {/* <Route path="system/files" element={<SystemFiles />} /> */}
          <Route path="pages" element={<AllPages />} />
          <Route path="pages/new" element={<PageBuilder />} />
          <Route path="pages/edit/:slug" element={<PageBuilder />} />


          {/* New Communication and Finance Management Routes */}
          <Route path="communication/contact-messages" element={<AdminContactMessages />} />
          <Route path="communication/feedback-messages" element={<FeedbackAdmin />} />
          <Route path="communication/notifications" element={<NotificationManagement />} />
          <Route path="feedback" element={<FeedbackAdmin />} /> {/* Legacy fallback */}
          <Route path="advertisements" element={<AdminAdvertisement />} />

          <Route path="finance" element={<FinanceManagement />} />
          <Route path="finance/transactions" element={<FinanceManagement defaultTab="transactions" />} />
          <Route path="finance/reports" element={<FinanceManagement defaultTab="reports" />} />
          <Route path="finance/wallets" element={<FinanceManagement defaultTab="wallets" />} />

          <Route path="settings/certificates" element={<SettingsCertificates />} />
          <Route path="settings/general" element={<SettingsGeneral />} />
          <Route path="settings/layout" element={<SettingsHeaderFooter />} />
          <Route path="settings/app" element={<SettingsApp />} />
          <Route path="settings/notifications" element={<SettingsNotifications />} />
          <Route path="settings/security" element={<SettingsSecurity />} />
          <Route path="settings/payment" element={<SettingsPayment />} />
          <Route path="settings/profile" element={<SettingsProfile />} />
          <Route path="settings/ai" element={<SettingsAI />} />
          <Route path="settings/email" element={<SettingsEmail />} />
          <Route path="settings/email-templates" element={<EmailTemplates />} />
          <Route path="communication/bulk-email" element={<BulkEmail />} />
          <Route path="communication/subscribers" element={<Subscribers />} />
          <Route path="settings/shipping" element={<ShippingSettings />} />
          <Route path="settings/integrations" element={<SettingsIntegrations />} />
          <Route path="settings/plugins" element={<PluginsSettings />} />
          <Route path="settings/pwa" element={<SettingsPWA />} />
          {/* <Route path="settings/mobile-app" element={<SettingsMobileApp />} /> */}
          {/* <Route path="system/files" element={<FileManager />} /> Security Action: Decommissioned */}
          <Route path="ai/dashboard" element={<GaugyanAIDashboard />} />

          <Route path="marketing/banners" element={<Banners />} />
          <Route path="marketing/sliders" element={<SliderManagement />} />
          <Route path="marketing/advertisements" element={<AdManagement />} />

          <Route path="moderation/approvals" element={<Approvals />} />
          <Route path="moderation/reviews" element={<ReviewModeration />} />

          <Route path="management/wallet" element={<WalletManagement />} />
          <Route path="management/coupons" element={<CouponManagement />} />
          <Route path="management/verifications" element={<Verifications />} />

          <Route path="finance/wallets" element={<Wallets />} />
          <Route path="finance/users-payment" element={<UsersPayment />} />

          <Route path="marketing/dashboard" element={<MarketingDashboard />} />
        </Route>

        <Route path="/instructor/dashboard" element={<ProtectedRoute allowedRoles={['instructor']}><InstructorDashboard /></ProtectedRoute>} />
        <Route path="/instructor/courses" element={<ProtectedRoute allowedRoles={['instructor']}><InstructorDashboard /></ProtectedRoute>} />
        <Route path="/instructor/students" element={<ProtectedRoute allowedRoles={['instructor']}><InstructorDashboard /></ProtectedRoute>} />
        <Route path="/instructor/earnings" element={<ProtectedRoute allowedRoles={['instructor']}><InstructorDashboard /></ProtectedRoute>} />

        <Route path="/artist/dashboard" element={<ProtectedRoute allowedRoles={['artist']}><ArtistDashboard /></ProtectedRoute>} />
        <Route path="/artist/music" element={<ProtectedRoute allowedRoles={['artist']}><ArtistDashboard /></ProtectedRoute>} />
        <Route path="/artist/albums" element={<ProtectedRoute allowedRoles={['artist']}><ArtistDashboard /></ProtectedRoute>} />

        <Route path="/author/dashboard" element={<ProtectedRoute allowedRoles={['author']}><AuthorDashboard /></ProtectedRoute>} />
        <Route path="/author/books" element={<ProtectedRoute allowedRoles={['author']}><AuthorDashboard /></ProtectedRoute>} />
        <Route path="/author/earnings" element={<ProtectedRoute allowedRoles={['author']}><AuthorDashboard /></ProtectedRoute>} />

        <Route path="/editor/dashboard" element={<ProtectedRoute allowedRoles={['editor']}><EditorDashboard /></ProtectedRoute>} />

        <Route path="/gaushala/dashboard" element={<ProtectedRoute allowedRoles={['gaushala_owner']}><GaushalaOwnerDashboard /></ProtectedRoute>} />
        <Route path="/gaushala/cows" element={<ProtectedRoute allowedRoles={['gaushala_owner']}><GaushalaOwnerDashboard /></ProtectedRoute>} />
        <Route path="/gaushala/donations" element={<ProtectedRoute allowedRoles={['gaushala_owner']}><GaushalaOwnerDashboard /></ProtectedRoute>} />
        <Route path="/gaushala/health" element={<ProtectedRoute allowedRoles={['gaushala_owner']}><GaushalaOwnerDashboard /></ProtectedRoute>} />

        <Route path="/vendor/dashboard" element={<ProtectedRoute allowedRoles={['vendor']}><VendorDashboard /></ProtectedRoute>} />
        <Route path="/vendor/products" element={<ProtectedRoute allowedRoles={['vendor']}><VendorDashboard /></ProtectedRoute>} />
        <Route path="/vendor/orders" element={<ProtectedRoute allowedRoles={['vendor']}><VendorDashboard /></ProtectedRoute>} />
        <Route path="/vendor/earnings" element={<ProtectedRoute allowedRoles={['vendor']}><VendorDashboard /></ProtectedRoute>} />

        {/* Learner/User Routes */}
        <Route path="/learner/courses" element={<ProtectedRoute allowedRoles={['user', 'learner']}><MyCourses /></ProtectedRoute>} />
        <Route path="/learner/quizzes" element={<ProtectedRoute allowedRoles={['user', 'learner']}><QuizListing /></ProtectedRoute>} />
        <Route path="/learner/certificates" element={<ProtectedRoute allowedRoles={['user', 'learner']}><UserCertificates /></ProtectedRoute>} />
        <Route path="/learner/orders" element={<ProtectedRoute allowedRoles={['user', 'learner']}><MyOrders /></ProtectedRoute>} />

        {/* Astrologer Routes */}
        <Route path="/astrologer/dashboard" element={<ProtectedRoute allowedRoles={['astrologer']}><Astrologers /></ProtectedRoute>} />
        <Route path="/astrologer/schedule" element={<ProtectedRoute allowedRoles={['astrologer']}><Astrologers /></ProtectedRoute>} />
        <Route path="/astrologer/requests" element={<ProtectedRoute allowedRoles={['astrologer']}><Astrologers /></ProtectedRoute>} />
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="onboarding" element={<Onboarding />} />
          <Route path="login" element={<Login />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="admin/login" element={<Login />} />
          <Route path="signup" element={<Signup />} />

          {/* Ecommerce Routes */}
          <Route path="shop" element={<Shop />} />
          <Route path="product/:id" element={<ProductDetail />} />
          <Route path="category/:id" element={<CategoryRedirect />} />

          {/* Course Routes */}
          <Route path="courses" element={<Courses />} />
          <Route path="courses/search" element={<CourseSearch />} />
          <Route path="courses/:id" element={<CourseDetail />} />
          <Route path="courses/:id/learn" element={<ProtectedRoute><CourseLearning /></ProtectedRoute>} />
          <Route path="course-checkout/:courseId" element={<ProtectedRoute><CourseCheckout /></ProtectedRoute>} />

          {/* Entertainment Routes */}
          <Route path="entertainment" element={<Entertainment />} />
          <Route path="podcast" element={<PodcastListing />} />
          <Route path="podcast/search" element={<PodcastSearch />} />
          <Route path="podcast/:id" element={<PodcastDetail />} />
          <Route path="podcast/:id/review" element={<PodcastReview />} />
          <Route path="music" element={<MusicListing />} />
          <Route path="music/search" element={<MusicSearch />} />
          <Route path="music/:id" element={<MusicSingle />} />
          <Route path="music/:id/player" element={<MusicPlayer />} />
          <Route path="music/:id/review" element={<MusicReview />} />
          <Route path="meditation" element={<MeditationListing />} />
          <Route path="meditation/search" element={<MeditationSearch />} />
          <Route path="meditation/:id" element={<MeditationSingle />} />

          {/* Astrology Routes */}
          <Route path="panchang" element={<Panchang />} />
          <Route path="astrology/premium" element={<AstrologyPremium />} />
          <Route path="astrology/kundali" element={<AstrologyKundali />} />
          <Route path="astrology/horoscope" element={<AstrologyHoroscope />} />
          <Route path="astrology/compatibility" element={<AstrologyCompatibility />} />
          <Route path="astrology/dasha" element={<AstrologyDasha />} />
          <Route path="astrology/remedies" element={<AstrologyRemedies />} />
          <Route path="astrology/muhurat" element={<AstrologyMuhurat />} />
          <Route path="astrology" element={<Astrologers />} />
          <Route path="search" element={<SearchResults />} />

          {/* Community Routes */}
          <Route path="community" element={<ProtectedRoute><Community /></ProtectedRoute>} />
          <Route path="chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />

          {/* User Dashboard */}
          <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
          <Route path="/my-courses" element={<ProtectedRoute><MyCourses /></ProtectedRoute>} />
          <Route path="/my-orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
          <Route path="/my-results" element={<ProtectedRoute><MyResults /></ProtectedRoute>} />
          <Route path="/wallet" element={<ProtectedRoute><Wallet /></ProtectedRoute>} />
          <Route path="/certificates" element={<ProtectedRoute><UserCertificates /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />

          {/* Affiliate Routes */}
          <Route path="/affiliate/apply" element={<AffiliateApply />} />
          <Route path="/affiliate/dashboard" element={<ProtectedRoute><AffiliateDashboard /></ProtectedRoute>} />
          <Route path="/affiliate/profile" element={<ProtectedRoute><AffiliateProfile /></ProtectedRoute>} />
          {/* Additional Routes */}
          <Route path="exams" element={<ExamListing />} />
          <Route path="exams/search" element={<ExamSearch />} />
          <Route path="exams/:id" element={<ExamSingle />} />
          <Route path="checkout/exam/:id" element={<ProtectedRoute><ExamCheckout /></ProtectedRoute>} />
          <Route path="exam/:id/start" element={<ExamRunner />} />
          <Route path="quizzes" element={<QuizListing />} />
          <Route path="quizzes/search" element={<QuizSearch />} />
          <Route path="quizzes/:id" element={<QuizSingle />} />
          <Route path="quiz/:id/start" element={<QuizRunner />} />
          <Route path="knowledgebase" element={<KnowledgebaseListing />} />
          <Route path="knowledgebase/search" element={<KnowledgebaseSearch />} />
          <Route path="knowledgebase/:id" element={<KnowledgebaseSingle />} />
          <Route path="gaushala" element={<GaushalaListing />} />
          <Route path="gaushala/:id" element={<GaushalaSingle />} />

          {/* Vendor Routes */}
          <Route path="shop/preview" element={<ProtectedRoute><ShopPreview /></ProtectedRoute>} />
          <Route
            path="/vendor/*"
            element={
              <ProtectedRoute>
                <VendorDashboard />
              </ProtectedRoute>
            }
          />

          {/* Legal Pages */}
          <Route path="privacy" element={<PrivacyPolicy />} />
          <Route path="terms" element={<TermsConditions />} />
          <Route path="shipping" element={<ShippingPolicy />} />
          <Route path="feedback" element={<Feedback />} />
          <Route path="about" element={<AboutUs />} />
          <Route path="faq" element={<FAQ />} />
          <Route path="advertise" element={<Advertise />} />
          <Route path="contact" element={<ContactUs />} />
          <Route path="news" element={<NewsListing />} />
          <Route path="news/:id" element={<NewsDetail />} />

          <Route path="wishlist" element={<Wishlist />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="thank-you" element={<ThankYou />} />
          <Route path="profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />

          {/* Dynamic Pages (must be before NotFound) */}
          <Route path="page/:slug" element={<DynamicPage />} />

          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Public Verification Route */}
        <Route path="/verify-certificate/:serialNumber" element={<CertificateVerification />} />
      </Routes>
    </>
  );
};

function App() {
  console.log("DEBUG: App.jsx - Rendering App Component");
  return (
    <GlobalErrorBoundary showDetails={false}>
      <AppContent />
    </GlobalErrorBoundary>
  );
}

export default App;
