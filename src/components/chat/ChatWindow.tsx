import React, { useMemo } from 'react';
import ReactWebChat, { createDirectLine, createStore } from 'botframework-webchat';
import type { DirectLineConfig } from '../../types';
import './ChatWindow.css';

interface Props {
  config: DirectLineConfig;
}

const ChatWindow: React.FC<Props> = ({ config }) => {
  // 1. Create DirectLine instance proxying through your App Service
  const directLine = useMemo(() => {
    // If using official directline.botframework.com, we should pass domain: undefined 
    // to let the library use its default regional endpoints.
    const isDefaultDomain = config.directLineUrl.includes('directline.botframework.com');
    
    return createDirectLine({
      domain: isDefaultDomain ? undefined : `${config.directLineUrl.replace(/\/$/, '')}/v3/directline`,
      token: config.authToken,
    });
  }, [config.directLineUrl, config.authToken]);

  // 2. Create Redux store to intercept activities and inject channelData
  const store = useMemo(() => {
    return createStore({}, ({ dispatch }: any) => (next: any) => (action: any) => {
      // Inject dynamic channelData into every outgoing activity
      if (action.type === 'DIRECT_LINE/POST_ACTIVITY') {
        const injectedChannelData = {
          ...(action.payload.activity.channelData || {}),
          authorization: config.authToken,
          token: config.authToken,
        };

        // Reconstruct the action payload with the new channelData
        action = {
          ...action,
          payload: {
            ...action.payload,
            activity: {
              ...action.payload.activity,
              channelData: injectedChannelData,
            },
          },
        };
      }

      // 3. Emit a hidden activity on connection to trigger your bot's Welcome Message
      // This is necessary because Web Chat won't automatically ping the bot upon connect
      if (action.type === 'DIRECT_LINE/CONNECT_FULFILLED') {
        // Option 1: Dispatch an Event activity (standard way)
        dispatch({
          type: 'WEB_CHAT/SEND_EVENT',
          payload: {
            name: 'webchat/join',
            value: { language: window.navigator.language },
          },
        });

        // Option 2 (fallback): Sometimes bots explicitly listen for a "test" message payload.
        // If your bot specifically needs a hidden message instead, you could dispatch:
        // dispatch({ type: 'WEB_CHAT/SEND_MESSAGE', payload: { text: 'hidden_test_activity' } });
      }

      return next(action);
    });
  }, [config.authToken]);

  // 4. Set Web Chat custom styles here to match your website theme
  const styleOptions = useMemo(() => {
    return {
      hideUploadButton: false,
      botAvatarInitials: config.botName ? config.botName.charAt(0).toUpperCase() : '🤖',
      userAvatarInitials: '👤',
      backgroundColor: 'Transparent',
      rootHeight: '100%',
      bubbleBackground: 'rgba(255, 255, 255, 0.08)',
      bubbleTextColor: '#f8fafc',
      bubbleBorderRadius: 16,
      bubbleFromUserBackground: 'rgba(167, 139, 250, 0.8)',
      bubbleFromUserTextColor: '#ffffff',
      bubbleFromUserBorderRadius: 16,
      sendBoxBackground: 'rgba(0, 0, 0, 0.2)',
      sendBoxTextColor: '#f8fafc',
      sendBoxBorderTop: 'solid 1px rgba(255, 255, 255, 0.1)',
      
      // Additional modern webchat properties
      botAvatarBackgroundColor: 'rgba(255,255,255,0.1)',
      userAvatarBackgroundColor: 'rgba(167,139,250,0.5)',
      primaryFont: "'Outfit', 'Inter', sans-serif",
      textContentFontFamily: "'Inter', sans-serif",
      timestampColor: '#94a3b8',
      suggestedActionBackground: 'rgba(255,255,255,0.05)',
      suggestedActionBorder: 'solid 1px rgba(167,139,250,0.4)',
      suggestedActionTextColor: '#a78bfa',
      suggestedActionBorderRadius: 20,
    };
  }, [config.botName]);

  return (
    <div className="chat-window-container">
      {/* Official Bot Framework Web Chat Component */}
      <ReactWebChat 
        directLine={directLine} 
        store={store} 
        styleOptions={styleOptions} 
        className="react-web-chat"
      />
    </div>
  );
};

export default ChatWindow;
