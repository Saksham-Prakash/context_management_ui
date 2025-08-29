import React, { useState, useEffect, useRef } from "react";
import { Send, Bot, User, Loader2, Sparkles, Trash2, CornerDownLeft } from "lucide-react";

const ChatbotApp = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Start Session
  const startSession = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("http://localhost:8080/session/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: sessionId || crypto.randomUUID() }),
      });

      if (response.ok) {
        const data = await response.json();
        setSessionId(data.sessionId || sessionId || crypto.randomUUID());
        setIsSessionActive(true);
        setMessages([
          {
            id: Date.now(),
            type: "bot",
            content: "✨ Hi there! I'm your AI assistant. What can I help you with today?",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      } else {
        throw new Error("Failed to start session");
      }
    } catch (error) {
      console.error("Error starting session:", error);
      setMessages([
        {
          id: Date.now(),
          type: "bot",
          content:
            "❌ Sorry, I couldn't start a new session. Please try again.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Send Message
  const sendMessage = async (message) => {
    if (!message.trim() || !sessionId) return;

    const userMessage = {
      id: Date.now(),
      type: "user",
      content: message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:8080/chat/general", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, prompt: message }),
      });

      if (response.ok) {
        const contentType = response.headers.get("content-type");
        let botContent;

        if (contentType && contentType.includes("application/json")) {
          const data = await response.json();
          botContent =
            data.response || data.message || data.reply || JSON.stringify(data);
        } else {
          botContent = await response.text();
        }

        const botMessage = {
          id: Date.now() + 1,
          type: "bot",
          content:
            botContent ||
            "🤔 I received your message but couldn't generate a response.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, botMessage]);
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          type: "bot",
          content:
            "⚠️ Oops! I encountered an error while processing your message. Try again.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = () => {
    if (inputMessage.trim()) {
      sendMessage(inputMessage);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setIsSessionActive(false);
    setSessionId(null);
  };

  // Initialize Session ID
  useEffect(() => {
    if (!sessionId) setSessionId(crypto.randomUUID());
  }, []);

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 120) + "px";
    }
  }, [inputMessage]);

  // Inline styles
  const styles = {
    container: {
      minHeight: "100vh",
      background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
      display: "flex",
      flexDirection: "column"
    },
    header: {
      position: "sticky",
      top: 0,
      zIndex: 10,
      backgroundColor: "rgba(255, 255, 255, 0.9)",
      backdropFilter: "blur(20px)",
      borderBottom: "1px solid rgba(226, 232, 240, 0.8)",
      boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
    },
    headerContent: {
      maxWidth: "56rem",
      margin: "0 auto",
      padding: "0.75rem 1rem",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center"
    },
    logo: {
      display: "flex",
      alignItems: "center",
      gap: "0.75rem"
    },
    logoIcon: {
      width: "2.5rem",
      height: "2.5rem",
      background: "linear-gradient(to right, #2563eb, #4f46e5)",
      borderRadius: "0.75rem",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)"
    },
    title: {
      fontSize: "1.125rem",
      fontWeight: "bold",
      color: "#1e293b",
      display: "flex",
      alignItems: "center",
      gap: "0.375rem"
    },
    status: {
      fontSize: "0.875rem",
      color: "#64748b",
      display: "flex",
      alignItems: "center",
      gap: "0.5rem"
    },
    statusIndicator: {
      width: "0.5rem",
      height: "0.5rem",
      backgroundColor: "#10b981",
      borderRadius: "50%",
      animation: "pulse 2s infinite"
    },
    buttonGroup: {
      display: "flex",
      alignItems: "center",
      gap: "0.5rem"
    },
    iconButton: {
      padding: "0.5rem",
      color: "#64748b",
      transition: "all 0.2s",
      borderRadius: "0.5rem",
      cursor: "pointer"
    },
    primaryButton: {
      padding: "0.625rem 1rem",
      background: "linear-gradient(to right, #2563eb, #4f46e5)",
      color: "white",
      borderRadius: "0.75rem",
      transition: "all 0.2s",
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
      fontWeight: 500,
      display: "flex",
      alignItems: "center",
      gap: "0.5rem",
      cursor: "pointer",
      border: "none"
    },
    main: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      maxWidth: "56rem",
      margin: "0 auto",
      width: "100%",
      padding: "1rem"
    },
    messagesContainer: {
      flex: 1,
      overflowY: "auto",
      borderRadius: "1rem",
      marginBottom: "1rem"
    },
    emptyState: {
      height: "100%",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "3rem 1rem",
      textAlign: "center"
    },
    botIconLarge: {
      width: "7rem",
      height: "7rem",
      background: "linear-gradient(to bottom right, #dbeafe, #e0e7ff)",
      borderRadius: "1.5rem",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      margin: "0 auto 1.5rem",
      boxShadow: "inset 0 2px 4px rgba(0, 0, 0, 0.05)",
      border: "1px solid #e2e8f0"
    },
    heading: {
      fontSize: "1.875rem",
      fontWeight: "bold",
      color: "#1e293b",
      marginBottom: "0.5rem"
    },
    subtitle: {
      color: "#64748b",
      marginBottom: "2rem",
      maxWidth: "28rem"
    },
    featuresGrid: {
      display: "grid",
      gridTemplateColumns: "1fr",
      gap: "1rem",
      maxWidth: "32rem",
      marginTop: "2.5rem"
    },
    featureCard: {
      backgroundColor: "rgba(255, 255, 255, 0.8)",
      backdropFilter: "blur(10px)",
      padding: "1.5rem",
      borderRadius: "1rem",
      border: "1px solid #e2e8f0",
      boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)"
    },
    featureTitle: {
      fontWeight: 500,
      color: "#1e293b",
      marginBottom: "0.5rem",
      display: "flex",
      alignItems: "center",
      gap: "0.5rem"
    },
    featureIcon: {
      width: "1.5rem",
      height: "1.5rem",
      backgroundColor: "#dbeafe",
      color: "#1d4ed8",
      borderRadius: "0.375rem",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    },
    featureList: {
      fontSize: "0.875rem",
      color: "#64748b",
      listStyle: "none",
      padding: 0,
      margin: 0
    },
    featureListItem: {
      marginBottom: "0.25rem"
    },
    messageContainer: {
      display: "flex",
      flexDirection: "column",
      gap: "1.25rem",
      padding: "1rem 0"
    },
    messageRow: {
      display: "flex"
    },
    messageBubble: {
      display: "flex",
      maxWidth: "85%"
    },
    avatar: {
      flexShrink: 0,
      width: "2.25rem",
      height: "2.25rem",
      borderRadius: "0.75rem",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
    },
    messageContent: {
      borderRadius: "1rem",
      padding: "0.75rem 1rem"
    },
    messageText: {
      whiteSpace: "pre-wrap",
      wordBreak: "break-word",
      fontSize: "0.875rem"
    },
    messageTime: {
      fontSize: "0.75rem",
      marginTop: "0.5rem"
    },
    inputContainer: {
      backgroundColor: "rgba(255, 255, 255, 0.8)",
      backdropFilter: "blur(20px)",
      borderRadius: "1rem",
      border: "1px solid rgba(226, 232, 240, 0.8)",
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.05)",
      padding: "0.75rem",
      marginBottom: "0.5rem"
    },
    inputWrapper: {
      display: "flex",
      alignItems: "flex-end",
      gap: "0.5rem"
    },
    textarea: {
      flex: 1,
      border: "none",
      resize: "none",
      outline: "none",
      padding: "0.5rem",
      color: "#1e293b"
    },
    sendButton: {
      padding: "0.625rem",
      background: "linear-gradient(to right, #2563eb, #4f46e5)",
      color: "white",
      borderRadius: "0.75rem",
      transition: "all 0.2s",
      boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      border: "none"
    },
    typingIndicator: {
      display: "flex",
      alignItems: "center",
      gap: "0.5rem"
    },
    typingDots: {
      display: "flex",
      gap: "0.375rem"
    },
    typingDot: {
      width: "0.5rem",
      height: "0.5rem",
      backgroundColor: "#94a3b8",
      borderRadius: "50%"
    }
  };

  // Add hover effects
  const primaryButtonHover = {
    ...styles.primaryButton,
    opacity: 0.9,
    boxShadow: "0 10px 15px rgba(0, 0, 0, 0.1)"
  };

  const iconButtonHover = {
    ...styles.iconButton,
    color: "#374151",
    backgroundColor: "#f1f5f9"
  };

  const sendButtonHover = {
    ...styles.sendButton,
    opacity: 0.9
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.logo}>
            <div style={styles.logoIcon}>
              <Bot size={24} color="white" />
            </div>
            <div>
              <h1 style={styles.title}>
                AI Assistant <Sparkles size={16} color="#f59e0b" />
              </h1>
              <span style={styles.status}>
                {isSessionActive ? (
                  <>
                    <span style={styles.statusIndicator}></span>
                    Online
                  </>
                ) : (
                  "Offline"
                )}
              </span>
            </div>
          </div>

          <div style={styles.buttonGroup}>
            {isSessionActive && messages.length > 0 && (
              <button
                onClick={clearChat}
                style={styles.iconButton}
                onMouseOver={e => e.target.style.backgroundColor = "#f1f5f9"}
                onMouseOut={e => e.target.style.backgroundColor = "transparent"}
                title="New chat"
              >
                <Trash2 size={20} />
              </button>
            )}
            {!isSessionActive ? (
              <button
                onClick={startSession}
                disabled={isLoading}
                style={isLoading ? {...styles.primaryButton, opacity: 0.5} : styles.primaryButton}
                onMouseOver={e => !isLoading && Object.assign(e.target.style, primaryButtonHover)}
                onMouseOut={e => !isLoading && Object.assign(e.target.style, styles.primaryButton)}
              >
                {isLoading ? (
                  <Loader2 size={16} style={{animation: "spin 1s linear infinite"}} />
                ) : (
                  <Sparkles size={16} />
                )}
                Start Chat
              </button>
            ) : null}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={styles.main}>
        {/* Messages Container */}
        <div style={styles.messagesContainer}>
          {messages.length === 0 && !isSessionActive ? (
            // Empty State
            <div style={styles.emptyState}>
              <div style={styles.botIconLarge}>
                <Bot size={48} color="#2563eb" />
              </div>
              <h2 style={styles.heading}>Welcome to AI Chat</h2>
              <p style={styles.subtitle}>
                Start a conversation with your AI assistant for instant help with your questions.
              </p>
              
              <button
                onClick={startSession}
                disabled={isLoading}
                style={isLoading ? {...styles.primaryButton, opacity: 0.5} : styles.primaryButton}
                onMouseOver={e => !isLoading && Object.assign(e.target.style, primaryButtonHover)}
                onMouseOut={e => !isLoading && Object.assign(e.target.style, styles.primaryButton)}
              >
                {isLoading ? (
                  <Loader2 size={20} style={{animation: "spin 1s linear infinite"}} />
                ) : (
                  <Sparkles size={20} />
                )}
                Start Conversation
              </button>
              
              <div style={styles.featuresGrid}>
                <div style={styles.featureCard}>
                  <h3 style={styles.featureTitle}>
                    <span style={styles.featureIcon}>💡</span>
                    Examples
                  </h3>
                  <ul style={styles.featureList}>
                    <li style={styles.featureListItem}>"Explain quantum computing"</li>
                    <li style={styles.featureListItem}>"How do I learn React?"</li>
                    <li style={styles.featureListItem}>"Write a poem about summer"</li>
                  </ul>
                </div>
                
                <div style={styles.featureCard}>
                  <h3 style={styles.featureTitle}>
                    <span style={{...styles.featureIcon, backgroundColor: "#ede9fe", color: "#7c3aed"}}>⚡</span>
                    Capabilities
                  </h3>
                  <ul style={styles.featureList}>
                    <li style={styles.featureListItem}>Answer questions</li>
                    <li style={styles.featureListItem}>Creative writing</li>
                    <li style={styles.featureListItem}>Problem solving</li>
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            // Messages
            <div style={styles.messageContainer}>
              {messages.map((message) => (
                <div
                  key={message.id}
                  style={{...styles.messageRow, justifyContent: message.type === "user" ? "flex-end" : "flex-start"}}
                >
                  <div style={{...styles.messageBubble, flexDirection: message.type === "user" ? "row-reverse" : "row"}}>
                    <div style={{
                      ...styles.avatar,
                      background: message.type === "user" 
                        ? "linear-gradient(to right, #2563eb, #4f46e5)" 
                        : "linear-gradient(to right, #334155, #1e293b)",
                      marginLeft: message.type === "user" ? "0.5rem" : 0,
                      marginRight: message.type === "user" ? 0 : "0.5rem"
                    }}>
                      {message.type === "user" ? (
                        <User size={20} color="white" />
                      ) : (
                        <Bot size={20} color="white" />
                      )}
                    </div>
                    
                    <div style={{
                      ...styles.messageContent,
                      background: message.type === "user" 
                        ? "linear-gradient(to right, #2563eb, #4f46e5)" 
                        : "#ffffff",
                      color: message.type === "user" ? "white" : "#1e293b",
                      border: message.type === "user" ? "none" : "1px solid #e2e8f0",
                      boxShadow: message.type === "user" ? "0 1px 3px rgba(0, 0, 0, 0.1)" : "0 1px 2px rgba(0, 0, 0, 0.05)",
                      borderTopRightRadius: message.type === "user" ? "0.375rem" : "1rem",
                      borderBottomLeftRadius: message.type === "user" ? "1rem" : "0.375rem"
                    }}>
                      <p style={styles.messageText}>
                        {message.content}
                      </p>
                      <div style={{
                        ...styles.messageTime,
                        color: message.type === "user" ? "rgba(255, 255, 255, 0.7)" : "#64748b"
                      }}>
                        {message.timestamp}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div style={{...styles.messageRow, justifyContent: "flex-start"}}>
                  <div style={styles.messageBubble}>
                    <div style={{
                      ...styles.avatar,
                      background: "linear-gradient(to right, #334155, #1e293b)",
                      marginRight: "0.5rem"
                    }}>
                      <Bot size={20} color="white" />
                    </div>
                    <div style={{
                      ...styles.messageContent,
                      backgroundColor: "#ffffff",
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
                      borderBottomLeftRadius: "0.375rem"
                    }}>
                      <div style={styles.typingIndicator}>
                        <div style={styles.typingDots}>
                          <span style={{...styles.typingDot, animation: "bounce 1s infinite 0ms"}}></span>
                          <span style={{...styles.typingDot, animation: "bounce 1s infinite 150ms"}}></span>
                          <span style={{...styles.typingDot, animation: "bounce 1s infinite 300ms"}}></span>
                        </div>
                        <span style={{fontSize: "0.875rem", color: "#64748b"}}>Thinking...</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        {isSessionActive && (
          <div style={styles.inputContainer}>
            <div style={styles.inputWrapper}>
              <div style={{flex: 1, position: "relative"}}>
                <textarea
                  ref={inputRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Type your message..."
                  style={styles.textarea}
                  rows={1}
                  disabled={isLoading}
                />
                <div style={{position: "absolute", right: "0.5rem", bottom: "0.5rem", color: "#94a3b8"}}>
                  <CornerDownLeft size={16} />
                </div>
              </div>
              <button
                onClick={handleSubmit}
                disabled={isLoading || !inputMessage.trim()}
                style={isLoading || !inputMessage.trim() ? {...styles.sendButton, opacity: 0.5} : styles.sendButton}
                onMouseOver={e => !isLoading && inputMessage.trim() && Object.assign(e.target.style, sendButtonHover)}
                onMouseOut={e => !isLoading && inputMessage.trim() && Object.assign(e.target.style, styles.sendButton)}
              >
                {isLoading ? (
                  <Loader2 size={20} style={{animation: "spin 1s linear infinite"}} />
                ) : (
                  <Send size={20} />
                )}
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Add CSS animations */}
      <style>
        {`
          @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
          }
          
          @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-5px); }
          }
          
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default ChatbotApp;