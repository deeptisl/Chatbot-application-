import React, { useState } from 'react';
import type { DirectLineConfig } from './types';
import ChatWindow from './components/chat/ChatWindow';
import './App.css';

const App: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeConfig, setActiveConfig] = useState<DirectLineConfig | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // This is the function that calls your API when the support icon is clicked
  const fetchBotConfigAPI = async (): Promise<DirectLineConfig> => {
    try {
      const response = await fetch('/api/bot-config');
      if (!response.ok) {
        throw new Error(`Backend error: ${response.statusText}`);
      }
      const data = await response.json();
      return {
        directLineUrl: data.directLineUrl,
        authToken: data.authToken,
        botName: data.botName || 'Support Bot'
      };
    } catch (error) {
      console.error('Error fetching bot config:', error);
      throw error;
    }
  };

  const handleSupportClick = async () => {
    // If the widget is already open, simply close it.
    if (isOpen) {
      setIsOpen(false);
      return;
    }
    
    // Open the widget
    setIsOpen(true);
    
    // If we haven't fetched the config yet, fetch it now
    if (!activeConfig) {
      setIsLoading(true);
      setError(null);
      try {
        const config = await fetchBotConfigAPI();
        setActiveConfig(config);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to start chat. Please try again.');
        console.error('API Error:', err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="home-screen">
      <div className="home-content">
        <h1>Next-Gen AI Support</h1>
        <p>Experience seamless and intelligent conversations with our premium Bot Framework integration. Click the floating widget below to interact with the responsive, glassmorphic chatbot.</p>
      </div>

      {/* Floating Chat Widget */}
      <div className={`chat-widget-wrapper ${isOpen ? 'open' : ''}`}>
        
        {/* Chat Window Panel inside the widget */}
        {isOpen && (
          <div className="chat-widget-panel">
            {isLoading ? (
              <div className="chat-widget-loading">
                 <div className="chat-widget-spinner" />
                 <p>Calling API to start chat...</p>
              </div>
            ) : error ? (
              <div className="chat-widget-error">
                <span className="error-icon">⚠️</span>
                <p>{error}</p>
                <button onClick={() => setIsOpen(false)}>Close</button>
              </div>
            ) : activeConfig ? (
              <ChatWindow config={activeConfig} />
            ) : null}
          </div>
        )}

        {/* Floating Action Button (Support Icon) */}
        <button 
          className="support-fab" 
          onClick={handleSupportClick}
          aria-label="Toggle Support Chat"
        >
          {isOpen ? (
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
          )}
        </button>
      </div>
    </div>
  );
};

export default App;
