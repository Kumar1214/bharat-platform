// src/services/SessionManager.js
class SessionManager {
  constructor() {
    this.sessionKey = 'bharat_session';
    this.broadcastChannel = null;
    
    // Initialize broadcast channel for cross-tab communication
    if (typeof window !== 'undefined' && typeof window.BroadcastChannel !== 'undefined') {
      try {
        this.broadcastChannel = new BroadcastChannel('bharat_session_channel');
        this.broadcastChannel.onmessage = this.handleBroadcastMessage.bind(this);
      } catch (error) {
        console.warn('BroadcastChannel not available, falling back to localStorage only:', error);
      }
    }
    
    // Listen for storage changes (when another tab updates localStorage)
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', this.handleStorageChange.bind(this));
    }
    
    // Check for existing session on initialization
    // NOTE: We're not calling this during initialization to avoid interfering with login
    // this.checkForConflictingSessions();
  }

  // Create a unique tab ID
  getTabId() {
    if (typeof window === 'undefined') return 'unknown_tab';
    
    if (!localStorage.getItem('bharat_tab_id')) {
      const tabId = `tab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('bharat_tab_id', tabId);
    }
    return localStorage.getItem('bharat_tab_id');
  }

  // Handle login - check for conflicts and establish session
  login(credentials) {
    try {
      // Check for existing session first
      const existingSession = localStorage.getItem(this.sessionKey);
      if (existingSession) {
        const sessionData = JSON.parse(existingSession);
        if (sessionData.tabId && sessionData.tabId !== this.getTabId()) {
          // Another tab is logged in, warn user
          const shouldContinue = this.askUserForAction(sessionData);
          if (!shouldContinue) {
            throw new Error('Login prevented due to active session in another tab');
          }
          // User chose to override, so clear the old session
          this.forceLogoutOtherTab(sessionData.tabId);
        }
      }

      // Establish new session
      const sessionData = {
        userId: credentials.userId,
        username: credentials.username,
        timestamp: Date.now(),
        tabId: this.getTabId(),
        loginTime: Date.now()
      };

      localStorage.setItem(this.sessionKey, JSON.stringify(sessionData));

      // Broadcast to other tabs that a new session has started
      if (this.broadcastChannel) {
        this.broadcastChannel.postMessage({
          type: 'NEW_SESSION',
          sessionData: sessionData
        });
      }

      return sessionData;
    } catch (error) {
      console.warn('SessionManager login error:', error);
      // Don't throw errors that would block login
      return null;
    }
  }

  // Handle logout
  logout() {
    try {
      const sessionData = JSON.parse(localStorage.getItem(this.sessionKey) || '{}');
      
      localStorage.removeItem(this.sessionKey);
      
      // Broadcast logout to other tabs
      if (this.broadcastChannel) {
        this.broadcastChannel.postMessage({
          type: 'SESSION_LOGOUT',
          tabId: this.getTabId()
        });
      }
      
      // Clear tab ID
      localStorage.removeItem('bharat_tab_id');
    } catch (error) {
      console.warn('SessionManager logout error:', error);
    }
  }

  // Check if current session is still valid
  isSessionValid() {
    try {
      const sessionData = JSON.parse(localStorage.getItem(this.sessionKey) || '{}');
      if (!sessionData.tabId) return false;
      
      // Check if session belongs to this tab
      return sessionData.tabId === this.getTabId();
    } catch (error) {
      console.warn('SessionManager isSessionValid error:', error);
      return false;
    }
  }

  // Force logout of another tab
  forceLogoutOtherTab(otherTabId) {
    if (this.broadcastChannel) {
      this.broadcastChannel.postMessage({
        type: 'FORCE_LOGOUT',
        targetTabId: otherTabId
      });
    }
  }

  // Handle broadcast messages from other tabs
  handleBroadcastMessage(event) {
    try {
      const { type, sessionData, tabId, targetTabId } = event.data;
      
      switch (type) {
        case 'NEW_SESSION':
          if (tabId !== this.getTabId()) {
            // Another tab has logged in, show conflict
            this.showSessionConflictWarning(sessionData);
          }
          break;
          
        case 'SESSION_LOGOUT':
          if (tabId !== this.getTabId()) {
            // Another tab logged out, update UI if needed
            this.handleRemoteLogout(tabId);
          }
          break;
          
        case 'FORCE_LOGOUT':
          if (targetTabId === this.getTabId()) {
            // This tab is being forced to logout
            this.enforceLogout();
          }
          break;
      }
    } catch (error) {
      console.warn('SessionManager handleBroadcastMessage error:', error);
    }
  }

  // Handle storage changes (from other tabs)
  handleStorageChange(event) {
    try {
      if (event.key === this.sessionKey && event.newValue !== event.oldValue) {
        const newSessionData = event.newValue ? JSON.parse(event.newValue) : null;
        const oldSessionData = event.oldValue ? JSON.parse(event.oldValue) : null;
        
        if (newSessionData && oldSessionData && newSessionData.tabId !== oldSessionData.tabId) {
          // Different tab updated the session, check for conflict
          if (newSessionData.tabId !== this.getTabId()) {
            this.showSessionConflictWarning(newSessionData);
          }
        }
      }
    } catch (error) {
      console.warn('SessionManager handleStorageChange error:', error);
    }
  }

  // Show conflict warning to user
  showSessionConflictWarning(sessionData) {
    try {
      const username = sessionData.username || 'another user';
      const message = `Another session is active as ${username}. Do you want to continue with this session?`;
      
      // In a real app, you'd show a modal dialog
      const shouldContinue = window.confirm(message + '\n\nClick OK to take over this session, or Cancel to stay logged out.');
      
      if (shouldContinue) {
        // Take over the session
        this.takeOverSession(sessionData.tabId);
      } else {
        // User chose to keep other session, so logout this tab
        this.enforceLogout();
      }
    } catch (error) {
      console.warn('SessionManager showSessionConflictWarning error:', error);
    }
  }

  // Ask user for action when conflict detected
  askUserForAction(sessionData) {
    try {
      const username = sessionData.username || 'another user';
      const message = `You're already logged in as ${username} in another tab.\n\nChoose an option:`;
      
      // In a real app, you'd show a proper modal with options
      return window.confirm(message + '\n\nOK to continue here (will logout other tab)\nCancel to stay logged out');
    } catch (error) {
      console.warn('SessionManager askUserForAction error:', error);
      return true; // Default to continuing if there's an error
    }
  }

  // Take over the session from another tab
  takeOverSession(otherTabId) {
    try {
      // Update our session data to reflect we're taking over
      const currentSession = JSON.parse(localStorage.getItem(this.sessionKey) || '{}');
      const newSessionData = {
        ...currentSession,
        tabId: this.getTabId(),
        timestamp: Date.now()
      };
      
      localStorage.setItem(this.sessionKey, JSON.stringify(newSessionData));
      
      // Force logout on the other tab
      this.forceLogoutOtherTab(otherTabId);
    } catch (error) {
      console.warn('SessionManager takeOverSession error:', error);
    }
  }

  // Enforce logout on this tab
  enforceLogout() {
    try {
      // Clear session data
      localStorage.removeItem(this.sessionKey);
      localStorage.removeItem('token'); // Also clear auth token
      
      // Show message to user
      alert('You have been logged out because another session became active.');
      
      // Redirect to login
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    } catch (error) {
      console.warn('SessionManager enforceLogout error:', error);
    }
  }

  // Handle remote logout (when another tab logs out)
  handleRemoteLogout(tabId) {
    try {
      // If the logged-out tab was ours, clear our session
      if (tabId === this.getTabId()) {
        localStorage.removeItem(this.sessionKey);
      }
    } catch (error) {
      console.warn('SessionManager handleRemoteLogout error:', error);
    }
  }

  // Get current session data
  getSessionData() {
    try {
      const sessionStr = localStorage.getItem(this.sessionKey);
      return sessionStr ? JSON.parse(sessionStr) : null;
    } catch (error) {
      console.warn('SessionManager getSessionData error:', error);
      return null;
    }
  }
  
  // Check for conflicting sessions (can be called manually when needed)
  checkForConflictingSessions() {
    try {
      const currentSession = localStorage.getItem(this.sessionKey);
      if (currentSession) {
        const sessionData = JSON.parse(currentSession);
        const now = Date.now();
        
        // If session exists and is still valid (within 5 minutes), check if it's from another tab
        if (sessionData.timestamp && (now - sessionData.timestamp) < 5 * 60 * 1000) {
          // Check if this is the same tab or a conflicting one
          if (sessionData.tabId && sessionData.tabId !== this.getTabId()) {
            // Another tab has an active session, show conflict warning
            this.showSessionConflictWarning(sessionData);
          }
        }
      }
    } catch (error) {
      console.warn('SessionManager checkForConflictingSessions error:', error);
    }
  }
}

// Export singleton instance
export const sessionManager = new SessionManager();
export default SessionManager;