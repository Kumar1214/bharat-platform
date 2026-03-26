import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Avatar,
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
  Alert
} from '@mui/material';
import {
  Psychology as PsychologyIcon,
  Event as EventIcon,
  Person as PersonIcon,
  CalendarToday as CalendarTodayIcon,
  Assignment as AssignmentIcon,
  Done as DoneIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';
import { astrologyService } from '../../../services/api';
import toast from 'react-hot-toast';

const AstrologyManagement = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [profiles, setProfiles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [openProfileDialog, setOpenProfileDialog] = useState(false);
  const [openBookingDialog, setOpenBookingDialog] = useState(false);

  // Fetch astrology data from API
  useEffect(() => {
    const fetchAstrologyData = async () => {
      try {
        setLoading(true);

        // Fetch astrologer profiles
        const profilesResponse = await astrologyService.getProfiles();
        if (profilesResponse.data) {
          setProfiles(profilesResponse.data.data || profilesResponse.data || []);
        }

        // Fetch bookings
        const bookingsResponse = await astrologyService.getBookings();
        if (bookingsResponse.data) {
          setBookings(bookingsResponse.data.data || bookingsResponse.data || []);
        }
      } catch (error) {
        console.error('Error fetching astrology data:', error);
        toast.error('Failed to load astrology data');
      } finally {
        setLoading(false);
      }
    };

    fetchAstrologyData();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'error';
      case 'confirmed': return 'success';
      case 'pending': return 'warning';
      case 'completed': return 'info';
      case 'cancelled': return 'error';
      case 'paid': return 'success';
      default: return 'default';
    }
  };

  const handleOpenProfileDialog = (profile) => {
    setSelectedProfile(profile);
    setOpenProfileDialog(true);
  };

  const handleCloseProfileDialog = () => {
    setOpenProfileDialog(false);
    setSelectedProfile(null);
  };

  const handleOpenBookingDialog = (booking) => {
    setSelectedBooking(booking);
    setOpenBookingDialog(true);
  };

  const handleCloseBookingDialog = () => {
    setOpenBookingDialog(false);
    setSelectedBooking(null);
  };

  const updateBookingStatus = async (status) => {
    try {
      await astrologyService.updateBookingStatus(selectedBooking.id, status);
      toast.success('Booking status updated successfully');
      // Update local state
      setBookings(prev => prev.map(b =>
        b.id === selectedBooking.id ? { ...b, status } : b
      ));
      handleCloseBookingDialog();
    } catch (error) {
      console.error('Error updating booking status:', error);
      toast.error('Failed to update booking status');
    }
  };

  return (
    <Box sx={{ padding: 3 }}>
      <Typography variant="h4" gutterBottom>
        Astrology Management
      </Typography>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-6">
        <div>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                  <PsychologyIcon />
                </Avatar>
                <Box>
                  <Typography color="textSecondary" variant="body2">Total Astrologers</Typography>
                  <Typography variant="h5">{profiles.length}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'secondary.main', mr: 2 }}>
                  <EventIcon />
                </Avatar>
                <Box>
                  <Typography color="textSecondary" variant="body2">Total Bookings</Typography>
                  <Typography variant="h5">{bookings.length}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                  <AssignmentIcon />
                </Avatar>
                <Box>
                  <Typography color="textSecondary" variant="body2">Completed Sessions</Typography>
                  <Typography variant="h5">{bookings.filter(b => b.status === 'completed').length}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                  <CalendarTodayIcon />
                </Avatar>
                <Box>
                  <Typography color="textSecondary" variant="body2">Pending Bookings</Typography>
                  <Typography variant="h5">{bookings.filter(b => b.status === 'pending').length}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tabs for different astrology sections */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab label="Astrologers" />
            <Tab label="Bookings" />
            <Tab label="Consultations" />
          </Tabs>
        </Box>

        {/* Astrologers Tab */}
        {activeTab === 0 && (
          <CardContent>
            <Box display="flex" justifyContent="space-between" mb={2}>
              <Typography variant="h6">Astrologer Management</Typography>
              <Button variant="contained" startIcon={<PersonIcon />}>
                Add Astrologer
              </Button>
            </Box>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Astrologer</TableCell>
                    <TableCell>Specialization</TableCell>
                    <TableCell>Experience</TableCell>
                    <TableCell>Rating</TableCell>
                    <TableCell>Languages</TableCell>
                    <TableCell>Fee</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Consultations</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {profiles.map((profile) => (
                    <TableRow key={profile.id}>
                      <TableCell>
                        <div>
                          <div style={{ fontWeight: 'bold' }}>{profile.name}</div>
                          <div style={{ fontSize: '0.8rem', color: '#666' }}>
                            {profile.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{profile.specialization}</TableCell>
                      <TableCell>{profile.experience} years</TableCell>
                      <TableCell>
                        {'★'.repeat(Math.floor(profile.rating)) + '☆'.repeat(5 - Math.floor(profile.rating))} {profile.rating}
                      </TableCell>
                      <TableCell>{profile.languages.join(', ')}</TableCell>
                      <TableCell>₹{profile.consultationFee}</TableCell>
                      <TableCell>
                        <Chip
                          label={profile.status}
                          size="small"
                          color={getStatusColor(profile.status)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{profile.totalConsultations}</TableCell>
                      <TableCell>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => handleOpenProfileDialog(profile)}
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

        {/* Bookings Tab */}
        {activeTab === 1 && (
          <CardContent>
            <Typography variant="h6" gutterBottom>Booking Management</Typography>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Customer</TableCell>
                    <TableCell>Astrologer</TableCell>
                    <TableCell>Date & Time</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Fee</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Payment</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {bookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell>
                        <div>{booking.customer}</div>
                        <div style={{ fontSize: '0.8rem', color: '#666' }}>
                          {booking.customerEmail}
                        </div>
                      </TableCell>
                      <TableCell>{booking.astrologer}</TableCell>
                      <TableCell>
                        {booking.scheduledDate} at {booking.scheduledTime}
                      </TableCell>
                      <TableCell>{booking.type}</TableCell>
                      <TableCell>₹{booking.fee}</TableCell>
                      <TableCell>
                        <Chip
                          label={booking.status}
                          size="small"
                          color={getStatusColor(booking.status)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={booking.paymentStatus}
                          size="small"
                          color={getStatusColor(booking.paymentStatus)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => handleOpenBookingDialog(booking)}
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

        {/* Consultations Tab */}
        {activeTab === 2 && (
          <CardContent>
            <Typography variant="h6" gutterBottom>Consultation Tracking</Typography>
            <Typography variant="body1" color="textSecondary">
              Detailed consultation history and feedback tracking coming soon...
            </Typography>
          </CardContent>
        )}
      </Card>

      {/* Profile Dialog */}
      <Dialog open={openProfileDialog} onClose={handleCloseProfileDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          Astrologer Profile: {selectedProfile?.name}
          <IconButton
            aria-label="close"
            onClick={handleCloseProfileDialog}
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
          {selectedProfile && (
            <>
              <Typography variant="h6" gutterBottom>
                {selectedProfile.name}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                {selectedProfile.email}
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>Specialization:</strong> {selectedProfile.specialization}
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>Experience:</strong> {selectedProfile.experience} years
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>Rating:</strong> {selectedProfile.rating}/5.0
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>Consultation Fee:</strong> ₹{selectedProfile.consultationFee}
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>Languages:</strong> {selectedProfile.languages.join(', ')}
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>Total Consultations:</strong> {selectedProfile.totalConsultations}
              </Typography>
              <Typography variant="body1">
                <strong>Status:</strong>
                <Chip
                  label={selectedProfile.status}
                  size="small"
                  color={getStatusColor(selectedProfile.status)}
                  variant="outlined"
                  sx={{ ml: 1 }}
                />
              </Typography>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseProfileDialog}>Close</Button>
          <Button variant="contained">Edit Profile</Button>
        </DialogActions>
      </Dialog>

      {/* Booking Dialog */}
      <Dialog open={openBookingDialog} onClose={handleCloseBookingDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          Manage Booking: #{selectedBooking?.id}
          <IconButton
            aria-label="close"
            onClick={handleCloseBookingDialog}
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
          {selectedBooking && (
            <>
              <Typography variant="h6" gutterBottom>
                {selectedBooking.customer}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                {selectedBooking.customerEmail}
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>Astrologer:</strong> {selectedBooking.astrologer}
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>Date & Time:</strong> {selectedBooking.scheduledDate} at {selectedBooking.scheduledTime}
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>Type:</strong> {selectedBooking.type}
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>Fee:</strong> ₹{selectedBooking.fee}
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>Status:</strong>
                <Chip
                  label={selectedBooking.status}
                  size="small"
                  color={getStatusColor(selectedBooking.status)}
                  variant="outlined"
                  sx={{ ml: 1 }}
                />
              </Typography>
              <Typography variant="body1">
                <strong>Payment:</strong>
                <Chip
                  label={selectedBooking.paymentStatus}
                  size="small"
                  color={getStatusColor(selectedBooking.paymentStatus)}
                  variant="outlined"
                  sx={{ ml: 1 }}
                />
              </Typography>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseBookingDialog}>Close</Button>
          <Button
            variant="contained"
            color="success"
            startIcon={<DoneIcon />}
            onClick={() => updateBookingStatus('confirmed')}
            disabled={selectedBooking?.status === 'completed' || selectedBooking?.status === 'cancelled'}
          >
            Confirm
          </Button>
          <Button
            variant="contained"
            color="error"
            startIcon={<CancelIcon />}
            onClick={() => updateBookingStatus('cancelled')}
            disabled={selectedBooking?.status === 'completed' || selectedBooking?.status === 'cancelled'}
          >
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AstrologyManagement;