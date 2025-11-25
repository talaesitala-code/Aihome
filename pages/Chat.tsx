import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Send, MessageCircle } from 'lucide-react';

export const Chat = () => {
  const { chatMessages, sendMessage, currentUser, familyMembers } = useApp();
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(inputText);
    setInputText('');
  };

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-gray-900">گفتگوی خانوادگی</h1>
          <p className="text-sm text-gray-500">{familyMembers.length} عضو</p>
        </div>
        <div className="flex -space-x-2 space-x-reverse overflow-hidden">
            {familyMembers.map(member => (
                <img 
                    key={member.id} 
                    className="inline-block h-8 w-8 rounded-full ring-2 ring-white" 
                    src={member.avatar} 
                    alt={member.name} 
                    title={member.name}
                />
            ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f0f2f5]">
        {chatMessages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 opacity-50">
            <MessageCircle className="w-16 h-16 mb-2" />
            <p>هنوز پیامی نیست. سر صحبت را باز کنید!</p>
          </div>
        )}
        {chatMessages.map((msg) => {
          const isMe = msg.senderId === currentUser.id;
          const sender = familyMembers.find(m => m.id === msg.senderId);

          return (
            <div 
                key={msg.id} 
                className={`flex w-full ${isMe ? 'justify-start' : 'justify-end'}`}
            >
              <div className={`flex max-w-[80%] lg:max-w-[60%] ${isMe ? 'flex-row' : 'flex-row-reverse'}`}>
                {!isMe && (
                  <img 
                    src={sender?.avatar} 
                    alt={sender?.name} 
                    className="w-8 h-8 rounded-full ml-2 self-end mb-1"
                  />
                )}
                
                <div 
                    className={`relative px-4 py-2 shadow-sm ${
                        isMe 
                        ? 'bg-indigo-600 text-white rounded-2xl rounded-br-none' 
                        : 'bg-white text-gray-800 border border-gray-100 rounded-2xl rounded-bl-none'
                    }`}
                >
                    {!isMe && <p className="text-xs font-bold text-indigo-600 mb-1">{sender?.name}</p>}
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    <span className={`text-[10px] block mt-1 text-left opacity-70 ${isMe ? 'text-indigo-100' : 'text-gray-400'}`}>
                        {formatTime(msg.timestamp)}
                    </span>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 bg-white border-t border-gray-200">
        <form onSubmit={handleSend} className="flex gap-2 items-end">
            <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="پیامی بنویسید..."
                className="flex-1 border border-gray-300 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50 focus:bg-white transition-all max-h-32"
            />
            <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-3 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 active:scale-95 rotate-180 flex-shrink-0"
            >
                <Send className="w-5 h-5" />
            </button>
        </form>
      </div>
    </div>
  );
};