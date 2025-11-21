"use client";
import { useState, useRef, useEffect } from 'react';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  language?: string;
}

interface AIChatbotProps {
  className?: string;
}

export default function AIChatbot({ className = "" }: AIChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! I\'m your AI assistant for the Civic Reporter portal. I can help you with:\n\n• Navigating the portal\n• Understanding how to submit reports\n• Explaining features and processes\n• Answering questions about civic services\n• Providing guidance in multiple languages\n\nHow can I help you today?',
      isUser: false,
      timestamp: new Date(),
      language: 'en'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
    { code: 'bn', name: 'বাংলা', flag: '🇧🇩' },
    { code: 'ta', name: 'தமிழ்', flag: '🇮🇳' },
    { code: 'te', name: 'తెలుగు', flag: '🇮🇳' },
    { code: 'mr', name: 'मराठी', flag: '🇮🇳' },
    { code: 'gu', name: 'ગુજરાતી', flag: '🇮🇳' },
    { code: 'kn', name: 'ಕನ್ನಡ', flag: '🇮🇳' },
    // Jharkhand Regional Languages
    { code: 'ho', name: 'हो', flag: '🇮🇳' },
    { code: 'mu', name: 'मुंडारी', flag: '🇮🇳' },
    { code: 'sa', name: 'संथाली', flag: '🇮🇳' },
    { code: 'or', name: 'ଓଡ଼ିଆ', flag: '🇮🇳' },
    { code: 'ur', name: 'اردو', flag: '🇮🇳' },
    { code: 'pa', name: 'ਪੰਜਾਬੀ', flag: '🇮🇳' },
    { code: 'ne', name: 'नेपाली', flag: '🇳🇵' },
    { code: 'as', name: 'অসমীয়া', flag: '🇮🇳' },
    { code: 'mai', name: 'मैथिली', flag: '🇮🇳' },
    { code: 'mag', name: 'मगही', flag: '🇮🇳' },
    { code: 'bho', name: 'भोजपुरी', flag: '🇮🇳' },
    { code: 'kur', name: 'कुड़ुख', flag: '🇮🇳' },
    { code: 'kha', name: 'खड़िया', flag: '🇮🇳' },
    { code: 'kor', name: 'कोरवा', flag: '🇮🇳' },
    { code: 'pan', name: 'पंचपरगनिया', flag: '🇮🇳' },
    { code: 'sad', name: 'सादरी', flag: '🇮🇳' },
    { code: 'sur', name: 'सुरजापुरी', flag: '🇮🇳' }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const detectLanguage = (text: string): string => {
    // Enhanced language detection for Jharkhand regional languages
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

    // Check for specific Jharkhand regional language patterns
    const hoWords = ['हो', 'ho', 'होड़ा', 'होड़ी'];
    const mundariWords = ['मुंडा', 'मुंडारी', 'मुंडा', 'mundari'];
    const santaliWords = ['संथाल', 'संथाली', 'santali', 'santal'];
    const kurukhWords = ['कुड़ुख', 'कुड़ुखा', 'kurukh', 'oraon'];
    const khariaWords = ['खड़िया', 'खड़ी', 'kharia'];
    const korwaWords = ['कोरवा', 'कोरवी', 'korwa'];
    const panchparganiaWords = ['पंचपरगनिया', 'पंचपरगन', 'panchpargania'];
    const sadriWords = ['सादरी', 'सादर', 'sadri', 'sadani'];
    const surjapuriWords = ['सुरजापुरी', 'सुरजापुर', 'surjapuri'];

    // Check for Jharkhand regional languages first
    const lowerText = text.toLowerCase();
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
  };

  const sendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      isUser: true,
      timestamp: new Date(),
      language: detectLanguage(inputText)
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: inputText,
          language: detectLanguage(inputText),
          conversationHistory: messages.slice(-5) // Send last 5 messages for context
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get AI response');
      }

      const data = await response.json();
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: data.response,
        isUser: false,
        timestamp: new Date(),
        language: data.language || 'en'
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Sorry, I\'m having trouble connecting right now. Please try again later or contact support.',
        isUser: false,
        timestamp: new Date(),
        language: 'en'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([{
      id: '1',
      text: 'Hello! I\'m your AI assistant for the Civic Reporter portal. How can I help you today?',
      isUser: false,
      timestamp: new Date(),
      language: 'en'
    }]);
  };

  return (
    <div className={`fixed bottom-4 right-4 z-50 ${className}`}>
      {isOpen && (
        <div className="bg-white rounded-lg shadow-2xl border border-gray-200 w-96 h-[500px] flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-500 to-blue-500 text-white p-4 rounded-t-lg flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                <span className="text-green-500 text-lg">🤖</span>
              </div>
              <div>
                <h3 className="font-semibold">AI Assistant</h3>
                <p className="text-xs opacity-90">Civic Reporter Help</p>
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="bg-white text-gray-700 px-2 py-1 rounded text-xs"
              >
                {languages.map(lang => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
              <button
                onClick={clearChat}
                className="text-white hover:text-gray-200 text-sm"
                title="Clear chat"
              >
                🗑️
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white hover:text-gray-200 text-lg"
              >
                ×
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-lg ${
                    message.isUser
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {message.timestamp.toLocaleTimeString()}
                    {message.language && message.language !== 'en' && (
                      <span className="ml-2">
                        {languages.find(l => l.code === message.language)?.flag}
                      </span>
                    )}
                  </p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 p-3 rounded-lg">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                className="flex-1 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                disabled={isLoading}
              />
              <button
                onClick={sendMessage}
                disabled={!inputText.trim() || isLoading}
                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Press Enter to send, Shift+Enter for new line
            </p>
          </div>
        </div>
      )}

      {/* Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-gradient-to-r from-green-500 to-blue-500 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
      >
        {isOpen ? (
          <span className="text-xl">×</span>
        ) : (
          <div className="flex flex-col items-center">
            <span className="text-2xl">🤖</span>
            <span className="text-xs mt-1">AI Help</span>
          </div>
        )}
      </button>
    </div>
  );
}
