const OpenAI = require('openai');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

class AIService {
  constructor() {
    // Initialize OpenAI client if API key is available
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
      });
    }

    // Initialize Gemini client if API key is available
    if (process.env.GEMINI_API_KEY) {
      this.gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }

    // Default AI settings
    this.aiSettings = {
      adminIntent: process.env.AI_ADMIN_INTENT || "Provide insightful analytics and recommendations for platform administrators based on user activity, sales, and content performance.",
      userIntent: process.env.AI_USER_INTENT || "Assist users with platform navigation, content discovery, and problem-solving in a friendly and helpful manner.",
      temperature: parseFloat(process.env.AI_TEMPERATURE) || 0.7,
      maxTokens: parseInt(process.env.AI_MAX_TOKENS) || 500
    };
  }

  /**
   * Generate admin dashboard insights using AI
   */
  async generateAdminInsights(platformData) {
    if (!this.openai && !this.gemini) {
      // Fallback to basic logic if no AI providers are available
      return this.generateBasicAdminInsights(platformData);
    }

    const prompt = `
      You are an intelligent admin dashboard assistant for Bharat, an Indian marketplace platform.
      Analyze the following platform data and provide actionable insights:
      
      Platform Data:
      - Total Users: ${platformData.totalUsers}
      - New Users (24h): ${platformData.newUsers24h}
      - Total Orders: ${platformData.totalOrders}
      - Pending Orders: ${platformData.pendingOrders}
      - Total Revenue: ₹${platformData.totalRevenue}
      - Revenue (24h): ₹${platformData.revenue24h}
      - Pending Payouts: ${platformData.pendingPayouts}
      - New Content: ${platformData.newContent}
      - User Engagement: ${platformData.engagementScore}%
      
      Based on this data, provide:
      1. A personalized greeting for the admin
      2. 3-5 key insights about platform performance
      3. Urgent actions that require attention
      4. Recommendations for improvement
      
      Format the response as a JSON object with the following structure:
      {
        "greeting": "Personalized greeting",
        "summary": [
          {
            "type": "urgent|warning|info|success",
            "message": "Actionable insight",
            "action": "Call to action text",
            "link": "Relative path to relevant page",
            "icon": "Icon name"
          }
        ]
      }
      
      ${this.aiSettings.adminIntent}
    `;

    try {
      if (this.openai) {
        const completion = await this.openai.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: prompt }],
          temperature: this.aiSettings.temperature,
          max_tokens: this.aiSettings.maxTokens
        });

        const response = completion.choices[0]?.message?.content;
        return this.parseAIResponse(response);
      } else if (this.gemini) {
        const model = this.gemini.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent(prompt);
        const response = await result.response.text();
        return this.parseAIResponse(response);
      }
    } catch (error) {
      console.error('AI Service Error:', error);
      // Fallback to basic logic
      return this.generateBasicAdminInsights(platformData);
    }
  }

  /**
   * Generate user-facing AI responses
   */
  async generateUserResponse(userData, query) {
    if (!this.openai && !this.gemini) {
      return "I'm currently unable to process your request. Please try again later.";
    }

    const prompt = `
      You are a helpful assistant for Bharat users. The user has asked: "${query}"
      
      User Context:
      - Name: ${userData.name}
      - Role: ${userData.role}
      - Join Date: ${userData.joinDate}
      - Last Activity: ${userData.lastActivity}
      
      Provide a helpful, friendly response that addresses their query.
      Keep the response concise but informative.
      Use a warm, respectful tone appropriate for Indian users.
      
      ${this.aiSettings.userIntent}
    `;

    try {
      if (this.openai) {
        const completion = await this.openai.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: prompt }],
          temperature: this.aiSettings.temperature,
          max_tokens: this.aiSettings.maxTokens
        });

        return completion.choices[0]?.message?.content || "I'm sorry, I couldn't process your request.";
      } else if (this.gemini) {
        const model = this.gemini.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent(prompt);
        return await result.response.text();
      }
    } catch (error) {
      console.error('User AI Response Error:', error);
      return "I'm currently experiencing some difficulties. Please try again later.";
    }
  }

  /**
   * Generate automated notifications based on platform events
   */
  async generateAutomatedNotification(eventData) {
    if (!this.openai && !this.gemini) {
      return null;
    }

    const prompt = `
      Generate an appropriate notification message for the following platform event:
      
      Event: ${eventData.eventType}
      Details: ${JSON.stringify(eventData.details)}
      Recipient: ${eventData.recipientType} (admin/user/vendor/instructor)
      
      Create a concise, actionable notification that includes:
      1. A clear subject/title
      2. A brief description
      3. Recommended action if applicable
      4. Priority level (low/medium/high/critical)
      
      Format as JSON:
      {
        "subject": "Notification subject",
        "message": "Detailed message",
        "action": "Recommended action",
        "actionLink": "Link for action",
        "priority": "low|medium|high|critical"
      }
    `;

    try {
      if (this.openai) {
        const completion = await this.openai.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: prompt }],
          temperature: this.aiSettings.temperature,
          max_tokens: 200
        });

        const response = completion.choices[0]?.message?.content;
        return this.parseAIResponse(response);
      } else if (this.gemini) {
        const model = this.gemini.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent(prompt);
        const response = await result.response.text();
        return this.parseAIResponse(response);
      }
    } catch (error) {
      console.error('Notification Generation Error:', error);
      return null;
    }
  }

  /**
   * Parse AI response and ensure it matches expected format
   */
  parseAIResponse(response) {
    try {
      // Clean up the response to extract JSON if wrapped in markdown
      let cleanedResponse = response.trim();
      if (cleanedResponse.startsWith('```json')) {
        cleanedResponse = cleanedResponse.substring(7);
      }
      if (cleanedResponse.endsWith('```')) {
        cleanedResponse = cleanedResponse.substring(0, cleanedResponse.length - 3);
      }

      return JSON.parse(cleanedResponse);
    } catch (error) {
      console.error('Error parsing AI response:', error);
      // Return a safe fallback
      return {
        greeting: "Welcome back!",
        summary: [{
          type: 'info',
          message: 'AI is currently processing platform data...',
          action: 'Refresh',
          link: '#',
          icon: 'FiRefreshCw'
        }]
      };
    }
  }

  /**
   * Generate basic admin insights as fallback
   */
  generateBasicAdminInsights(platformData) {
    const items = [];

    if (platformData.pendingOrders > 0) {
      items.push({
        type: 'urgent',
        message: `${platformData.pendingOrders} new orders require processing.`,
        action: 'Manage Orders',
        link: '/admin/ecommerce/orders',
        icon: 'FiShoppingBag'
      });
    }

    if (platformData.pendingPayouts > 0) {
      items.push({
        type: 'warning',
        message: `${platformData.pendingPayouts} payout requests are pending approval.`,
        action: 'View Payouts',
        link: '/admin/ecommerce/payouts',
        icon: 'FiDollarSign'
      });
    }

    if (platformData.newUsers24h > 0) {
      items.push({
        type: 'success',
        message: `${platformData.newUsers24h} new users joined in the last 24 hours!`,
        action: 'View Users',
        link: '/admin/users/all-users',
        icon: 'FiUsers'
      });
    }

    if (items.length === 0) {
      items.push({
        type: 'success',
        message: "All systems operational. No urgent actions required.",
        action: 'View Analytics',
        link: '#analytics-section',
        icon: 'FiActivity'
      });
    }

    return {
      greeting: "Welcome back, Admin",
      summary: items
    };
  }

  /**
   * Update AI settings
   */
  updateSettings(newSettings) {
    this.aiSettings = { ...this.aiSettings, ...newSettings };
  }
}

module.exports = new AIService();