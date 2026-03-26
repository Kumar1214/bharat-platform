
import { useData } from '../../context/useData';
import { analyticsService } from '../../services/api';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  FiUsers,
  FiBook,
  FiShoppingBag,
  FiDollarSign,
  FiTrendingUp,
  FiFileText,
  FiMusic,
  FiRadio,
  FiAward,
  FiPackage,
  FiHeart,
  FiBookOpen,
  FiClipboard,
  FiCalendar,
  FiMessageSquare,
  FiTag,
  FiTruck,
  FiPercent,
  FiEye,
  FiShield,
  FiZap,
  FiGlobe,
  FiCreditCard,
  FiUserCheck,
  FiShoppingCart,
  FiList,
  FiGrid,
  FiBarChart2,
  FiActivity,
  FiPieChart,
  FiLayers,
  FiBox,
  FiUserPlus,
  FiUserX,
  FiLock,
  FiUnlock,
  FiMapPin,
  FiPhone,
  FiMail,
  FiSend,
  FiCheckCircle,
  FiXCircle,
  FiAlertTriangle,
  FiInfo,
  FiHelpCircle,
  FiExternalLink,
  FiShare2,
  FiDownload,
  FiUpload,
  FiTrash2,
  FiEdit2,
  FiCopy,
  FiMoreVertical,
  FiFilter,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiChevronUp,
  FiChevronDown,
  FiArrowUp,
  FiArrowDown,
  FiArrowLeft,
  FiArrowRight,
  FiPlus,
  FiMinus,
  FiCheck,
  FiRefreshCw,
  FiLoader,
  FiEyeOff,
  FiStar,
  FiSettings,
  FiBell
} from 'react-icons/fi';
import AnalyticsWidget from '../../components/admin-new/AnalyticsWidget';
import AIWelcomeWidget from '../../components/admin-new/AIWelcomeWidget';
import { useCurrency } from '../../context/CurrencyContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import EnhancedDashboardWidget from '../../components/admin-new/EnhancedDashboardWidget';

// -- Sub-components defined outside to prevent re-creation on render --

import PropTypes from 'prop-types';

const StatCard = ({ icon, label, value, bgColor = "bg-blue-50", iconColor = "text-blue-600", link }) => {
  const Icon = icon;

  const content = (
    <div className={`${bgColor} p-4 rounded-xl border border-gray-200 flex items-center justify-between hover:shadow-md transition-shadow cursor-pointer`}>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-600 mt-1">{label}</p>
      </div>
      <div className={`${iconColor} text-3xl`}>
        <Icon />
      </div>
    </div>
  );

  return link ? <Link to={link} className="block">{content}</Link> : content;
};

StatCard.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  bgColor: PropTypes.string,
  iconColor: PropTypes.string,
  link: PropTypes.string
};

const RecentSection = ({ title, items, emptyMessage }) => {
  const { formatPrice } = useCurrency();
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">{title}</h3>
      {items && items.length > 0 ? (
        <div className="space-y-3">
          {items.slice(0, 5).map((item, index) => (
            <div key={item.id || index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
              <div className="flex items-center gap-3">
                {(item.image || item.featuredImage || item.profilePicture) && (
                  <img src={item.image || item.featuredImage || item.profilePicture} alt={item.title || item.name} className="w-10 h-10 rounded-lg object-cover" />
                )}
                <div>
                  <p className="font-medium text-gray-900 text-sm">
                    {item.title || item.name || item.email || (item.user && (item.user.name || item.user.email)) || item.user || 'Unknown'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(item.instructor && (item.instructor.name || item.instructor.email)) || item.instructor || item.category || item.role || ''}
                  </p>
                </div>
              </div>
              {item.price !== undefined && (
                <span className="text-sm font-semibold text-green-600">{formatPrice(item.price)}</span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-sm">{emptyMessage}</p>
      )}
    </div>
  );
};

RecentSection.propTypes = {
  title: PropTypes.string.isRequired,
  items: PropTypes.arrayOf(PropTypes.object),
  emptyMessage: PropTypes.string
};

const ChartCard = ({ title, children }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-6">
    <h3 className="text-lg font-semibold mb-4">{title}</h3>
    {children}
  </div>
);

export default function Dashboard() {
  const {
    courses,
    users,
    orders,
    products,
    exams,
    quizzes,
    music,
    podcasts,
    news,
    knowledgebase,
    gaushalas,
    questionBanks,
    courseCategories,
    brands,
    attributes,
  } = useData();
  const { formatPrice } = useCurrency();

  // State for analytics data
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);

  // Fetch analytics on mount
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await analyticsService.getAdminStats();
        if (response.data?.success) {
          setAnalytics(response.data.data);
        }
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      } finally {
        setLoadingAnalytics(false);
      }
    };
    fetchAnalytics();
  }, []);

  // Use real data when available, fallback to mock for charts
  const revenueData = analytics?.monthly ? [
    { name: 'Jan', revenue: analytics.monthly.revenue || 0 },
    { name: 'Feb', revenue: analytics.monthly.revenue || 0 },
    { name: 'Mar', revenue: analytics.monthly.revenue || 0 },
    { name: 'Apr', revenue: analytics.monthly.revenue || 0 },
    { name: 'May', revenue: analytics.monthly.revenue || 0 },
    { name: 'Jun', revenue: analytics.monthly.revenue || 0 },
    { name: 'Jul', revenue: analytics.monthly.revenue || 0 },
    { name: 'Aug', revenue: analytics.monthly.revenue || 0 },
    { name: 'Sep', revenue: analytics.monthly.revenue || 0 },
    { name: 'Oct', revenue: analytics.monthly.revenue || 0 },
    { name: 'Nov', revenue: analytics.monthly.revenue || 0 },
    { name: 'Dec', revenue: analytics.monthly.revenue || 0 },
  ] : [
    { name: 'Jan', revenue: 40000 },
    { name: 'Feb', revenue: 30000 },
    { name: 'Mar', revenue: 20000 },
    { name: 'Apr', revenue: 27800 },
    { name: 'May', revenue: 18900 },
    { name: 'Jun', revenue: 23900 },
    { name: 'Jul', revenue: 34900 },
    { name: 'Aug', revenue: 25000 },
    { name: 'Sep', revenue: 40000 },
    { name: 'Oct', revenue: 31000 },
    { name: 'Nov', revenue: 22000 },
    { name: 'Dec', revenue: 45230 },
  ];

  const userData = [
    { name: 'Jan', users: 400 },
    { name: 'Feb', users: 300 },
    { name: 'Mar', users: 200 },
    { name: 'Apr', users: 278 },
    { name: 'May', users: 189 },
    { name: 'Jun', users: 239 },
    { name: 'Jul', users: 349 },
    { name: 'Aug', users: 250 },
    { name: 'Sep', users: 400 },
    { name: 'Oct', users: 310 },
    { name: 'Nov', users: 220 },
    { name: 'Dec', users: 1242 },
  ];

  const orderData = [
    { name: 'Jan', orders: 65 },
    { name: 'Feb', orders: 59 },
    { name: 'Mar', orders: 80 },
    { name: 'Apr', orders: 81 },
    { name: 'May', orders: 56 },
    { name: 'Jun', orders: 55 },
    { name: 'Jul', orders: 40 },
    { name: 'Aug', orders: 85 },
    { name: 'Sep', orders: 75 },
    { name: 'Oct', orders: 65 },
    { name: 'Nov', orders: 90 },
    { name: 'Dec', orders: 1247 },
  ];

  const pieData = [
    { name: 'Active', value: 75, color: '#10B981' },
    { name: 'Inactive', value: 15, color: '#EF4444' },
    { name: 'Pending', value: 10, color: '#F59E0B' },
  ];

  // Calculate statistics with safety checks
  const stats = {
    totalUsers: Array.isArray(users) ? users.length : 0,
    totalInstructors: Array.isArray(users) ? users.filter(u => u.role === 'instructor').length : 0,
    totalFollowers: Array.isArray(users) ? users.filter(u => u.role === 'user').length : 0,
    totalVendors: Array.isArray(users) ? users.filter(u => u.role === 'vendor').length : 0,

    totalOrders: Array.isArray(orders) ? orders.length : 0,
    pendingOrders: Array.isArray(orders) ? orders.filter(o => o.status === 'pending' || o.status === 'Pending').length : 0,

    totalProducts: Array.isArray(products) ? products.length : 0,
    totalCourses: Array.isArray(courses) ? courses.length : 0,
    approvedCourses: Array.isArray(courses) ? courses.filter(c => c.status === 'published' || c.status === 'approved').length : 0,
    courseCategories: Array.isArray(courseCategories) ? courseCategories.length : 0,

    totalReviews: 0,
    totalCoupons: 0,
    totalWishlists: 0,
    totalCarts: 0,
    totalBrands: Array.isArray(brands) ? brands.length : 0,
    totalAttributes: Array.isArray(attributes) ? attributes.length : 0,
    totalVariants: 0,

    googleMeetings: 0,
    newsArticles: Array.isArray(news) ? news.length : 0,
    blogs: 0,
    testimonials: 0,

    totalSongs: Array.isArray(music) ? music.length : 0,
    totalArtists: Array.isArray(music) ? [...new Set((music || []).map(m => m.artist))].length : 0,
    totalPages: Array.isArray(knowledgebase) ? knowledgebase.length : 0,
    faqs: Array.isArray(courses) ? [...new Set((courses || []).flatMap(c => c.faqs || []))].length : 0,
    notifications: 0,
    settings: 0,
    marketingLeads: 0
  };

  // Calculate revenue from real orders with safety check
  const totalRevenue = Array.isArray(orders) ? orders.reduce((sum, order) => {
    const amount = typeof order.total === 'number' ? order.total : parseFloat(String(order.total || 0));
    return sum + (isNaN(amount) ? 0 : amount);
  }, 0) : 0;

  return (
    <div className="space-y-6">
      {/* AI Welcome Widget */}
      <AIWelcomeWidget />

      {/* Header */}
      <div className="hidden"> {/* Hidden because AI widget handles greeting */}
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-600 mt-1">Welcome to Bharat Admin Panel</p>
      </div>

      {/* Analytics Widget */}
      <div id="analytics-section">
        <AnalyticsWidget />
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        <StatCard icon={FiUsers} label="Total Users" value={stats.totalUsers} bgColor="bg-blue-50" iconColor="text-blue-600" link="/admin/users/all-users" />
        <StatCard icon={FiUserCheck} label="Instructors" value={stats.totalInstructors} bgColor="bg-purple-50" iconColor="text-purple-600" link="/admin/users/instructors" />
        <StatCard icon={FiShoppingBag} label="Vendors" value={stats.totalVendors} bgColor="bg-pink-50" iconColor="text-pink-600" link="/admin/ecommerce/vendors" />
        <StatCard icon={FiShoppingBag} label="Orders" value={stats.totalOrders} bgColor="bg-orange-50" iconColor="text-orange-600" link="/admin/ecommerce/orders" />
        <StatCard icon={FiPackage} label="Products" value={stats.totalProducts} bgColor="bg-indigo-50" iconColor="text-indigo-600" link="/admin/ecommerce/products" />
        <StatCard icon={FiBook} label="Courses" value={stats.totalCourses} bgColor="bg-cyan-50" iconColor="text-cyan-600" link="/admin/education/courses" />
      </div>

      {/* E-Commerce Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        <StatCard icon={FiAward} label="Coupons" value={stats.totalCoupons} bgColor="bg-pink-50" iconColor="text-pink-600" link="/admin/management/coupons" />
        <StatCard icon={FiHeart} label="Wishlists" value={stats.totalWishlists} bgColor="bg-rose-50" iconColor="text-rose-600" link="/admin/ecommerce/wishlists" />
        <StatCard icon={FiShoppingCart} label="Carts" value={stats.totalCarts} bgColor="bg-cyan-50" iconColor="text-cyan-600" link="/admin/ecommerce/carts" />
        <StatCard icon={FiTag} label="Brands" value={stats.totalBrands} bgColor="bg-yellow-50" iconColor="text-yellow-600" link="/admin/ecommerce/brands" />
        <StatCard icon={FiList} label="Attributes" value={stats.totalAttributes} bgColor="bg-teal-50" iconColor="text-teal-600" link="/admin/ecommerce/attributes" />
        <StatCard icon={FiLayers} label="Variants" value={stats.totalVariants} bgColor="bg-emerald-50" iconColor="text-emerald-600" link="/admin/ecommerce/variants" />
      </div>

      {/* Education Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        <StatCard icon={FiBookOpen} label="Categories" value={stats.courseCategories} bgColor="bg-teal-50" iconColor="text-teal-600" link="/admin/education/categories" />
        <StatCard icon={FiCalendar} label="Meetings" value={stats.googleMeetings} bgColor="bg-amber-50" iconColor="text-amber-600" link="/admin/education/meetings" />
        <StatCard icon={FiClipboard} label="Exams" value={exams?.length || 0} bgColor="bg-lime-50" iconColor="text-lime-600" link="/admin/education/exams" />
        <StatCard icon={FiClipboard} label="Question Bank" value={questionBanks?.length || 0} bgColor="bg-amber-50" iconColor="text-amber-600" link="/admin/education/questions" />
        <StatCard icon={FiAward} label="Quizzes" value={quizzes?.length || 0} bgColor="bg-green-50" iconColor="text-green-600" link="/admin/education/quizzes" />
        <StatCard icon={FiFileText} label="Assignments" value={0} bgColor="bg-blue-50" iconColor="text-blue-600" link="/admin/education/assignments" />
      </div>

      {/* Content Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        <StatCard icon={FiFileText} label="News & Articles" value={stats.newsArticles} bgColor="bg-sky-50" iconColor="text-sky-600" link="/admin/news" />
        <StatCard icon={FiMessageSquare} label="Blogs" value={stats.blogs} bgColor="bg-violet-50" iconColor="text-violet-600" link="/admin/news" />
        <StatCard icon={FiMusic} label="Music" value={stats.totalSongs} bgColor="bg-fuchsia-50" iconColor="text-fuchsia-600" link="/admin/music/all" />
        <StatCard icon={FiRadio} label="Podcasts" value={podcasts?.length || 0} bgColor="bg-rose-50" iconColor="text-rose-600" link="/admin/podcasts/all" />
        <StatCard icon={FiAward} label="Meditation" value={0} bgColor="bg-indigo-50" iconColor="text-indigo-600" link="/admin/meditation/all" />
        <StatCard icon={FiBookOpen} label="Knowledgebase" value={knowledgebase?.length || 0} bgColor="bg-blue-50" iconColor="text-blue-600" link="/admin/knowledgebase/all" />
      </div>

      {/* System Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        <StatCard icon={FiHeart} label="Gaushala" value={gaushalas?.length || 0} bgColor="bg-orange-50" iconColor="text-orange-600" link="/admin/gaushala/all" />
        <StatCard icon={FiDollarSign} label="Revenue" value={formatPrice(totalRevenue)} bgColor="bg-emerald-50" iconColor="text-emerald-600" link="/admin/management/wallet" />
        <StatCard icon={FiStar} label="Reviews" value={stats.totalReviews} bgColor="bg-yellow-50" iconColor="text-yellow-600" link="/admin/ecommerce/reviews" />
        <StatCard icon={FiShield} label="Roles" value={0} bgColor="bg-red-50" iconColor="text-red-600" link="/admin/users/roles" />
        <StatCard icon={FiSettings} label="Settings" value={0} bgColor="bg-gray-50" iconColor="text-gray-600" link="/admin/settings/general" />
        <StatCard icon={FiZap} label="Integrations" value={0} bgColor="bg-purple-50" iconColor="text-purple-600" link="/admin/settings/integrations" />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Revenue Trend">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#8884d8" fill="#8884d8" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="User Growth">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={userData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="users" stroke="#82ca9d" activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Order Distribution">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={orderData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="orders" fill="#ffc658" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="User Status">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Recent Activity Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <RecentSection
          title="Recent Users"
          items={users?.slice(-5).reverse()}
          emptyMessage="No recent users available"
        />
        <RecentSection
          title="Recent Courses"
          items={courses?.slice(-5).reverse()}
          emptyMessage="No recent courses available"
        />
        <RecentSection
          title="Recent Orders"
          items={orders?.slice(-5).reverse()}
          emptyMessage="No recent orders available"
        />
      </div>

      {/* Blog Posts Section */}
      <RecentSection
        title="Recent News & Blogs"
        items={news?.slice(-5).reverse()}
        emptyMessage="No recent posts available"
      />

      {/* New Features Highlight */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
        <h2 className="text-xl font-bold text-gray-900 mb-4">🚀 New Features Added</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center mb-2">
              <FiMessageSquare className="text-blue-500 mr-2" />
              <h3 className="font-semibold">Communication Management</h3>
            </div>
            <p className="text-sm text-gray-600">Enhanced feedback and messaging system</p>
          </div>

          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center mb-2">
              <FiDollarSign className="text-green-500 mr-2" />
              <h3 className="font-semibold">Finance Management</h3>
            </div>
            <p className="text-sm text-gray-600">Complete financial oversight and payout management</p>
          </div>

          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center mb-2">
              <FiBell className="text-yellow-500 mr-2" />
              <h3 className="font-semibold">Notification System</h3>
            </div>
            <p className="text-sm text-gray-600">Advanced notification and broadcast capabilities</p>
          </div>

          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center mb-2">
              <FiShoppingBag className="text-purple-500 mr-2" />
              <h3 className="font-semibold">Marketplace Enhancement</h3>
            </div>
            <p className="text-sm text-gray-600">Advanced e-commerce and affiliate features</p>
          </div>
        </div>
      </div>
    </div>
  );
}
