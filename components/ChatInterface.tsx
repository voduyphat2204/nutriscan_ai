import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User } from 'lucide-react';
import { ChatMessage, ScanAnalysis, Language } from '../types';
import { chatWithAdvisor } from '../services/geminiService';
import { TRANSLATIONS } from '../constants';

interface ChatInterfaceProps {
  contextData: ScanAnalysis | null;
  language: Language;
  initialQuery?: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ contextData, language, initialQuery }) => {
  const t = TRANSLATIONS[language];
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      role: 'model',
      text: contextData 
        ? t.chat_init
        : t.chat_init_empty,
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const hasTriggeredInitial = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle initial query (e.g. from Pantry cook button)
  useEffect(() => {
    if (initialQuery && !hasTriggeredInitial.current) {
        hasTriggeredInitial.current = true;
        setInput(initialQuery);
        // Slight timeout to ensure UI renders before sending
        setTimeout(() => {
             // We can trigger send automatically, or just prefill. 
             // Let's prefill and trigger.
             handleSend(initialQuery);
        }, 100);
    }
  }, [initialQuery]);

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: textToSend,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
        // Transform internal message format to Gemini format if needed, 
        // passing simplified history here for brevity
        const historyForApi = messages.map(m => ({
            role: m.role,
            parts: [{ text: m.text }]
        }));

        const responseText = await chatWithAdvisor(historyForApi, userMsg.text, contextData || undefined, language);

        const aiMsg: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: 'model',
            text: responseText,
            timestamp: Date.now()
        };
        setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
        const errorMsg: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: 'model',
            text: "Sorry, I encountered an error connecting to the knowledge base.",
            timestamp: Date.now()
        };
        setMessages(prev => [...prev, errorMsg]);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)]">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'model' ? 'bg-brand-100 text-brand-600' : 'bg-slate-200 text-slate-600'}`}>
                {msg.role === 'model' ? <Bot size={16} /> : <User size={16} />}
            </div>
            <div 
                className={`p-3 rounded-2xl max-w-[80%] text-sm ${
                    msg.role === 'user' 
                    ? 'bg-slate-900 text-white rounded-tr-none' 
                    : 'bg-white border border-slate-100 shadow-sm text-slate-700 rounded-tl-none'
                }`}
            >
                {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
            <div className="flex items-center gap-2 text-slate-400 text-xs ml-12">
                <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce delay-75"></span>
                <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce delay-150"></span>
            </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="p-4 bg-white border-t border-slate-100">
        <div className="flex gap-2">
            <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={contextData ? t.ask_alts : t.chat_placeholder}
                className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
            />
            <button 
                onClick={() => handleSend()}
                disabled={isLoading || !input.trim()}
                className="p-3 bg-brand-600 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-brand-700 active:scale-95 transition-all"
            >
                <Send size={20} />
            </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;