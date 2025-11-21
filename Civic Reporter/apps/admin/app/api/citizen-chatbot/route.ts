import { NextRequest, NextResponse } from 'next/server';
import { TranslationService } from '../../utils/translation';

// Citizen-focused AI responses
async function getCitizenAIResponse(message: string, language: string, conversationHistory: any[]) {
  const context = `
You are a helpful AI assistant for citizens using the Civic Reporter portal in Jharkhand, India.
Your role is to help citizens navigate the portal and submit civic issue reports.

Key areas you help with:
- How to submit reports about civic issues
- Tracking report status
- Understanding the portal features
- Explaining the civic reporting process
- Helping with account management
- Providing guidance in regional languages

Be friendly, helpful, and provide step-by-step guidance. Respond in the user's preferred language when possible.
`;

  const lowerMessage = message.toLowerCase();
  
  // Report submission help
  if (lowerMessage.includes('report') || lowerMessage.includes('submit') || lowerMessage.includes('issue') || lowerMessage.includes('problem')) {
    return {
      response: TranslationService.translate('report_submission', language),
      language: language
    };
  }
  
  // Status tracking help
  if (lowerMessage.includes('status') || lowerMessage.includes('track') || lowerMessage.includes('progress') || lowerMessage.includes('update')) {
    return {
      response: TranslationService.translate('track_status', language),
      language: language
    };
  }
  
  // Portal navigation help
  if (lowerMessage.includes('navigate') || lowerMessage.includes('help') || lowerMessage.includes('guide') || lowerMessage.includes('how to')) {
    return {
      response: `Here's how to navigate the Civic Reporter portal:

**For Citizens:**
• 📝 **Submit Report**: Report civic issues in your area
• 📊 **My Reports**: Track all your submitted reports  
• 📍 **Location Services**: Pin exact location of issues
• 👤 **Profile**: Manage your account settings

**Report Categories:**
• 🗑️ Sanitation & Waste Management
• 💧 Water Supply Issues
• ⚡ Electricity Problems
• 🛣️ Road & Infrastructure
• 🚦 Traffic & Safety

**Report Status Meanings:**
• 🟡 Submitted: Your report is received
• 🔵 Acknowledged: Department has seen your report
• 🟠 In Progress: Work is being done
• 🟢 Resolved: Issue has been fixed

Need help with any specific feature?`,
      language: language
    };
  }
  
  // Account help
  if (lowerMessage.includes('account') || lowerMessage.includes('login') || lowerMessage.includes('password') || lowerMessage.includes('signup')) {
    return {
      response: `For account management:

**Creating Account:**
1. Click "Sign Up" on the login page
2. Enter your email and create a password
3. Provide your name and contact details
4. Verify your email address

**Logging In:**
1. Enter your email and password
2. Click "Login" button
3. Access your dashboard

**Forgot Password:**
1. Click "Forgot Password" on login page
2. Enter your email address
3. Check email for reset link
4. Create new password

**Account Settings:**
• Update personal information
• Change password
• Manage notification preferences
• View account activity

Need help with any specific account issue?`,
      language: language
    };
  }

  // Default helpful response
  return {
    response: TranslationService.translate('welcome', language),
    language: language
  };
}

export async function POST(request: NextRequest) {
  try {
    const { message, language, conversationHistory } = await request.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const aiResponse = await getCitizenAIResponse(message, language || 'en', conversationHistory || []);

    return NextResponse.json(aiResponse);
  } catch (error) {
    console.error('Citizen chatbot API error:', error);
    return NextResponse.json(
      { error: 'Failed to process message' },
      { status: 500 }
    );
  }
}

