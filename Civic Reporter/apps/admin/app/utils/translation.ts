// Translation service for Jharkhand regional languages
export class TranslationService {
  private static translations: { [key: string]: { [lang: string]: string } } = {
    // Common phrases
    welcome: {
      en: "Welcome to Civic Reporter! How can I help you today?",
      hi: "सिविक रिपोर्टर में आपका स्वागत है! आज मैं आपकी कैसे मदद कर सकता हूं?",
      ho: "Civic Reporter me aapka swagat hai! Aaj main aapki kaise madad kar sakta hun?",
      sa: "Civic Reporter me aapka swagat hai! Aaj main aapki kaise madad kar sakta hun?",
      or: "Civic Reporter re tumaku swagat! Aaj mu tumaku kana madad karipariba?",
      ur: "سویک رپورٹر میں آپ کا استقبال ہے! آج میں آپ کی کیسے مدد کر سکتا ہوں؟",
      bn: "সিভিক রিপোর্টারে আপনাকে স্বাগতম! আজ আমি আপনার কীভাবে সাহায্য করতে পারি?",
      ta: "சிவிக் ரிப்போர்டருக்கு வரவேற்கிறோம்! இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?",
      te: "సివిక్ రిపోర్టర్‌కు స్వాగతం! ఈరోజు నేను మీకు ఎలా సహాయం చేయగలను?",
      mr: "सिविक रिपोर्टरमध्ये आपले स्वागत आहे! आज मी तुम्हाला कशी मदत करू शकतो?",
      gu: "સિવિક રિપોર્ટરમાં તમારું સ્વાગત છે! આજે હું તમારી કેવી રીતે મદદ કરી શકું?",
      kn: "ಸಿವಿಕ್ ರಿಪೋರ್ಟರ್‌ಗೆ ಸ್ವಾಗತ! ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?"
    },
    
    report_submission: {
      en: "To submit a report:\n1. Login to your account\n2. Click 'Submit Report'\n3. Fill the form with issue details\n4. Upload photos if available\n5. Submit the report",
      hi: "रिपोर्ट जमा करने के लिए:\n1. अपने खाते में लॉगिन करें\n2. 'रिपोर्ट जमा करें' पर क्लिक करें\n3. समस्या के विवरण के साथ फॉर्म भरें\n4. यदि उपलब्ध हो तो फोटो अपलोड करें\n5. रिपोर्ट जमा करें",
      ho: "Report submit karne ke liye:\n1. Apne account me login karo\n2. 'Submit Report' pe click karo\n3. Issue details ke saath form bharo\n4. Agar available ho to photos upload karo\n5. Report submit karo",
      sa: "Report submit karne ke liye:\n1. Apne account me login karo\n2. 'Submit Report' pe click karo\n3. Issue details ke saath form bharo\n4. Agar available ho to photos upload karo\n5. Report submit karo",
      or: "Report submit kariba pain:\n1. Tuma account re login karantu\n2. 'Submit Report' upare click karantu\n3. Issue details saha form bharantu\n4. Jadi available heba to photos upload karantu\n5. Report submit karantu",
      ur: "رپورٹ جمع کرنے کے لیے:\n1. اپنے اکاؤنٹ میں لاگ ان کریں\n2. 'رپورٹ جمع کریں' پر کلک کریں\n3. مسئلے کی تفصیلات کے ساتھ فارم بھریں\n4. اگر دستیاب ہو تو تصاویر اپ لوڈ کریں\n5. رپورٹ جمع کریں"
    },
    
    track_status: {
      en: "To track your report status:\n1. Login to your account\n2. Go to 'My Reports' section\n3. View all your submitted reports\n4. Check status: Submitted, Acknowledged, In Progress, Resolved",
      hi: "अपनी रिपोर्ट की स्थिति ट्रैक करने के लिए:\n1. अपने खाते में लॉगिन करें\n2. 'मेरी रिपोर्ट्स' सेक्शन पर जाएं\n3. अपनी सभी जमा की गई रिपोर्ट्स देखें\n4. स्थिति जांचें: जमा, स्वीकृत, प्रगति में, हल",
      ho: "Apni report ki status track karne ke liye:\n1. Apne account me login karo\n2. 'My Reports' section pe jao\n3. Apni sabhi submitted reports dekho\n4. Status check karo: Submitted, Acknowledged, In Progress, Resolved",
      sa: "Apni report ki status track karne ke liye:\n1. Apne account me login karo\n2. 'My Reports' section pe jao\n3. Apni sabhi submitted reports dekho\n4. Status check karo: Submitted, Acknowledged, In Progress, Resolved",
      or: "Tuma report ra status track kariba pain:\n1. Tuma account re login karantu\n2. 'My Reports' section ku jantu\n3. Tuma sabhi submitted reports dekhaantu\n4. Status check karantu: Submitted, Acknowledged, In Progress, Resolved",
      ur: "اپنی رپورٹ کی حالت ٹریک کرنے کے لیے:\n1. اپنے اکاؤنٹ میں لاگ ان کریں\n2. 'میری رپورٹس' سیکشن پر جائیں\n3. اپنی تمام جمع کی گئی رپورٹس دیکھیں\n4. حالت چیک کریں: جمع، تسلیم شدہ، جاری، حل شدہ"
    }
  };

  static translate(text: string, targetLang: string): string {
    // Simple keyword-based translation
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('welcome') || lowerText.includes('hello')) {
      return this.translations.welcome[targetLang] || this.translations.welcome.en;
    }
    
    if (lowerText.includes('report') && lowerText.includes('submit')) {
      return this.translations.report_submission[targetLang] || this.translations.report_submission.en;
    }
    
    if (lowerText.includes('track') || lowerText.includes('status')) {
      return this.translations.track_status[targetLang] || this.translations.track_status.en;
    }
    
    // Default fallback
    return text;
  }

  static detectLanguage(text: string): string {
    // Enhanced language detection
    const hindiPattern = /[\u0900-\u097F]/;
    const bengaliPattern = /[\u0980-\u09FF]/;
    const tamilPattern = /[\u0B80-\u0BFF]/;
    const teluguPattern = /[\u0C00-\u0C7F]/;
    const marathiPattern = /[\u0900-\u097F]/;
    const gujaratiPattern = /[\u0A80-\u0AFF]/;
    const kannadaPattern = /[\u0C80-\u0CFF]/;
    const odiaPattern = /[\u0B00-\u0B7F]/;
    const urduPattern = /[\u0600-\u06FF]/;
    const punjabiPattern = /[\u0A00-\u0A7F]/;
    const assamesePattern = /[\u0980-\u09FF]/;

    // Check for Jharkhand regional language keywords
    const lowerText = text.toLowerCase();
    const hoWords = ['हो', 'ho', 'होड़ा', 'होड़ी', 'hoda', 'hodi'];
    const mundariWords = ['मुंडा', 'मुंडारी', 'munda', 'mundari'];
    const santaliWords = ['संथाल', 'संथाली', 'santali', 'santal'];
    const kurukhWords = ['कुड़ुख', 'कुड़ुखा', 'kurukh', 'oraon'];
    const khariaWords = ['खड़िया', 'खड़ी', 'kharia'];
    const korwaWords = ['कोरवा', 'कोरवी', 'korwa'];
    const panchparganiaWords = ['पंचपरगनिया', 'पंचपरगन', 'panchpargania'];
    const sadriWords = ['सादरी', 'सादर', 'sadri', 'sadani'];
    const surjapuriWords = ['सुरजापुरी', 'सुरजापुर', 'surjapuri'];

    // Check for Jharkhand regional languages first
    if (hoWords.some(word => lowerText.includes(word))) return 'ho';
    if (mundariWords.some(word => lowerText.includes(word))) return 'mu';
    if (santaliWords.some(word => lowerText.includes(word))) return 'sa';
    if (kurukhWords.some(word => lowerText.includes(word))) return 'kur';
    if (khariaWords.some(word => lowerText.includes(word))) return 'kha';
    if (korwaWords.some(word => lowerText.includes(word))) return 'kor';
    if (panchparganiaWords.some(word => lowerText.includes(word))) return 'pan';
    if (sadriWords.some(word => lowerText.includes(word))) return 'sad';
    if (surjapuriWords.some(word => lowerText.includes(word))) return 'sur';

    // Check for major Indian languages
    if (hindiPattern.test(text)) return 'hi';
    if (bengaliPattern.test(text)) return 'bn';
    if (tamilPattern.test(text)) return 'ta';
    if (teluguPattern.test(text)) return 'te';
    if (marathiPattern.test(text)) return 'mr';
    if (gujaratiPattern.test(text)) return 'gu';
    if (kannadaPattern.test(text)) return 'kn';
    if (odiaPattern.test(text)) return 'or';
    if (urduPattern.test(text)) return 'ur';
    if (punjabiPattern.test(text)) return 'pa';
    if (assamesePattern.test(text)) return 'as';

    return 'en';
  }
}

