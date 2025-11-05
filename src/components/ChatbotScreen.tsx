import { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Sparkles } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

interface ChatbotScreenProps {
  onQuerySubmit: (query: string) => void;
}

export function ChatbotScreen({ onQuerySubmit }: ChatbotScreenProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hi! I'm your movie discovery assistant. Tell me what you're in the mood for, and I'll help you find the perfect movie! Try something like 'I want an action movie with Tom Hanks' or 'Show me something funny'.",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert('Voice input is not supported in your browser. Please type your query.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || isProcessing) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsProcessing(true);

    // Simulate bot processing
    setTimeout(() => {
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: `Great! Let me find some movies for you based on: "${userMessage.text}". Analyzing your preferences...`,
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);

      // Trigger the swipe screen with recommendations
      setTimeout(() => {
        onQuerySubmit(userMessage.text);
      }, 1500);
    }, 500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const suggestedQueries = [
    "Action movies with explosions",
    "Romantic comedies",
    "Mind-bending thrillers",
    "Movies like Inception",
    "Family-friendly animated films"
  ];

  const handleSuggestionClick = (query: string) => {
    setInputText(query);
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 pb-20 lg:pb-0 lg:pl-64">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-black/50 backdrop-blur-md border-b border-gray-800 p-4 lg:p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center lg:justify-start gap-2">
            <Sparkles className="text-red-500" size={24} />
            <h1 className="text-white">Movie Discovery</h1>
          </div>
          <p className="text-center lg:text-left text-gray-400 text-sm mt-1">Ask me anything about movies</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.map(message => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] lg:max-w-[70%] rounded-2xl p-4 ${
                  message.sender === 'user'
                    ? 'bg-red-500 text-white'
                    : 'bg-gray-800 border border-gray-700 text-white shadow-md'
                }`}
              >
                <p className="text-sm lg:text-base">{message.text}</p>
                <p className="text-xs opacity-60 mt-1">
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Suggested Queries */}
      {messages.length <= 1 && (
        <div className="px-4 lg:px-6 pb-4">
          <div className="max-w-4xl mx-auto">
            <p className="text-gray-400 text-sm mb-2">Try asking:</p>
            <div className="flex flex-wrap gap-2">
              {suggestedQueries.map((query, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(query)}
                  className="bg-gray-800 text-gray-200 text-xs lg:text-sm px-3 py-2 rounded-full border border-gray-700 hover:bg-gray-700 transition-colors shadow-sm"
                >
                  {query}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="sticky bottom-16 lg:bottom-0 bg-black/50 backdrop-blur-md border-t border-gray-800 p-4 lg:p-6">
        <div className="max-w-4xl mx-auto flex items-center gap-2 lg:gap-3">
          <button
            onClick={handleVoiceInput}
            className={`flex-shrink-0 w-12 h-12 lg:w-14 lg:h-14 rounded-full flex items-center justify-center transition-all ${
              isListening
                ? 'bg-red-500 animate-pulse'
                : 'bg-gray-800 hover:bg-gray-700 border border-gray-700'
            }`}
          >
            {isListening ? (
              <MicOff className="text-white" size={22} />
            ) : (
              <Mic className="text-white" size={22} />
            )}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={isListening ? "Listening..." : "Describe the movie you want..."}
            className="flex-1 bg-gray-800 text-white placeholder-gray-400 border border-gray-700 rounded-full px-4 lg:px-6 py-3 lg:py-4 text-sm lg:text-base focus:outline-none focus:ring-2 focus:ring-red-500"
            disabled={isListening || isProcessing}
          />

          <button
            onClick={handleSendMessage}
            disabled={!inputText.trim() || isProcessing}
            className="flex-shrink-0 w-12 h-12 lg:w-14 lg:h-14 bg-red-500 hover:bg-red-600 disabled:bg-gray-700 disabled:opacity-50 rounded-full flex items-center justify-center transition-colors"
          >
            <Send className="text-white" size={22} />
          </button>
        </div>
      </div>
    </div>
  );
}
