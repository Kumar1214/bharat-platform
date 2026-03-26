import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  IconButton,
  Avatar,
  CircularProgress
} from '@mui/material';
import {
  LocalOffer as LocalOfferIcon,
  Loyalty as LoyaltyIcon,
  ShoppingBasket as ShoppingBasketIcon,
  AccountBalance as AccountBalanceIcon,
  Assignment as AssignmentIcon,
  Receipt as ReceiptIcon,
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  Verified as VerifiedIcon,
  Store as StoreIcon,
  LocalShipping as LocalShippingIcon,
  Payment as PaymentIcon,
  Inventory as InventoryIcon,
  Link as LinkIcon
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

const EnhancedDashboardWidget = () => {
  const [data, setData] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalAffiliates: 0,
    totalCommissions: 0,
    recentOrders: [],
    recentAffiliates: [],
    revenueData: [],
    trafficData: []
  });
  
  const [loading, setLoading] = useState(true);

  // Mock data for demonstration
  useEffect(() => {
    setTimeout(() => {
      setData({
        totalUsers: 1250,
        totalProducts: 340,
        totalOrders: 890,
        totalRevenue: 2500000,
        totalAffiliates: 45,
        totalCommissions: 185000,
        recentOrders: [
          { id: 'ORD-001', customer: 'Rajesh Kumar', amount: 2999, date: '2024-01-15', status: 'delivered' },
          { id: 'ORD-002', customer: 'Priya Sharma', amount: 1499, date: '2024-01-16', status: 'shipped' },
          { id: 'ORD-003', customer: 'Amit Patel', amount: 4999, date: '2024-01-17', status: 'processing' },
          { id: 'ORD-004', customer: 'Sunita Devi', amount: 899, date: '2024-01-17', status: 'delivered' },
          { id: 'ORD-005', customer: 'Vikram Singh', amount: 3499, date: '2024-01-18', status: 'pending' }
        ],
        recentAffiliates: [
          { id: 1, name: 'Rajesh Kumar', email: 'rajesh@example.com', referrals: 24, commission: 15000, joinDate: '2024-01-10' },
          { id: 2, name: 'Priya Sharma', email: 'priya@example.com', referrals: 18, commission: 12500, joinDate: '2024-01-12' },
          { id: 3, name: 'Amit Patel', email: 'amit@example.com', referrals: 8, commission: 4500, joinDate: '2024-01-15' }
        ],
        revenueData: [
          { name: 'Jan', revenue: 180000 },
          { name: 'Feb', revenue: 220000 },
          { name: 'Mar', revenue: 190000 },
          { name: 'Apr', revenue: 250000 },
          { name: 'May', revenue: 210000 },
          { name: 'Jun', revenue: 280000 },
          { name: 'Jul', revenue: 320000 },
          { name: 'Aug', revenue: 290000 },
          { name: 'Sep', revenue: 350000 },
          { name: 'Oct', revenue: 310000 },
          { name: 'Nov', revenue: 270000 },
          { name: 'Dec', revenue: 420000 },
        ],
        trafficData: [
          { name: 'Direct', value: 400 },
          { name: 'Social', value: 300 },
          { name: 'Referral', value: 300 },
          { name: 'Organic', value: 200 },
        ]
      });
      setLoading(false);
    }, 1000);
  }, []);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  const getStatusColor = (status) => {
    switch(status) {
      case 'delivered': return 'success';
      case 'shipped': return 'info';
      case 'processing': return 'warning';
      case 'pending': return 'secondary';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ padding: 3 }}>
      <Typography variant="h4" gutterBottom>
        Enhanced Marketplace Dashboard
      </Typography>
      
      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                  <PeopleIcon />
                </Avatar>
                <Box>
                  <Typography color="textSecondary">Total Users</Typography>
                  <Typography variant="h5">{data.totalUsers.toLocaleString()}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'secondary.main', mr: 2 }}>
                  <ShoppingBasketIcon />
                </Avatar>
                <Box>
                  <Typography color="textSecondary">Total Products</Typography>
                  <Typography variant="h5">{data.totalProducts.toLocaleString()}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                  <ReceiptIcon />
                </Avatar>
                <Box>
                  <Typography color="textSecondary">Total Revenue</Typography>
                  <Typography variant="h5">₹{data.totalRevenue.toLocaleString()}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                  <TrendingUpIcon />
                </Avatar>
                <Box>
                  <Typography color="textSecondary">Affiliates</Typography>
                  <Typography variant="h5">{data.totalAffiliates}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* Charts Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardHeader title="Revenue Trend" />
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data.revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']} />
                  <Line type="monotone" dataKey="revenue" stroke="#8884d8" strokeWidth={2} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardHeader title="Traffic Sources" />
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={data.trafficData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {data.trafficData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} visits`, 'Visits']} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* Recent Activity Grid */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Recent Orders" />
            <CardContent>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Order ID</TableCell>
                      <TableCell>Customer</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Date</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.recentOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell>{order.id}</TableCell>
                        <TableCell>{order.customer}</TableCell>
                        <TableCell>₹{order.amount.toLocaleString()}</TableCell>
                        <TableCell>
                          <Chip 
                            label={order.status} 
                            size="small" 
                            color={getStatusColor(order.status)} 
                            variant="outlined" 
                          />
                        </TableCell>
                        <TableCell>{order.date}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Recent Affiliates" />
            <CardContent>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Referrals</TableCell>
                      <TableCell>Commission</TableCell>
                      <TableCell>Joined</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.recentAffiliates.map((affiliate) => (
                      <TableRow key={affiliate.id}>
                        <TableCell>{affiliate.name}</TableCell>
                        <TableCell>{affiliate.email}</TableCell>
                        <TableCell>{affiliate.referrals}</TableCell>
                        <TableCell>₹{affiliate.commission.toLocaleString()}</TableCell>
                        <TableCell>{affiliate.joinDate}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* Action Cards */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                  <LinkIcon />
                </Avatar>
                <Typography variant="h6">Affiliate Program</Typography>
              </Box>
              <Typography variant="body2" color="textSecondary" paragraph>
                Manage your affiliate partners, track referrals, and process commissions.
              </Typography>
              <Button variant="contained" color="primary">
                Manage Affiliates
              </Button>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <Avatar sx={{ bgcolor: 'secondary.main', mr: 2 }}>
                  <LocalOfferIcon />
                </Avatar>
                <Typography variant="h6">Promotions</Typography>
              </Box>
              <Typography variant="body2" color="textSecondary" paragraph>
                Create coupons, discounts, and promotional campaigns to boost sales.
              </Typography>
              <Button variant="contained" color="secondary">
                Create Promotion
              </Button>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                  <StoreIcon />
                </Avatar>
                <Typography variant="h6">Vendor Management</Typography>
              </Box>
              <Typography variant="body2" color="textSecondary" paragraph>
                Onboard new vendors, manage commissions, and monitor performance.
              </Typography>
              <Button variant="contained" color="success">
                Manage Vendors
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default EnhancedDashboardWidget;