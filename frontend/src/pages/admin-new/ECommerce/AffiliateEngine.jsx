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
  FormControlLabel,
  LinearProgress
} from '@mui/material';
import {
  Loyalty as LoyaltyIcon,
  PersonAdd as PersonAddIcon,
  TrendingUp as TrendingUpIcon,
  MonetizationOn as MonetizationOnIcon,
  Assignment as AssignmentIcon,
  Receipt as ReceiptIcon,
  People as PeopleIcon,
  Link as LinkIcon,
  Share as ShareIcon,
  ContentCopy as ContentCopyIcon
} from '@mui/icons-material';
import { usePlugins } from '../../../context/PluginContext';
import { affiliateService } from '../../../services/api';
import toast from 'react-hot-toast';

const AffiliateEngine = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [affiliates, setAffiliates] = useState([]);
  const [commissions, setCommissions] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newAffiliate, setNewAffiliate] = useState({
    name: '',
    email: '',
    commissionRate: 10,
    status: 'active',
    referralCode: ''
  });
  const [openAffiliateDialog, setOpenAffiliateDialog] = useState(false);
  const [copied, setCopied] = useState(false);

  const { isPluginActive } = usePlugins();
  const [error, setError] = useState(null);

  const fetchAffiliateData = async () => {
    try {
      setLoading(true);
      const [affsRes, commsRes, refsRes] = await Promise.all([
        affiliateService.getAll(),
        affiliateService.getCommissions(),
        affiliateService.getReferrals()
      ]);

      if (affsRes.data.success) setAffiliates(affsRes.data.data);
      if (commsRes.data.success) setCommissions(commsRes.data.data);
      if (refsRes.data.success) setReferrals(refsRes.data.data);
    } catch (err) {
      console.error('Failed to fetch affiliate data:', err);
      setError('Failed to load affiliate engine data. Ensure the plugin is active.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isPluginActive('affiliate-engine')) {
      fetchAffiliateData();
    } else {
      setLoading(false);
    }
  }, [isPluginActive]);

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await affiliateService.updateStatus(id, status);
      if (res.data.success) {
        toast.success('Affiliate status updated successfully!');
        fetchAffiliateData();
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'error';
      case 'pending': return 'warning';
      case 'paid': return 'success';
      case 'converted': return 'success';
      default: return 'default';
    }
  };

  const handleOpenAffiliateDialog = () => {
    setNewAffiliate({
      name: '',
      email: '',
      commissionRate: 10,
      status: 'active',
      referralCode: ''
    });
    setOpenAffiliateDialog(true);
  };

  const handleCloseAffiliateDialog = () => {
    setOpenAffiliateDialog(false);
  };

  const handleCreateAffiliate = async () => {
    try {
      await affiliateService.createAffiliate(newAffiliate);
      toast.success('Affiliate created successfully');
      // Refresh the affiliates list
      fetchAffiliateData();
      handleCloseAffiliateDialog();
    } catch (error) {
      console.error('Error creating affiliate:', error);
      toast.error('Failed to create affiliate');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewAffiliate(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!loading && !isPluginActive('affiliate-engine')) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning">
          <Typography variant="h6">Affiliate Engine Plugin is Inactive</Typography>
          Please activate the plugin from System Settings to use this feature.
        </Alert>
      </Box>
    );
  }

  if (loading) return <LinearProgress />;

  return (
    <Box sx={{ padding: 3 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Typography variant="h4" gutterBottom>
        Affiliate Engine Management
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Affiliate Stats Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <PeopleIcon color="primary" sx={{ fontSize: 40 }} />
                <Box ml={2}>
                  <Typography color="textSecondary" variant="h6">Total Affiliates</Typography>
                  <Typography variant="h4">{affiliates.length}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <TrendingUpIcon color="secondary" sx={{ fontSize: 40 }} />
                <Box ml={2}>
                  <Typography color="textSecondary" variant="h6">Total Referrals</Typography>
                  <Typography variant="h4">{referrals.length}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <MonetizationOnIcon color="success" sx={{ fontSize: 40 }} />
                <Box ml={2}>
                  <Typography color="textSecondary" variant="h6">Total Commission</Typography>
                  <Typography variant="h4">₹{affiliates.reduce((sum, aff) => sum + aff.totalCommission, 0).toLocaleString()}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <AssignmentIcon color="info" sx={{ fontSize: 40 }} />
                <Box ml={2}>
                  <Typography color="textSecondary" variant="h6">Pending Payouts</Typography>
                  <Typography variant="h4">₹{commissions.filter(c => c.status === 'pending').reduce((sum, c) => sum + c.commissionAmount, 0).toLocaleString()}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs for different affiliate sections */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab label="Affiliates" />
            <Tab label="Commissions" />
            <Tab label="Referrals" />
            <Tab label="Settings" />
          </Tabs>
        </Box>

        {/* Affiliates Tab */}
        {activeTab === 0 && (
          <CardContent>
            <Box display="flex" justifyContent="space-between" mb={2}>
              <Typography variant="h6">Affiliate Partners</Typography>
              <Button
                variant="contained"
                startIcon={<PersonAddIcon />}
                onClick={handleOpenAffiliateDialog}
              >
                Add Affiliate
              </Button>
            </Box>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Affiliate</TableCell>
                    <TableCell>Contact</TableCell>
                    <TableCell>Commission Rate</TableCell>
                    <TableCell>Total Referrals</TableCell>
                    <TableCell>Total Commission</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Join Date</TableCell>
                    <TableCell>Referral Link</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {affiliates.map((affiliate) => (
                    <TableRow key={affiliate.id}>
                      <TableCell>
                        <div>
                          <div style={{ fontWeight: 'bold' }}>{affiliate.name}</div>
                          <div style={{ fontSize: '0.8rem', color: '#666' }}>
                            {affiliate.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{affiliate.phone}</TableCell>
                      <TableCell>{affiliate.commissionRate}%</TableCell>
                      <TableCell>{affiliate.totalReferrals}</TableCell>
                      <TableCell>₹{affiliate.totalCommission.toLocaleString()}</TableCell>
                      <TableCell>
                        <Chip
                          label={affiliate.status}
                          size="small"
                          color={getStatusColor(affiliate.status)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{affiliate.joinDate}</TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <TextField
                            size="small"
                            value={`https://bharatworld.org?ref=${affiliate.referralCode}`}
                            variant="outlined"
                            sx={{ width: '200px', mr: 1 }}
                            InputProps={{
                              readOnly: true,
                            }}
                          />
                          <IconButton
                            size="small"
                            onClick={() => copyToClipboard(`https://bharatworld.org?ref=${affiliate.referralCode}`)}
                          >
                            <ContentCopyIcon />
                          </IconButton>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Button variant="outlined" size="small">Manage</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        )}

        {/* Commissions Tab */}
        {activeTab === 1 && (
          <CardContent>
            <Box display="flex" justifyContent="space-between" mb={2}>
              <Typography variant="h6">Commission Tracking</Typography>
              <Button variant="contained" startIcon={<ReceiptIcon />}>
                Process Payouts
              </Button>
            </Box>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Affiliate</TableCell>
                    <TableCell>Order ID</TableCell>
                    <TableCell>Order Value</TableCell>
                    <TableCell>Commission Rate</TableCell>
                    <TableCell>Commission Amount</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {commissions.map((commission) => (
                    <TableRow key={commission.id}>
                      <TableCell>{commission.affiliate}</TableCell>
                      <TableCell>{commission.orderId}</TableCell>
                      <TableCell>₹{commission.orderValue.toLocaleString()}</TableCell>
                      <TableCell>{commission.commissionRate}%</TableCell>
                      <TableCell>₹{commission.commissionAmount.toLocaleString()}</TableCell>
                      <TableCell>
                        <Chip
                          label={commission.status}
                          size="small"
                          color={getStatusColor(commission.status)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{commission.date}</TableCell>
                      <TableCell>
                        <Button variant="outlined" size="small">View</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        )}

        {/* Referrals Tab */}
        {activeTab === 2 && (
          <CardContent>
            <Typography variant="h6" gutterBottom>Referral Tracking</Typography>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Affiliate</TableCell>
                    <TableCell>Customer</TableCell>
                    <TableCell>Customer Email</TableCell>
                    <TableCell>Order Value</TableCell>
                    <TableCell>Commission</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {referrals.map((referral) => (
                    <TableRow key={referral.id}>
                      <TableCell>{referral.affiliate}</TableCell>
                      <TableCell>{referral.customer}</TableCell>
                      <TableCell>{referral.customerEmail}</TableCell>
                      <TableCell>₹{referral.orderValue.toLocaleString()}</TableCell>
                      <TableCell>₹{referral.commission.toLocaleString()}</TableCell>
                      <TableCell>
                        <Chip
                          label={referral.status}
                          size="small"
                          color={getStatusColor(referral.status)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{referral.date}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        )}

        {/* Settings Tab */}
        {activeTab === 3 && (
          <CardContent>
            <Typography variant="h6" gutterBottom>Affiliate Program Settings</Typography>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Program Configuration</Typography>

                    <TextField
                      fullWidth
                      label="Default Commission Rate (%)"
                      type="number"
                      defaultValue="10"
                      margin="normal"
                    />

                    <TextField
                      fullWidth
                      label="Cookie Duration (days)"
                      type="number"
                      defaultValue="30"
                      margin="normal"
                    />

                    <TextField
                      fullWidth
                      label="Minimum Payout Amount"
                      type="number"
                      defaultValue="1000"
                      margin="normal"
                    />

                    <FormControlLabel
                      control={<Switch defaultChecked />}
                      label="Enable Affiliate Registration"
                      sx={{ mt: 2 }}
                    />

                    <FormControlLabel
                      control={<Switch defaultChecked />}
                      label="Auto-approve Affiliates"
                      sx={{ mt: 1 }}
                    />
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Commission Rules</Typography>

                    <TextField
                      fullWidth
                      label="Commission for Courses (%)"
                      type="number"
                      defaultValue="15"
                      margin="normal"
                    />

                    <TextField
                      fullWidth
                      label="Commission for Products (%)"
                      type="number"
                      defaultValue="12"
                      margin="normal"
                    />

                    <TextField
                      fullWidth
                      label="Commission for Subscriptions (%)"
                      type="number"
                      defaultValue="20"
                      margin="normal"
                    />

                    <TextField
                      fullWidth
                      label="Commission for Events (%)"
                      type="number"
                      defaultValue="18"
                      margin="normal"
                    />
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </CardContent>
        )}
      </Card>

      {/* Create Affiliate Dialog */}
      <Dialog open={openAffiliateDialog} onClose={handleCloseAffiliateDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Affiliate</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                autoFocus
                margin="dense"
                name="name"
                label="Full Name"
                fullWidth
                variant="outlined"
                value={newAffiliate.name}
                onChange={handleInputChange}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                margin="dense"
                name="email"
                label="Email Address"
                fullWidth
                variant="outlined"
                value={newAffiliate.email}
                onChange={handleInputChange}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                name="commissionRate"
                label="Commission Rate (%)"
                fullWidth
                variant="outlined"
                type="number"
                value={newAffiliate.commissionRate}
                onChange={handleInputChange}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth margin="dense">
                <InputLabel>Status</InputLabel>
                <Select
                  name="status"
                  value={newAffiliate.status}
                  onChange={handleInputChange}
                  label="Status"
                >
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                margin="dense"
                name="referralCode"
                label="Referral Code (auto-generated if left blank)"
                fullWidth
                variant="outlined"
                value={newAffiliate.referralCode}
                onChange={handleInputChange}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseAffiliateDialog}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateAffiliate}>
            Create Affiliate
          </Button>
        </DialogActions>
      </Dialog>

      {/* Copy Success Alert */}
      {copied && (
        <Alert
          severity="success"
          sx={{ position: 'fixed', bottom: 20, right: 20, zIndex: 9999 }}
          onClose={() => setCopied(false)}
        >
          Referral link copied to clipboard!
        </Alert>
      )}
    </Box>
  );
};

export default AffiliateEngine;