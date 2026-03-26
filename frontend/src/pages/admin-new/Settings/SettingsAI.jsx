import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Typography,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Alert,
  CircularProgress
} from '@mui/material';
import { Settings as SettingsIcon, AutoFixHigh as AutoFixHighIcon } from '@mui/icons-material';
import api, { settingsService } from '../../../services/api';

const SettingsAI = () => {
  const [settings, setSettings] = useState({
    adminIntent: '',
    userIntent: '',
    temperature: 0.7,
    maxTokens: 500
  });
  const [providers, setProviders] = useState({
    openai: false,
    gemini: false
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info');

  useEffect(() => {
    fetchAISettings();
  }, []);

  const fetchAISettings = async () => {
    try {
      setLoading(true);

      // Real API call using settingsService
      const response = await settingsService.getSettingsByCategory('ai');

      if (response.data && response.data.data) {
        const data = response.data.data;
        setSettings({
          adminIntent: data.adminIntent || '',
          userIntent: data.userIntent || '',
          temperature: data.temperature || 0.7,
          maxTokens: data.maxTokens || 500
        });
        setProviders(data.providers || { openai: false, gemini: false });
      } else {
        // Fallback to defaults if no data
        setupDefaults();
      }
    } catch (error) {
      console.error('Error fetching AI settings:', error);
      // Fallback to defaults on error
      setupDefaults();
    } finally {
      setLoading(false);
    }
  };

  const setupDefaults = () => {
    const mockData = {
      adminIntent: "Provide insightful analytics and recommendations for platform administrators based on user activity, sales, and content performance.",
      userIntent: "Assist users with platform navigation, content discovery, and problem-solving in a friendly and helpful manner.",
      temperature: 0.7,
      maxTokens: 500,
      providers: {
        openai: true,
        gemini: true
      }
    };

    setSettings({
      adminIntent: mockData.adminIntent,
      userIntent: mockData.userIntent,
      temperature: mockData.temperature,
      maxTokens: mockData.maxTokens
    });
    setProviders(mockData.providers);
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      setMessage('');

      // Real API call using settingsService
      await settingsService.updateSettingsAdmin('ai', {
        ...settings,
        providers
      });

      setMessage('AI settings updated successfully!');
      setMessageType('success');
    } catch (error) {
      console.error('Error saving AI settings:', error);
      setMessage('Failed to update AI settings');
      setMessageType('error');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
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
        AI Configuration
      </Typography>

      {message && (
        <Alert severity={messageType} sx={{ mb: 2 }}>
          {message}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardHeader
              title="AI Behavior Settings"
              avatar={<AutoFixHighIcon />}
            />
            <CardContent>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Admin Intent"
                    name="adminIntent"
                    value={settings.adminIntent}
                    onChange={handleChange}
                    multiline
                    rows={4}
                    variant="outlined"
                    helperText="Define how the AI should behave when generating insights for administrators"
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="User Intent"
                    name="userIntent"
                    value={settings.userIntent}
                    onChange={handleChange}
                    multiline
                    rows={4}
                    variant="outlined"
                    helperText="Define how the AI should interact with platform users"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Temperature (0-1)"
                    name="temperature"
                    type="number"
                    value={settings.temperature}
                    onChange={handleChange}
                    variant="outlined"
                    inputProps={{ min: 0, max: 1, step: 0.1 }}
                    helperText="Controls randomness in AI responses (lower = more focused)"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Max Tokens"
                    name="maxTokens"
                    type="number"
                    value={settings.maxTokens}
                    onChange={handleChange}
                    variant="outlined"
                    inputProps={{ min: 100, max: 2000 }}
                    helperText="Maximum length of AI responses"
                  />
                </Grid>
              </Grid>

              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  startIcon={<SettingsIcon />}
                  onClick={handleSaveSettings}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Settings'}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardHeader
              title="AI Providers"
              avatar={<AutoFixHighIcon />}
            />
            <CardContent>
              <Typography variant="body1" gutterBottom>
                Connected AI Services:
              </Typography>

              <Box sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ mr: 2 }}>
                    <img
                      src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/OpenAI_logo.svg/1200px-OpenAI_logo.svg.png"
                      alt="OpenAI"
                      style={{ height: 40, width: 'auto' }}
                    />
                  </Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={providers.openai}
                        disabled
                        color="primary"
                      />
                    }
                    label={providers.openai ? "Connected" : "Not Connected"}
                  />
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Box sx={{ mr: 2 }}>
                    <img
                      src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Google_Gemini_logo.svg/1200px-Google_Gemini_logo.svg.png"
                      alt="Gemini"
                      style={{ height: 40, width: 'auto' }}
                    />
                  </Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={providers.gemini}
                        disabled
                        color="primary"
                      />
                    }
                    label={providers.gemini ? "Connected" : "Not Connected"}
                  />
                </Box>
              </Box>

              <Alert severity="info" sx={{ mt: 3 }}>
                To connect AI providers, add your API keys to the environment variables.
              </Alert>
            </CardContent>
          </Card>

          <Card sx={{ mt: 3 }}>
            <CardHeader
              title="AI Capabilities"
              avatar={<AutoFixHighIcon />}
            />
            <CardContent>
              <Typography variant="body2" color="textSecondary" paragraph>
                <strong>Admin Insights:</strong> Generate actionable insights from platform analytics
              </Typography>
              <Typography variant="body2" color="textSecondary" paragraph>
                <strong>User Assistance:</strong> Provide contextual help to platform users
              </Typography>
              <Typography variant="body2" color="textSecondary" paragraph>
                <strong>Automated Notifications:</strong> Generate intelligent alerts based on platform events
              </Typography>
              <Typography variant="body2" color="textSecondary" paragraph>
                <strong>Content Recommendations:</strong> Suggest relevant content to users
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SettingsAI;