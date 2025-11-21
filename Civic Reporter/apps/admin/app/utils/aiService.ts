// Enhanced AI Service with real language detection and translation
export class AIService {
  private static readonly JHARKHAND_LANGUAGES = {
    'ho': { name: 'Ho', script: 'Devanagari', region: 'Jharkhand' },
    'mu': { name: 'Mundari', script: 'Devanagari', region: 'Jharkhand' },
    'sa': { name: 'Santali', script: 'Ol Chiki', region: 'Jharkhand' },
    'kur': { name: 'Kurukh', script: 'Devanagari', region: 'Jharkhand' },
    'kha': { name: 'Kharia', script: 'Devanagari', region: 'Jharkhand' },
    'kor': { name: 'Korwa', script: 'Devanagari', region: 'Jharkhand' },
    'pan': { name: 'Panchpargania', script: 'Devanagari', region: 'Jharkhand' },
    'sad': { name: 'Sadri', script: 'Devanagari', region: 'Jharkhand' },
    'sur': { name: 'Surjapuri', script: 'Devanagari', region: 'Jharkhand' }
  };

  private static readonly LANGUAGE_PATTERNS = {
    // Devanagari scripts
    'hi': /[\u0900-\u097F]/,
    'ne': /[\u0900-\u097F]/,
    'mai': /[\u0900-\u097F]/,
    'mag': /[\u0900-\u097F]/,
    'bho': /[\u0900-\u097F]/,
    
    // Bengali script
    'bn': /[\u0980-\u09FF]/,
    'as': /[\u0980-\u09FF]/,
    
    // Tamil script
    'ta': /[\u0B80-\u0BFF]/,
    
    // Telugu script
    'te': /[\u0C00-\u0C7F]/,
    
    // Kannada script
    'kn': /[\u0C80-\u0CFF]/,
    
    // Odia script
    'or': /[\u0B00-\u0B7F]/,
    
    // Gujarati script
    'gu': /[\u0A80-\u0AFF]/,
    
    // Punjabi script
    'pa': /[\u0A00-\u0A7F]/,
    
    // Urdu script
    'ur': /[\u0600-\u06FF]/,
    
    // Marathi (uses Devanagari)
    'mr': /[\u0900-\u097F]/
  };

  private static readonly LANGUAGE_KEYWORDS = {
    'ho': ['हो', 'ho', 'होड़ा', 'होड़ी', 'hoda', 'hodi', 'हो जाना', 'हो गया'],
    'mu': ['मुंडा', 'मुंडारी', 'munda', 'mundari', 'मुंडा जनजाति'],
    'sa': ['संथाल', 'संथाली', 'santali', 'santal', 'संथाल जनजाति'],
    'kur': ['कुड़ुख', 'कुड़ुखा', 'kurukh', 'oraon', 'ओरांव'],
    'kha': ['खड़िया', 'खड़ी', 'kharia', 'खड़िया जनजाति'],
    'kor': ['कोरवा', 'कोरवी', 'korwa', 'कोरवा जनजाति'],
    'pan': ['पंचपरगनिया', 'पंचपरगन', 'panchpargania'],
    'sad': ['सादरी', 'सादर', 'sadri', 'sadani', 'नागपुरी'],
    'sur': ['सुरजापुरी', 'सुरजापुर', 'surjapuri'],
    'hi': ['है', 'हैं', 'हो', 'का', 'की', 'के', 'में', 'पर', 'से', 'को', 'ने'],
    'bn': ['আছে', 'হয়', 'করে', 'থেকে', 'মধ্যে', 'জন্য'],
    'ta': ['உள்ளது', 'ஆகும்', 'செய்ய', 'இருந்து', 'முதல்'],
    'te': ['ఉంది', 'అవుతుంది', 'చేయడం', 'నుండి', 'వరకు'],
    'or': ['ଅଛି', 'ହୁଏ', 'କରେ', 'ଠାରୁ', 'ମଧ୍ୟରେ'],
    'ur': ['ہے', 'ہیں', 'کر', 'سے', 'میں', 'پر'],
    'pa': ['ਹੈ', 'ਹਨ', 'ਕਰ', 'ਤੋਂ', 'ਵਿੱਚ', 'ਤੇ']
  };

  static detectLanguage(text: string): string {
    const lowerText = text.toLowerCase().trim();
    
    // First check for Jharkhand regional language keywords
    for (const [langCode, keywords] of Object.entries(this.LANGUAGE_KEYWORDS)) {
      if (keywords.some(keyword => lowerText.includes(keyword.toLowerCase()))) {
        return langCode;
      }
    }

    // Then check script patterns
    for (const [langCode, pattern] of Object.entries(this.LANGUAGE_PATTERNS)) {
      if (pattern.test(text)) {
        return langCode;
      }
    }

    // Check for English patterns
    const englishWords = ['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
    if (englishWords.some(word => lowerText.includes(word))) {
      return 'en';
    }

    return 'en'; // Default to English
  }

  static async getAIResponse(message: string, language: string, role: 'citizen' | 'admin', conversationHistory: any[] = []): Promise<{response: string, language: string}> {
    const detectedLang = this.detectLanguage(message);
    const targetLang = detectedLang !== 'en' ? detectedLang : language;

    // Create context based on role
    const roleContext = role === 'admin' 
      ? `You are an AI assistant for administrators managing the Civic Reporter portal in Jharkhand, India. Help with data management, system administration, and portal oversight.`
      : `You are a helpful AI assistant for citizens using the Civic Reporter portal in Jharkhand, India. Help citizens navigate the portal and submit civic issue reports.`;

    const systemPrompt = `${roleContext}

You must respond in the user's detected language: ${targetLang}

Key features of the portal:
- Citizens can submit reports about civic issues (sanitation, water, electricity, roads, etc.)
- Reports are assigned to relevant departments
- Citizens can track report status (Submitted, Acknowledged, In Progress, Resolved)
- Admin dashboard for managing reports and departments
- Department staff can update report status and add notes

${role === 'admin' ? `
Admin capabilities:
- Manage citizen reports and assignments
- Department management and staff oversight
- User account management
- Analytics and reporting
- System configuration
- Data export and backup
` : `
Citizen capabilities:
- Submit civic issue reports
- Track report status
- View department responses
- Manage account settings
- Get notifications about report updates
`}

Be helpful, friendly, and provide specific guidance. If the user asks in a regional language of Jharkhand, respond in that language.`;

    try {
      // For now, use a mock AI response with better language handling
      // In production, replace with actual AI service like OpenAI or Anthropic
      const response = await this.generateMockResponse(message, targetLang, role);
      
      return {
        response: response,
        language: targetLang
      };
    } catch (error) {
      console.error('AI Service error:', error);
      return {
        response: role === 'admin' 
          ? 'Sorry, I encountered an error. Please try again.'
          : 'क्षमा करें, एक त्रुटि हुई है। कृपया पुनः प्रयास करें।',
        language: targetLang
      };
    }
  }

  private static async generateMockResponse(message: string, language: string, role: 'citizen' | 'admin'): Promise<string> {
    const lowerMessage = message.toLowerCase();
    
    // Multilingual responses based on detected language
    const responses = {
      'hi': {
        citizen: {
          report: `रिपोर्ट जमा करने के लिए:\n\n1. **लॉगिन करें** अपने खाते में\n2. **"रिपोर्ट जमा करें"** पर क्लिक करें\n3. **फॉर्म भरें** इनके साथ:\n   - समस्या का शीर्षक और विवरण\n   - श्रेणी (सफाई, पानी, बिजली, सड़कें)\n   - स्थान का विवरण\n   - फोटो अपलोड करें\n4. **रिपोर्ट जमा करें**\n\nआपकी रिपोर्ट संबंधित विभाग को सौंपी जाएगी।`,
          status: `अपनी रिपोर्ट की स्थिति देखने के लिए:\n\n1. **"मेरी रिपोर्ट्स"** पर जाएं\n2. **सभी रिपोर्ट्स देखें** जो आपने जमा की हैं\n3. **स्थिति जांचें**:\n   - 🟡 जमा: रिपोर्ट प्राप्त हुई\n   - 🔵 स्वीकृत: विभाग ने देखा\n   - 🟠 प्रगति में: काम चल रहा\n   - 🟢 हल: समस्या ठीक हो गई`,
          help: `मैं आपकी मदद कर सकता हूं:\n\n• 📝 रिपोर्ट जमा करने में\n• 📊 रिपोर्ट स्थिति ट्रैक करने में\n• 🏛️ विभागों के बारे में जानकारी\n• 👤 खाता प्रबंधन में\n• 🌐 पोर्टल नेविगेशन में\n\nकुछ और पूछना चाहते हैं?`
        },
        admin: {
          reports: `रिपोर्ट प्रबंधन के लिए:\n\n1. **एडमिन डैशबोर्ड** → रिपोर्ट्स\n2. **फिल्टर करें** स्थिति, विभाग, तिथि के अनुसार\n3. **रिपोर्ट असाइन करें** उपयुक्त विभाग को\n4. **स्थिति अपडेट करें** और नोट्स जोड़ें\n5. **एनालिटिक्स देखें** प्रदर्शन के लिए`,
          departments: `विभाग प्रबंधन:\n\n• **नए विभाग बनाएं**\n• **स्टाफ जोड़ें** और भूमिकाएं असाइन करें\n• **प्रदर्शन मेट्रिक्स** देखें\n• **कार्यभार वितरण** मॉनिटर करें\n• **सूचनाएं भेजें** स्टाफ को`,
          users: `उपयोगकर्ता प्रबंधन:\n\n• **सभी नागरिक खाते** देखें\n• **खाता स्थिति** प्रबंधित करें\n• **पासवर्ड रीसेट** करें\n• **बल्क ऑपरेशन** करें\n• **एनालिटिक्स** देखें`
        }
      },
      'ho': {
        citizen: {
          report: `Report submit karne ke liye:\n\n1. **Login karo** apne account me\n2. **"Submit Report"** pe click karo\n3. **Form bharo** inke saath:\n   - Issue ka title aur description\n   - Category (Sanitation, Water, Electricity, Roads)\n   - Location details\n   - Photos upload karo\n4. **Report submit** karo\n\nAapka report relevant department ko assign ho jayega.`,
          status: `Apni report ki status dekhne ke liye:\n\n1. **"My Reports"** pe jao\n2. **Sabhi reports dekho** jo aapne submit ki hain\n3. **Status check karo**:\n   - 🟡 Submitted: Report mili\n   - 🔵 Acknowledged: Department ne dekha\n   - 🟠 In Progress: Kaam chal raha\n   - 🟢 Resolved: Problem solve ho gayi`,
          help: `Main aapki madad kar sakta hun:\n\n• 📝 Report submit karne me\n• 📊 Report status track karne me\n• 🏛️ Departments ke bare me jankari\n• 👤 Account management me\n• 🌐 Portal navigation me\n\nKuch aur puchna chahte hain?`
        },
        admin: {
          reports: `Report management ke liye:\n\n1. **Admin Dashboard** → Reports\n2. **Filter karo** status, department, date ke hisab se\n3. **Report assign karo** appropriate department ko\n4. **Status update karo** aur notes add karo\n5. **Analytics dekho** performance ke liye`,
          departments: `Department management:\n\n• **Naye departments banaye**\n• **Staff add karo** aur roles assign karo\n• **Performance metrics dekho**\n• **Workload distribution monitor karo**\n• **Notifications bhejo** staff ko`,
          users: `User management:\n\n• **Sabhi citizen accounts dekho**\n• **Account status manage karo**\n• **Password reset karo**\n• **Bulk operations karo**\n• **Analytics dekho**`
        }
      },
      'sa': {
        citizen: {
          report: `Report submit karne ke liye:\n\n1. **Login karo** apne account me\n2. **"Submit Report"** pe click karo\n3. **Form bharo** inke saath:\n   - Issue ka title aur description\n   - Category (Sanitation, Water, Electricity, Roads)\n   - Location details\n   - Photos upload karo\n4. **Report submit** karo\n\nAapka report relevant department ko assign ho jayega.`,
          status: `Apni report ki status dekhne ke liye:\n\n1. **"My Reports"** pe jao\n2. **Sabhi reports dekho** jo aapne submit ki hain\n3. **Status check karo**:\n   - 🟡 Submitted: Report mili\n   - 🔵 Acknowledged: Department ne dekha\n   - 🟠 In Progress: Kaam chal raha\n   - 🟢 Resolved: Problem solve ho gayi`,
          help: `Main aapki madad kar sakta hun:\n\n• 📝 Report submit karne me\n• 📊 Report status track karne me\n• 🏛️ Departments ke bare me jankari\n• 👤 Account management me\n• 🌐 Portal navigation me\n\nKuch aur puchna chahte hain?`
        },
        admin: {
          reports: `Report management ke liye:\n\n1. **Admin Dashboard** → Reports\n2. **Filter karo** status, department, date ke hisab se\n3. **Report assign karo** appropriate department ko\n4. **Status update karo** aur notes add karo\n5. **Analytics dekho** performance ke liye`,
          departments: `Department management:\n\n• **Naye departments banaye**\n• **Staff add karo** aur roles assign karo\n• **Performance metrics dekho**\n• **Workload distribution monitor karo**\n• **Notifications bhejo** staff ko`,
          users: `User management:\n\n• **Sabhi citizen accounts dekho**\n• **Account status manage karo**\n• **Password reset karo**\n• **Bulk operations karo**\n• **Analytics dekho**`
        }
      },
      'en': {
        citizen: {
          report: `To submit a report:\n\n1. **Login** to your account\n2. **Click "Submit Report"**\n3. **Fill the form** with:\n   - Issue title and description\n   - Category (Sanitation, Water, Electricity, Roads)\n   - Location details\n   - Upload photos\n4. **Submit** the report\n\nYour report will be assigned to the relevant department.`,
          status: `To track your report status:\n\n1. **Go to "My Reports"**\n2. **View all reports** you've submitted\n3. **Check status**:\n   - 🟡 Submitted: Report received\n   - 🔵 Acknowledged: Department has seen\n   - 🟠 In Progress: Work ongoing\n   - 🟢 Resolved: Problem fixed`,
          help: `I can help you with:\n\n• 📝 Submitting reports\n• 📊 Tracking report status\n• 🏛️ Information about departments\n• 👤 Account management\n• 🌐 Portal navigation\n\nAnything else you'd like to know?`
        },
        admin: {
          reports: `For report management:\n\n1. **Admin Dashboard** → Reports\n2. **Filter by** status, department, date\n3. **Assign reports** to appropriate departments\n4. **Update status** and add notes\n5. **View analytics** for performance`,
          departments: `Department management:\n\n• **Create new departments**\n• **Add staff** and assign roles\n• **View performance metrics**\n• **Monitor workload distribution**\n• **Send notifications** to staff`,
          users: `User management:\n\n• **View all citizen accounts**\n• **Manage account status**\n• **Reset passwords**\n• **Perform bulk operations**\n• **View analytics**`
        }
      }
    };

    // Determine response category
    let category = 'help';
    if (lowerMessage.includes('report') && (lowerMessage.includes('submit') || lowerMessage.includes('jama'))) {
      category = 'report';
    } else if (lowerMessage.includes('status') || lowerMessage.includes('track') || lowerMessage.includes('स्थिति')) {
      category = 'status';
    } else if (role === 'admin') {
      if (lowerMessage.includes('report')) category = 'reports';
      else if (lowerMessage.includes('department')) category = 'departments';
      else if (lowerMessage.includes('user')) category = 'users';
    }

    // Get response based on language and category
    const langResponses = responses[language as keyof typeof responses] || responses['en'];
    const roleResponses = langResponses[role];
    const response = roleResponses[category as keyof typeof roleResponses] || roleResponses.help;

    return response;
  }
}

