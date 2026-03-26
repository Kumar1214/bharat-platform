import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Paper,
  Button
} from '@mui/material';
import {
  LocalOffer as LocalOfferIcon,
  ShoppingBasket as ShoppingBasketIcon,
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  Store as StoreIcon,
  LocalShipping as LocalShippingIcon,
  Payment as PaymentIcon,
  Inventory as InventoryIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const MarketplaceEnhancement = () => {
  const navigate = useNavigate();

  // Statistics cards data
  const stats = [
    {
      title: 'Total Vendors',
      value: '0',
      icon: <StoreIcon sx={{ fontSize: 40, color: '#1976d2' }} />,
      color: '#e3f2fd',
      link: '/admin/ecommerce/vendors'
    },
    {
      title: 'Active Products',
      value: '0',
      icon: <InventoryIcon sx={{ fontSize: 40, color: '#2e7d32' }} />,
      color: '#e8f5e9',
      link: '/admin/ecommerce/products'
    },
    {
      title: 'Total Orders',
      value: '0',
      icon: <ShoppingBasketIcon sx={{ fontSize: 40, color: '#ed6c02' }} />,
      color: '#fff3e0',
      link: '/admin/ecommerce/orders'
    },
    {
      title: 'Active Coupons',
      value: '0',
      icon: <LocalOfferIcon sx={{ fontSize: 40, color: '#9c27b0' }} />,
      color: '#f3e5f5',
      link: '/admin/management/coupons'
    },
    {
      title: 'Pending Payouts',
      value: '₹0',
      icon: <PaymentIcon sx={{ fontSize: 40, color: '#d32f2f' }} />,
      color: '#ffebee',
      link: '/admin/ecommerce/payouts'
    },
    {
      title: 'Total Revenue',
      value: '₹0',
      icon: <TrendingUpIcon sx={{ fontSize: 40, color: '#0288d1' }} />,
      color: '#e1f5fe',
      link: '/admin/finance'
    }
  ];

  const quickActions = [
    {
      title: 'Manage Vendors',
      description: 'View and manage all marketplace vendors',
      action: () => navigate('/admin/ecommerce/vendors'),
      icon: <PeopleIcon />
    },
    {
      title: 'Manage Products',
      description: 'View and manage all marketplace products',
      action: () => navigate('/admin/ecommerce/products'),
      icon: <InventoryIcon />
    },
    {
      title: 'View Orders',
      description: 'Track and manage customer orders',
      action: () => navigate('/admin/ecommerce/orders'),
      icon: <ShoppingBasketIcon />
    },
    {
      title: 'Manage Coupons',
      description: 'Create and manage discount coupons',
      action: () => navigate('/admin/management/coupons'),
      icon: <LocalOfferIcon />
    },
    {
      title: 'Process Payouts',
      description: 'Manage vendor payments and commissions',
      action: () => navigate('/admin/ecommerce/payouts'),
      icon: <PaymentIcon />
    },
    {
      title: 'Shipping Settings',
      description: 'Configure shipping rules and carriers',
      action: () => navigate('/admin/shipping/rules'),
      icon: <LocalShippingIcon />
    }
  ];

  return (
    <Box sx={{ padding: 3 }}>
      <Typography variant="h4" gutterBottom>
        Marketplace Overview
      </Typography>
      <Typography variant="body1" color="textSecondary" paragraph>
        Monitor your marketplace performance and access key management features
      </Typography>

      {/* Statistics Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card
              sx={{
                height: '100%',
                cursor: 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4
                }
              }}
              onClick={() => navigate(stat.link)}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box
                    sx={{
                      backgroundColor: stat.color,
                      borderRadius: 2,
                      p: 1.5,
                      mr: 2
                    }}
                  >
                    {stat.icon}
                  </Box>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="body2" color="textSecondary">
                      {stat.title}
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                      {stat.value}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Quick Actions */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Quick Actions
        </Typography>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {quickActions.map((action, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  '&:hover': {
                    boxShadow: 3,
                    backgroundColor: '#f5f5f5'
                  }
                }}
                onClick={action.action}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 1 }}>
                    <Box sx={{ mr: 2, color: 'primary.main' }}>
                      {action.icon}
                    </Box>
                    <Box>
                      <Typography variant="h6" gutterBottom>
                        {action.title}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        {action.description}
                      </Typography>
                    </Box>
                  </Box>
                  <Button
                    variant="outlined"
                    size="small"
                    sx={{ mt: 2 }}
                    fullWidth
                  >
                    Go to {action.title}
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Info Alert */}
      <Paper sx={{ p: 2, mt: 3, backgroundColor: '#e3f2fd' }}>
        <Typography variant="body2" color="textSecondary">
          <strong>Note:</strong> This is a centralized dashboard for marketplace management.
          Click on any card or quick action to access detailed management pages.
        </Typography>
      </Paper>
    </Box>
  );
};

export default MarketplaceEnhancement;