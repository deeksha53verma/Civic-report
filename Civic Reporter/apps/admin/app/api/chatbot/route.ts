import { NextRequest, NextResponse } from 'next/server';

// Mock AI response function - replace with actual AI service
async function getAIResponse(message: string, language: string, conversationHistory: any[]) {
  // This is a mock implementation. Replace with actual AI service like OpenAI, Anthropic, etc.
  
  const context = `
You are an AI assistant for the Civic Reporter portal, a platform for citizens to report civic issues in Jharkhand, India. 
You help users navigate the portal, understand how to submit reports, and answer questions about civic services.

Key features of the portal:
- Citizens can submit reports about civic issues (sanitation, water, electricity, roads, etc.)
- Reports are assigned to relevant departments
- Citizens can track report status (Submitted, Acknowledged, In Progress, Resolved)
- Admin dashboard for managing reports and departments
- Department staff can update report status and add notes

Common questions you should be able to answer:
- How to submit a report
- How to track report status
- What types of issues can be reported
- How the assignment process works
- How to update report information
- Department responsibilities

Be helpful, friendly, and provide specific guidance. Support for Jharkhand regional languages:
- Ho (हो)
- Mundari (मुंडारी)
- Santali (संथाली)
- Kurukh (कुड़ुख)
- Kharia (खड़िया)
- Korwa (कोरवा)
- Panchpargania (पंचपरगनिया)
- Sadri (सादरी)
- Surjapuri (सुरजापुरी)
- Odia (ଓଡ଼ିଆ)
- Urdu (اردو)
- Punjabi (ਪੰਜਾਬੀ)
- Nepali (नेपाली)
- Assamese (অসমীয়া)
- Maithili (मैथिली)
- Magahi (मगही)
- Bhojpuri (भोजपुरी)

If asked in a regional language, respond in that language when possible.
`;

  // Multilingual responses for Jharkhand regional languages
  const getMultilingualResponse = (key: string, lang: string) => {
    const responses: { [key: string]: { [lang: string]: string } } = {
      report_submission: {
        en: `To submit a report on the Civic Reporter portal:

1. **Login** to your account (or create one if you don't have it)
2. **Click "Submit Report"** on the dashboard
3. **Fill out the form** with:
   - Issue title and description
   - Category (Sanitation, Water, Electricity, Roads, etc.)
   - Location details
   - Upload photos if available
4. **Submit** the report

Your report will be assigned to the relevant department and you'll receive updates on its status.

Need help with any specific step?`,
        hi: `सिविक रिपोर्टर पोर्टल पर रिपोर्ट जमा करने के लिए:

1. **लॉगिन** करें अपने खाते में (या नया खाता बनाएं)
2. **"रिपोर्ट जमा करें"** पर क्लिक करें
3. **फॉर्म भरें** इनके साथ:
   - समस्या का शीर्षक और विवरण
   - श्रेणी (सफाई, पानी, बिजली, सड़कें, आदि)
   - स्थान का विवरण
   - फोटो अपलोड करें यदि उपलब्ध हो
4. **रिपोर्ट जमा करें**

आपकी रिपोर्ट संबंधित विभाग को सौंपी जाएगी और आपको इसकी स्थिति के अपडेट मिलेंगे।

किसी विशिष्ट चरण में सहायता चाहिए?`,
        ho: `Civic Reporter portal re report submit karte:

1. **Login** karo apne account me (ya naya account banao)
2. **"Submit Report"** pe click karo
3. **Form bharo** inke saath:
   - Issue ka title aur description
   - Category (Sanitation, Water, Electricity, Roads, etc.)
   - Location details
   - Photos upload karo agar available ho
4. **Report submit** karo

Aapka report relevant department ko assign ho jayega aur aapko status updates milenge.

Kisi specific step me help chahiye?`,
        sa: `Civic Reporter portal re report submit karte:

1. **Login** karo apne account me (ya naya account banao)
2. **"Submit Report"** pe click karo
3. **Form bharo** inke saath:
   - Issue ka title aur description
   - Category (Sanitation, Water, Electricity, Roads, etc.)
   - Location details
   - Photos upload karo agar available ho
4. **Report submit** karo

Aapka report relevant department ko assign ho jayega aur aapko status updates milenge.

Kisi specific step me help chahiye?`,
        or: `Civic Reporter portal re report submit kariba pain:

1. **Login** karantu tuma account re (nahele naba account banantu)
2. **"Submit Report"** upare click karantu
3. **Form bharantu** eimane saha:
   - Issue ra title au description
   - Category (Sanitation, Water, Electricity, Roads, etc.)
   - Location details
   - Photos upload karantu jadi available heba
4. **Report submit** karantu

Tuma report relevant department ku assign heijiba au tumaku status updates miliba.

Kana specific step re help lagiba?`,
        ur: `Civic Reporter portal پر رپورٹ جمع کرنے کے لیے:

1. **لاگ ان** کریں اپنے اکاؤنٹ میں (یا نیا اکاؤنٹ بنائیں)
2. **"Submit Report"** پر کلک کریں
3. **فارم بھریں** ان کے ساتھ:
   - مسئلے کا عنوان اور تفصیل
   - قسم (صفائی، پانی، بجلی، سڑکیں، وغیرہ)
   - مقام کی تفصیلات
   - تصاویر اپ لوڈ کریں اگر دستیاب ہوں
4. **رپورٹ جمع** کریں

آپ کی رپورٹ متعلقہ محکمے کو تفویض ہو جائے گی اور آپ کو اس کی حالت کے اپڈیٹس ملیں گے۔

کسی خاص قدم میں مدد چاہیے؟`
      }
    };
    
    return responses[key]?.[lang] || responses[key]?.['en'] || 'Response not available';
  };

  // Simple keyword-based responses for demo (replace with actual AI)
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('report') || lowerMessage.includes('submit') || lowerMessage.includes('issue')) {
    return {
      response: getMultilingualResponse('report_submission', language),
      language: language
    };
  }
  
  if (lowerMessage.includes('status') || lowerMessage.includes('track') || lowerMessage.includes('progress')) {
    return {
      response: `To track your report status:

1. **Login** to your account
2. **Go to "My Reports"** section
3. **View all your submitted reports** with current status:
   - 🟡 **Submitted**: Report received, awaiting review
   - 🔵 **Acknowledged**: Department has acknowledged your report
   - 🟠 **In Progress**: Work is being done on your issue
   - 🟢 **Resolved**: Issue has been fixed

You can also click on any report to see detailed updates and notes from the department staff.

Need help finding a specific report?`,
      language: language
    };
  }
  
  if (lowerMessage.includes('department') || lowerMessage.includes('assign')) {
    return {
      response: `Reports are automatically assigned to relevant departments based on the issue category:

🏛️ **Department Assignments:**
- **Sanitation**: Waste management, cleaning, garbage collection
- **Public Works**: Roads, bridges, infrastructure
- **Water Supply**: Water issues, pipelines, supply problems
- **Electricity**: Power outages, electrical maintenance
- **Traffic**: Traffic signals, road safety, parking

Each department has staff members who review and work on assigned reports. They can update the status and add notes about the progress.

Need to know which department handles a specific issue?`,
      language: language
    };
  }
  
  if (lowerMessage.includes('help') || lowerMessage.includes('guide') || lowerMessage.includes('navigate')) {
    return {
      response: `Welcome to the Civic Reporter portal! Here's how to navigate:

**For Citizens:**
- 📝 **Submit Report**: Report civic issues in your area
- 📊 **My Reports**: Track all your submitted reports
- 📍 **Location Services**: Pin exact location of issues

**For Admin:**
- 🏛️ **Admin Dashboard**: Overview of all reports and departments
- 👥 **User Management**: Manage citizen accounts
- 📈 **Analytics**: Reports statistics and trends

**For Department Staff:**
- 📋 **Assigned Reports**: View reports assigned to your department
- ✏️ **Update Status**: Change report status and add notes
- 📊 **Department Analytics**: Track your department's performance

What specific area would you like help with?`,
      language: language
    };
  }

  // Default response
  return {
    response: `I'm here to help you with the Civic Reporter portal! 

You can ask me about:
- How to submit a report
- Tracking report status
- Understanding the portal features
- Department assignments
- Navigation help

What would you like to know?`,
    language: language
  };
}

export async function POST(request: NextRequest) {
  try {
    const { message, language, conversationHistory } = await request.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // Get AI response
    const aiResponse = await getAIResponse(message, language || 'en', conversationHistory || []);

    return NextResponse.json(aiResponse);
  } catch (error) {
    console.error('Chatbot API error:', error);
    return NextResponse.json(
      { error: 'Failed to process message' },
      { status: 500 }
    );
  }
}
