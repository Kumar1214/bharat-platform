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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  Alert,
  Switch,
  FormControlLabel
} from '@mui/material';
import {
  LocalShipping as LocalShippingIcon,
  Assignment as AssignmentIcon,
  Person as PersonIcon,
  Place as PlaceIcon,
  Receipt as ReceiptIcon,
  Settings as SettingsIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import { shippingService } from '../../../services/api';
import toast from 'react-hot-toast';

const ShippingManagement = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [shippingRules, setShippingRules] = useState([]);
  const [carriers, setCarriers] = useState([]);
  const [shippingOrders, setShippingOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRule, setSelectedRule] = useState(null);
  const [selectedCarrier, setSelectedCarrier] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [openRuleDialog, setOpenRuleDialog] = useState(false);
  const [openCarrierDialog, setOpenCarrierDialog] = useState(false);
  const [openOrderDialog, setOpenOrderDialog] = useState(false);
  const [newRule, setNewRule] = useState({
    zone: '',
    shippingMethod: '',
    minOrderAmount: '',
    cost: '',
    estimatedDays: '',
    isActive: true
  });

  // Fetch shipping data from API
  useEffect(() => {
    const fetchShippingData = async () => {
      try {
        setLoading(true);

        // Fetch shipping rules
        const rulesResponse = await shippingService.getRules();
        if (rulesResponse.data) {
          setShippingRules(rulesResponse.data.data || rulesResponse.data || []);
        }

        // Fetch carriers
        const carriersResponse = await shippingService.getCarriers();
        if (carriersResponse.data) {
          setCarriers(carriersResponse.data.data || carriersResponse.data || []);
        }

        // Fetch shipping orders
        const ordersResponse = await shippingService.getShippingOrders();
        if (ordersResponse.data) {
          setShippingOrders(ordersResponse.data.data || ordersResponse.data || []);
        }
      } catch (error) {
        console.error('Error fetching shipping data:', error);
        toast.error('Failed to load shipping data');
      } finally {
        setLoading(false);
      }
    };

    fetchShippingData();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'shipped': return 'info';
      case 'processing': return 'warning';
      case 'delivered': return 'success';
      case 'cancelled': return 'error';
      case 'active': return 'success';
      case 'inactive': return 'error';
      default: return 'default';
    }
  };

  const handleOpenRuleDialog = (rule = null) => {
    if (rule) {
      setSelectedRule(rule);
      setNewRule({
        zone: rule.zone,
        shippingMethod: rule.shippingMethod,
        minOrderAmount: rule.minOrderAmount,
        cost: rule.cost,
        estimatedDays: rule.estimatedDays,
        isActive: rule.isActive
      });
    } else {
      setSelectedRule(null);
      setNewRule({
        zone: '',
        shippingMethod: '',
        minOrderAmount: '',
        cost: '',
        estimatedDays: '',
        isActive: true
      });
    }
    setOpenRuleDialog(true);
  };

  const handleCloseRuleDialog = () => {
    setOpenRuleDialog(false);
    setSelectedRule(null);
  };

  const handleOpenCarrierDialog = (carrier) => {
    setSelectedCarrier(carrier);
    setOpenCarrierDialog(true);
  };

  const handleCloseCarrierDialog = () => {
    setOpenCarrierDialog(false);
    setSelectedCarrier(null);
  };

  const handleOpenOrderDialog = (order) => {
    setSelectedOrder(order);
    setOpenOrderDialog(true);
  };

  const handleCloseOrderDialog = () => {
    setOpenOrderDialog(false);
    setSelectedOrder(null);
  };

  const handleSaveRule = async () => {
    try {
      if (selectedRule) {
        // Update existing rule
        const response = await shippingService.updateRule(selectedRule.id, newRule);
        setShippingRules(rules =>
          rules.map(rule => rule.id === selectedRule.id ? { ...rule, ...newRule } : rule)
        );
        toast.success('Shipping rule updated successfully');
      } else {
        // Create new rule
        const response = await shippingService.createRule(newRule);
        setShippingRules([...shippingRules, response.data]);
        toast.success('Shipping rule created successfully');
      }
      handleCloseRuleDialog();
    } catch (error) {
      console.error('Error saving shipping rule:', error);
      toast.error('Failed to save shipping rule');
    }
  };

  const handleDeleteRule = async (id) => {
    if (window.confirm('Are you sure you want to delete this shipping rule?')) {
      try {
        await shippingService.deleteRule(id);
        setShippingRules(shippingRules.filter(rule => rule.id !== id));
        toast.success('Shipping rule deleted successfully');
      } catch (error) {
        console.error('Error deleting shipping rule:', error);
        toast.error('Failed to delete shipping rule');
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewRule(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const updateOrderStatus = async (status) => {
    if (!selectedOrder) return;

    try {
      await shippingService.updateTracking(selectedOrder.id, { status });
      setShippingOrders(orders =>
        orders.map(order => order.id === selectedOrder.id ? { ...order, status } : order)
      );
      toast.success('Order status updated successfully');
      handleCloseOrderDialog();
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error('Failed to update order status');
    }
  };

  return (
    <Box sx={{ padding: 3 }}>
      <Typography variant="h4" gutterBottom>
        Shipping Management
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Shipping Stats Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <LocalShippingIcon color="primary" sx={{ fontSize: 40 }} />
                <Box ml={2}>
                  <Typography color="textSecondary" variant="h6">Shipping Rules</Typography>
                  <Typography variant="h4">{shippingRules.length}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <PersonIcon color="secondary" sx={{ fontSize: 40 }} />
                <Box ml={2}>
                  <Typography color="textSecondary" variant="h6">Active Carriers</Typography>
                  <Typography variant="h4">{carriers.filter(c => c.enabled).length}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <AssignmentIcon color="success" sx={{ fontSize: 40 }} />
                <Box ml={2}>
                  <Typography color="textSecondary" variant="h6">Shipping Orders</Typography>
                  <Typography variant="h4">{shippingOrders.length}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <PlaceIcon color="info" sx={{ fontSize: 40 }} />
                <Box ml={2}>
                  <Typography color="textSecondary" variant="h6">Shipped Today</Typography>
                  <Typography variant="h4">{shippingOrders.filter(o => o.status === 'shipped').length}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs for different shipping sections */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab label="Shipping Rules" />
            <Tab label="Carriers" />
            <Tab label="Shipping Orders" />
          </Tabs>
        </Box>

        {/* Shipping Rules Tab */}
        {activeTab === 0 && (
          <CardContent>
            <Box display="flex" justifyContent="space-between" mb={2}>
              <Typography variant="h6">Shipping Rules Configuration</Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenRuleDialog()}
              >
                Add Rule
              </Button>
            </Box>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Zone</TableCell>
                    <TableCell>Method</TableCell>
                    <TableCell>Min Order</TableCell>
                    <TableCell>Cost</TableCell>
                    <TableCell>Est. Days</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {shippingRules.map((rule) => (
                    <TableRow key={rule.id}>
                      <TableCell>{rule.zone}</TableCell>
                      <TableCell>{rule.shippingMethod}</TableCell>
                      <TableCell>₹{rule.minOrderAmount}</TableCell>
                      <TableCell>₹{rule.cost}</TableCell>
                      <TableCell>{rule.estimatedDays} days</TableCell>
                      <TableCell>
                        <Chip
                          label={rule.isActive ? 'Active' : 'Inactive'}
                          size="small"
                          color={getStatusColor(rule.isActive ? 'active' : 'inactive')}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => handleOpenRuleDialog(rule)}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton size="small">
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        )}

        {/* Carriers Tab */}
        {activeTab === 1 && (
          <CardContent>
            <Box display="flex" justifyContent="space-between" mb={2}>
              <Typography variant="h6">Shipping Carrier Management</Typography>
              <Button variant="contained" startIcon={<SettingsIcon />}>
                Configure API
              </Button>
            </Box>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Carrier</TableCell>
                    <TableCell>Tracking URL</TableCell>
                    <TableCell>Integration Status</TableCell>
                    <TableCell>Enabled</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {carriers.map((carrier) => (
                    <TableRow key={carrier.id}>
                      <TableCell>
                        <div style={{ fontWeight: 'bold' }}>{carrier.name}</div>
                      </TableCell>
                      <TableCell>
                        <a href={carrier.trackingUrl} target="_blank" rel="noopener noreferrer">
                          {carrier.trackingUrl}
                        </a>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={carrier.integrationStatus}
                          size="small"
                          color={getStatusColor(carrier.integrationStatus)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={carrier.enabled ? 'Yes' : 'No'}
                          size="small"
                          color={carrier.enabled ? 'success' : 'error'}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => handleOpenCarrierDialog(carrier)}
                        >
                          <EditIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        )}

        {/* Shipping Orders Tab */}
        {activeTab === 2 && (
          <CardContent>
            <Typography variant="h6" gutterBottom>Shipping Order Management</Typography>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Order ID</TableCell>
                    <TableCell>Customer</TableCell>
                    <TableCell>Method</TableCell>
                    <TableCell>Cost</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Carrier</TableCell>
                    <TableCell>Tracking</TableCell>
                    <TableCell>Est. Delivery</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {shippingOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <div style={{ fontWeight: 'bold' }}>{order.orderId}</div>
                      </TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell>{order.shippingMethod}</TableCell>
                      <TableCell>₹{order.cost}</TableCell>
                      <TableCell>
                        <Chip
                          label={order.status}
                          size="small"
                          color={getStatusColor(order.status)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{order.carrier || '-'}</TableCell>
                      <TableCell>{order.trackingNumber || '-'}</TableCell>
                      <TableCell>{order.estimatedDelivery}</TableCell>
                      <TableCell>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => handleOpenOrderDialog(order)}
                        >
                          Manage
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        )}
      </Card>

      {/* Shipping Rule Dialog */}
      <Dialog open={openRuleDialog} onClose={handleCloseRuleDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedRule ? 'Edit Shipping Rule' : 'Add New Shipping Rule'}
          <IconButton
            aria-label="close"
            onClick={handleCloseRuleDialog}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <span>×</span>
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                autoFocus
                margin="dense"
                name="zone"
                label="Zone"
                fullWidth
                variant="outlined"
                value={newRule.zone}
                onChange={handleInputChange}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                margin="dense"
                name="shippingMethod"
                label="Shipping Method"
                fullWidth
                variant="outlined"
                value={newRule.shippingMethod}
                onChange={handleInputChange}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                name="minOrderAmount"
                label="Minimum Order Amount"
                fullWidth
                variant="outlined"
                type="number"
                value={newRule.minOrderAmount}
                onChange={handleInputChange}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                name="cost"
                label="Shipping Cost"
                fullWidth
                variant="outlined"
                type="number"
                value={newRule.cost}
                onChange={handleInputChange}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                name="estimatedDays"
                label="Estimated Days"
                fullWidth
                variant="outlined"
                type="number"
                value={newRule.estimatedDays}
                onChange={handleInputChange}
              />
            </Grid>

            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    name="isActive"
                    checked={newRule.isActive}
                    onChange={handleInputChange}
                  />
                }
                label="Active"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseRuleDialog}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveRule}>
            {selectedRule ? 'Update Rule' : 'Create Rule'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Carrier Dialog */}
      <Dialog open={openCarrierDialog} onClose={handleCloseCarrierDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          Configure Carrier: {selectedCarrier?.name}
          <IconButton
            aria-label="close"
            onClick={handleCloseCarrierDialog}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <span>×</span>
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {selectedCarrier && (
            <>
              <Typography variant="h6" gutterBottom>
                {selectedCarrier.name}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                <strong>Tracking URL:</strong> {selectedCarrier.trackingUrl}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                <strong>API Key:</strong> {selectedCarrier.apiKey}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                <strong>Integration Status:</strong>
                <Chip
                  label={selectedCarrier.integrationStatus}
                  size="small"
                  color={getStatusColor(selectedCarrier.integrationStatus)}
                  variant="outlined"
                  sx={{ ml: 1 }}
                />
              </Typography>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseCarrierDialog}>Close</Button>
          <Button variant="contained">Save Configuration</Button>
        </DialogActions>
      </Dialog>

      {/* Order Dialog */}
      <Dialog open={openOrderDialog} onClose={handleCloseOrderDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          Manage Shipping: {selectedOrder?.orderId}
          <IconButton
            aria-label="close"
            onClick={handleCloseOrderDialog}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <span>×</span>
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {selectedOrder && (
            <>
              <Typography variant="h6" gutterBottom>
                {selectedOrder.customer}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                <strong>Address:</strong> {selectedOrder.address}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                <strong>Shipping Method:</strong> {selectedOrder.shippingMethod}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                <strong>Cost:</strong> ₹{selectedOrder.cost}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                <strong>Status:</strong>
                <Chip
                  label={selectedOrder.status}
                  size="small"
                  color={getStatusColor(selectedOrder.status)}
                  variant="outlined"
                  sx={{ ml: 1 }}
                />
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                <strong>Carrier:</strong> {selectedOrder.carrier || 'Not assigned'}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                <strong>Tracking Number:</strong> {selectedOrder.trackingNumber || 'Not assigned'}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                <strong>Estimated Delivery:</strong> {selectedOrder.estimatedDelivery}
              </Typography>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseOrderDialog}>Close</Button>
          <Button
            variant="contained"
            onClick={() => updateOrderStatus('shipped')}
            disabled={selectedOrder?.status === 'delivered' || selectedOrder?.status === 'shipped'}
          >
            Mark as Shipped
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ShippingManagement;