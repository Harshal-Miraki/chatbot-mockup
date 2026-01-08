"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { findResponse, welcomeMessage, suggestionChips } from "@/lib/chatResponses";

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    timestamp: Date;
}

export default function ChatbotPage() {
    const router = useRouter();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [userName, setUserName] = useState("Engineer");
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Scroll to bottom when messages change
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    // Load user data and show welcome message
    useEffect(() => {
        const userData = localStorage.getItem("user");
        if (userData) {
            const user = JSON.parse(userData);
            setUserName(user.name || "Engineer");
        }

        // Add welcome message
        setMessages([{
            id: "welcome",
            role: "assistant",
            content: welcomeMessage,
            timestamp: new Date()
        }]);
    }, []);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 150) + "px";
        }
    }, [input]);

    const handleSend = async () => {
        if (!input.trim() || isTyping) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: input.trim(),
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInput("");
        setIsTyping(true);

        // Simulate AI thinking delay
        await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));

        const response = findResponse(userMessage.content);

        const assistantMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: response,
            timestamp: new Date()
        };

        setIsTyping(false);
        setMessages(prev => [...prev, assistantMessage]);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleSuggestionClick = (query: string) => {
        setInput(query);
        textareaRef.current?.focus();
    };

    const handleLogout = () => {
        localStorage.removeItem("user");
        router.push("/");
    };

    const handleNewChat = () => {
        setMessages([{
            id: "welcome",
            role: "assistant",
            content: welcomeMessage,
            timestamp: new Date()
        }]);
        setInput("");
    };

    // Simple markdown renderer for the response
    const renderMarkdown = (content: string) => {
        return content
            .split('\n')
            .map((line, i) => {
                // Headers
                if (line.startsWith('## ')) {
                    return <h2 key={i} className="text-lg font-semibold text-accent-orange mt-4 mb-2 flex items-center gap-2">{line.replace('## ', '')}</h2>;
                }
                if (line.startsWith('### ')) {
                    return <h3 key={i} className="text-base font-semibold text-accent-yellow mt-3 mb-2">{line.replace('### ', '')}</h3>;
                }
                // Horizontal rule
                if (line.startsWith('---')) {
                    return <hr key={i} className="border-border-color my-4" />;
                }
                // Bold text
                if (line.startsWith('**') && line.endsWith('**')) {
                    return <p key={i} className="font-semibold text-foreground my-1">{line.replace(/\*\*/g, '')}</p>;
                }
                // List items
                if (line.startsWith('- ') || line.startsWith('* ')) {
                    return (
                        <li key={i} className="ml-4 text-foreground/90 my-0.5 list-disc list-inside">
                            {formatInlineMarkdown(line.substring(2))}
                        </li>
                    );
                }
                // Numbered list items
                if (/^\d+\.\s/.test(line)) {
                    const match = line.match(/^(\d+)\.\s(.*)$/);
                    if (match) {
                        return (
                            <li key={i} className="ml-4 text-foreground/90 my-0.5 list-decimal list-inside">
                                {formatInlineMarkdown(match[2])}
                            </li>
                        );
                    }
                }
                // Table rows (simplified)
                if (line.startsWith('|') && line.endsWith('|')) {
                    const cells = line.split('|').filter(Boolean).map(cell => cell.trim());
                    if (cells.every(cell => cell.match(/^-+$/))) {
                        return null; // Skip separator rows
                    }
                    return (
                        <div key={i} className="grid grid-cols-3 gap-2 text-sm my-1 bg-background/30 rounded px-2 py-1">
                            {cells.map((cell, j) => (
                                <span key={j} className={j === 0 ? "font-medium text-accent-orange" : "text-foreground/80"}>
                                    {cell}
                                </span>
                            ))}
                        </div>
                    );
                }
                // Empty line
                if (line.trim() === '') {
                    return <div key={i} className="h-2"></div>;
                }
                // Regular paragraph
                return <p key={i} className="text-foreground/90 my-1 leading-relaxed">{formatInlineMarkdown(line)}</p>;
            });
    };

    // Format inline markdown (bold, code, etc.)
    const formatInlineMarkdown = (text: string) => {
        const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
        return parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>;
            }
            if (part.startsWith('`') && part.endsWith('`')) {
                return <code key={i} className="bg-accent-orange/15 text-accent-orange px-1.5 py-0.5 rounded text-sm font-mono">{part.slice(1, -1)}</code>;
            }
            return part;
        });
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Header */}
            <header className="flex-shrink-0 border-b border-border-color bg-sidebar-bg">
                <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-accent-orange to-accent-yellow rounded-xl flex items-center justify-center">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="font-semibold text-foreground">CEAT Maintenance Assistant</h1>
                            <p className="text-xs text-text-muted">AI-Powered Troubleshooting</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleNewChat}
                            className="flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-hover-bg rounded-lg transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            <span className="hidden sm:inline">New Chat</span>
                        </button>

                        <div className="hidden sm:flex items-center gap-2 px-3 py-2 bg-input-bg rounded-lg">
                            <div className="w-7 h-7 bg-accent-green rounded-full flex items-center justify-center">
                                <span className="text-xs font-medium text-white">{userName.charAt(0)}</span>
                            </div>
                            <span className="text-sm text-foreground">{userName}</span>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            <span className="hidden sm:inline">Logout</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Chat Container */}
            <main className="flex-1 overflow-hidden flex flex-col max-w-5xl mx-auto w-full">
                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto px-4 py-6">
                    <div className="space-y-6">
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`flex gap-4 animate-fade-in-up ${message.role === "user" ? "justify-end" : ""}`}
                            >
                                {message.role === "assistant" && (
                                    <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-accent-orange to-accent-yellow rounded-lg flex items-center justify-center">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                )}

                                <div className={`max-w-3xl ${message.role === "user" ? "order-first" : ""}`}>
                                    <div
                                        className={`rounded-2xl px-5 py-4 ${message.role === "user"
                                                ? "bg-user-msg-bg text-foreground rounded-tr-md"
                                                : "bg-assistant-msg-bg text-foreground rounded-tl-md"
                                            }`}
                                    >
                                        {message.role === "assistant" ? (
                                            <div className="message-content">{renderMarkdown(message.content)}</div>
                                        ) : (
                                            <p className="whitespace-pre-wrap">{message.content}</p>
                                        )}
                                    </div>
                                    <p className="text-xs text-text-muted mt-1.5 px-2">
                                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>

                                {message.role === "user" && (
                                    <div className="flex-shrink-0 w-8 h-8 bg-accent-green rounded-lg flex items-center justify-center">
                                        <span className="text-sm font-medium text-white">{userName.charAt(0)}</span>
                                    </div>
                                )}
                            </div>
                        ))}

                        {/* Typing Indicator */}
                        {isTyping && (
                            <div className="flex gap-4 animate-fade-in">
                                <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-accent-orange to-accent-yellow rounded-lg flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div className="bg-assistant-msg-bg rounded-2xl rounded-tl-md px-5 py-4">
                                    <div className="flex items-center gap-2">
                                        <span className="text-text-muted text-sm">Analyzing your query</span>
                                        <div className="flex gap-1">
                                            <div className="typing-dot"></div>
                                            <div className="typing-dot"></div>
                                            <div className="typing-dot"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>
                </div>

                {/* Suggestion Chips */}
                {messages.length <= 1 && !isTyping && (
                    <div className="flex-shrink-0 px-4 pb-2">
                        <p className="text-xs text-text-muted mb-2">Quick suggestions:</p>
                        <div className="flex flex-wrap gap-2">
                            {suggestionChips.map((chip, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleSuggestionClick(chip.query)}
                                    className="px-3 py-1.5 text-sm bg-input-bg hover:bg-hover-bg border border-border-color text-foreground rounded-full transition-colors"
                                >
                                    {chip.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Input Area */}
                <div className="flex-shrink-0 border-t border-border-color bg-sidebar-bg p-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="flex gap-3 items-end">
                            <div className="flex-1 relative">
                                <textarea
                                    ref={textareaRef}
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Describe your machine problem here..."
                                    rows={1}
                                    className="w-full px-4 py-3 pr-12 bg-input-bg border border-border-color rounded-xl text-foreground placeholder-text-muted focus:outline-none focus:border-accent-orange focus:ring-1 focus:ring-accent-orange resize-none transition-all duration-200"
                                    style={{ minHeight: "48px", maxHeight: "150px" }}
                                />
                                <button
                                    onClick={handleSend}
                                    disabled={!input.trim() || isTyping}
                                    className="absolute right-2 bottom-2 p-2 bg-gradient-to-r from-accent-orange to-amber-500 text-white rounded-lg hover:from-accent-orange hover:to-amber-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                        <p className="text-xs text-text-muted text-center mt-2">
                            Press Enter to send • Shift+Enter for new line
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
