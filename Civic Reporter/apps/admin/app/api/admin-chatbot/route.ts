import { NextRequest, NextResponse } from 'next/server';

// Admin-focused AI responses for data management
async function getAdminAIResponse(message: string, language: string, conversationHistory: any[]) {
  const context = `
You are an AI assistant for administrators managing the Civic Reporter portal in Jharkhand, India.
Your role is to help admins with data management, system administration, and portal oversight.

Key areas you help with:
- Managing citizen reports and assignments
- Department management and staff oversight
- User account management
- Analytics and reporting
- System configuration
- Data export and backup
- Performance monitoring
- Troubleshooting issues

Be professional, detailed, and provide actionable guidance for admin tasks.
`;

  const lowerMessage = message.toLowerCase();
  
  // Report management
  if (lowerMessage.includes('report') && (lowerMessage.includes('manage') || lowerMessage.includes('assign') || lowerMessage.includes('status'))) {
    return {
      response: `**Report Management Guide:**

**Viewing Reports:**
• Go to Admin Dashboard → Reports
• Filter by status, department, date range
• Search by citizen name or report ID
• Export reports to Excel/CSV

**Assigning Reports:**
1. Select a report from the list
2. Click "Assign to Department"
3. Choose appropriate department
4. Set priority level (1-5)
5. Add assignment notes
6. Notify department staff

**Status Management:**
• Submitted → Acknowledged → In Progress → Resolved
• Add status update notes
• Upload progress photos
• Set estimated completion date

**Bulk Operations:**
• Select multiple reports
• Bulk assign to departments
• Bulk status updates
• Export selected reports

Need help with specific report management tasks?`,
      language: language
    };
  }
  
  // Department management
  if (lowerMessage.includes('department') || lowerMessage.includes('staff') || lowerMessage.includes('team')) {
    return {
      response: `**Department Management:**

**Managing Departments:**
• Create new departments
• Edit department details
• Assign department categories
• Set department priorities

**Staff Management:**
• Add department staff members
• Assign roles and permissions
• Monitor staff performance
• Send notifications to staff

**Department Analytics:**
• Reports assigned per department
• Average resolution time
• Staff workload distribution
• Performance metrics

**Department Categories:**
• Sanitation & Waste Management
• Water Supply & Treatment
• Electricity & Power
• Roads & Infrastructure
• Traffic & Safety
• Public Health
• Education
• Housing

Need help with specific department management tasks?`,
      language: language
    };
  }
  
  // User management
  if (lowerMessage.includes('user') || lowerMessage.includes('citizen') || lowerMessage.includes('account')) {
    return {
      response: `**User Management:**

**Citizen Accounts:**
• View all registered citizens
• Search by name, email, location
• Manage account status (active/suspended)
• Reset passwords
• Export user data

**Account Actions:**
• Suspend problematic accounts
• Reactivate suspended accounts
• Merge duplicate accounts
• Delete inactive accounts
• Send bulk notifications

**User Analytics:**
• Registration trends
• Most active users
• Geographic distribution
• Report submission patterns

**Data Privacy:**
• GDPR compliance tools
• Data export for users
• Account deletion requests
• Privacy settings management

Need help with specific user management tasks?`,
      language: language
    };
  }
  
  // Analytics and reporting
  if (lowerMessage.includes('analytics') || lowerMessage.includes('report') || lowerMessage.includes('data') || lowerMessage.includes('statistics')) {
    return {
      response: `**Analytics & Reporting:**

**Dashboard Metrics:**
• Total reports submitted
• Reports by status
• Department performance
• Resolution time trends
• Citizen satisfaction scores

**Custom Reports:**
• Generate custom date ranges
• Filter by department/category
• Export to Excel/PDF
• Schedule automated reports
• Create data visualizations

**Key Performance Indicators:**
• Average resolution time
• Department efficiency
• Citizen engagement rates
• System uptime
• Response time metrics

**Data Export Options:**
• CSV export for analysis
• PDF reports for stakeholders
• Real-time data feeds
• API access for integrations

Need help with specific analytics tasks?`,
      language: language
    };
  }
  
  // System administration
  if (lowerMessage.includes('system') || lowerMessage.includes('config') || lowerMessage.includes('settings') || lowerMessage.includes('admin')) {
    return {
      response: `**System Administration:**

**Portal Configuration:**
• General settings
• Email notifications
• SMS integration
• File upload limits
• Security settings

**Database Management:**
• Backup schedules
• Data cleanup tasks
• Performance optimization
• Index management
• Query optimization

**Security & Access:**
• Admin user management
• Role-based permissions
• Audit logs
• Security monitoring
• Backup verification

**System Monitoring:**
• Server performance
• Database health
• Error tracking
• Uptime monitoring
• Resource usage

Need help with specific system administration tasks?`,
      language: language
    };
  }

  // Default admin response
  return {
    response: `Welcome to Admin Assistant! I can help you with:

**Core Admin Tasks:**
• 📊 Report Management & Assignment
• 🏛️ Department & Staff Management  
• 👥 User Account Management
• 📈 Analytics & Reporting
• ⚙️ System Configuration
• 🔒 Security & Access Control

**Quick Actions:**
• View pending reports
• Assign reports to departments
• Monitor system performance
• Generate analytics reports
• Manage user accounts

What specific admin task would you like help with?`,
    language: language
  };
}

export async function POST(request: NextRequest) {
  try {
    const { message, language, conversationHistory } = await request.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const aiResponse = await getAdminAIResponse(message, language || 'en', conversationHistory || []);

    return NextResponse.json(aiResponse);
  } catch (error) {
    console.error('Admin chatbot API error:', error);
    return NextResponse.json(
      { error: 'Failed to process message' },
      { status: 500 }
    );
  }
}

