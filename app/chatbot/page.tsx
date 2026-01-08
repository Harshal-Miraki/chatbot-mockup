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

interface Conversation {
    id: string;
    title: string;
    messages: Message[];
    createdAt: Date;
}

export default function ChatbotPage() {
    const router = useRouter();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [userName, setUserName] = useState("Engineer");
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Get active conversation
    const activeConversation = conversations.find(c => c.id === activeConversationId);
    const messages = activeConversation?.messages || [];

    // Scroll to bottom when messages change
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    // Load user data and initialize first conversation
    useEffect(() => {
        const userData = localStorage.getItem("user");
        if (userData) {
            const user = JSON.parse(userData);
            setUserName(user.name || "Engineer");
        }

        // Load saved conversations or create a new one
        const savedConversations = localStorage.getItem("conversations");
        if (savedConversations) {
            const parsed = JSON.parse(savedConversations);
            setConversations(parsed.map((c: Conversation) => ({
                ...c,
                createdAt: new Date(c.createdAt),
                messages: c.messages.map((m: Message) => ({ ...m, timestamp: new Date(m.timestamp) }))
            })));
            if (parsed.length > 0) {
                setActiveConversationId(parsed[0].id);
            }
        } else {
            createNewConversation();
        }
    }, []);

    // Save conversations to localStorage
    useEffect(() => {
        if (conversations.length > 0) {
            localStorage.setItem("conversations", JSON.stringify(conversations));
        }
    }, [conversations]);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + "px";
        }
    }, [input]);

    const createNewConversation = () => {
        const newConversation: Conversation = {
            id: Date.now().toString(),
            title: "New Conversation",
            messages: [{
                id: "welcome",
                role: "assistant",
                content: welcomeMessage,
                timestamp: new Date()
            }],
            createdAt: new Date()
        };
        setConversations(prev => [newConversation, ...prev]);
        setActiveConversationId(newConversation.id);
        setInput("");
    };

    const deleteConversation = (id: string) => {
        setConversations(prev => prev.filter(c => c.id !== id));
        if (activeConversationId === id) {
            const remaining = conversations.filter(c => c.id !== id);
            if (remaining.length > 0) {
                setActiveConversationId(remaining[0].id);
            } else {
                createNewConversation();
            }
        }
    };

    const handleSend = async () => {
        if (!input.trim() || isTyping || !activeConversationId) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: input.trim(),
            timestamp: new Date()
        };

        // Update conversation with user message
        setConversations(prev => prev.map(conv => {
            if (conv.id === activeConversationId) {
                // Update title based on first user message
                const newTitle = conv.messages.length <= 1
                    ? input.trim().slice(0, 40) + (input.length > 40 ? "..." : "")
                    : conv.title;
                return {
                    ...conv,
                    title: newTitle,
                    messages: [...conv.messages, userMessage]
                };
            }
            return conv;
        }));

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
        setConversations(prev => prev.map(conv => {
            if (conv.id === activeConversationId) {
                return {
                    ...conv,
                    messages: [...conv.messages, assistantMessage]
                };
            }
            return conv;
        }));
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
        localStorage.removeItem("conversations");
        router.push("/");
    };

    // Simple markdown renderer for the response
    const renderMarkdown = (content: string) => {
        return content
            .split('\n')
            .map((line, i) => {
                // Headers
                if (line.startsWith('## ')) {
                    return <h2 key={i} className="text-base font-semibold text-accent-orange mt-5 mb-2 flex items-center gap-2">{line.replace('## ', '')}</h2>;
                }
                if (line.startsWith('### ')) {
                    return <h3 key={i} className="text-sm font-semibold text-accent-yellow mt-4 mb-2">{line.replace('### ', '')}</h3>;
                }
                // Horizontal rule
                if (line.startsWith('---')) {
                    return <hr key={i} className="border-border-color/50 my-5" />;
                }
                // Bold text
                if (line.startsWith('**') && line.endsWith('**')) {
                    return <p key={i} className="font-semibold text-foreground my-1">{line.replace(/\*\*/g, '')}</p>;
                }
                // List items
                if (line.startsWith('- ') || line.startsWith('* ')) {
                    return (
                        <li key={i} className="ml-4 text-foreground/90 my-0.5 list-disc list-inside text-sm leading-relaxed">
                            {formatInlineMarkdown(line.substring(2))}
                        </li>
                    );
                }
                // Numbered list items
                if (/^\d+\.\s/.test(line)) {
                    const match = line.match(/^(\d+)\.\s(.*)$/);
                    if (match) {
                        return (
                            <li key={i} className="ml-4 text-foreground/90 my-0.5 list-decimal list-inside text-sm leading-relaxed">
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
                        <div key={i} className="grid grid-cols-3 gap-2 text-xs my-1 bg-background/40 rounded-lg px-3 py-2">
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
                return <p key={i} className="text-foreground/90 my-1 leading-relaxed text-sm">{formatInlineMarkdown(line)}</p>;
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
                return <code key={i} className="bg-accent-orange/15 text-accent-orange px-1.5 py-0.5 rounded text-xs font-mono">{part.slice(1, -1)}</code>;
            }
            return part;
        });
    };

    const formatDate = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) return "Today";
        if (days === 1) return "Yesterday";
        if (days < 7) return `${days} days ago`;
        return date.toLocaleDateString();
    };

    return (
        <div className="h-screen bg-chat-bg flex overflow-hidden">
            {/* Sidebar */}
            <aside
                className={`${sidebarOpen ? 'w-72' : 'w-0'} flex-shrink-0 bg-sidebar-bg border-r border-border-color flex flex-col transition-all duration-300 overflow-hidden`}
            >
                {/* Sidebar Header */}
                <div className="p-3 border-b border-border-color">
                    <button
                        onClick={createNewConversation}
                        className="w-full flex items-center gap-3 px-4 py-3 bg-transparent hover:bg-hover-bg border border-border-color rounded-xl text-foreground transition-all duration-200 group"
                    >
                        <svg className="w-5 h-5 text-text-muted group-hover:text-foreground transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        <span className="text-sm font-medium">New Chat</span>
                    </button>
                </div>

                {/* Conversation List */}
                <div className="flex-1 overflow-y-auto p-2">
                    <div className="space-y-1">
                        {conversations.map((conv) => (
                            <div
                                key={conv.id}
                                className={`group flex items-center gap-2 px-3 py-3 rounded-xl cursor-pointer transition-all duration-200 ${activeConversationId === conv.id
                                        ? 'bg-hover-bg'
                                        : 'hover:bg-hover-bg/50'
                                    }`}
                                onClick={() => setActiveConversationId(conv.id)}
                            >
                                <svg className="w-4 h-4 text-text-muted flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm text-foreground truncate">{conv.title}</p>
                                    <p className="text-xs text-text-muted">{formatDate(conv.createdAt)}</p>
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        deleteConversation(conv.id);
                                    }}
                                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/20 rounded-lg transition-all"
                                >
                                    <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Sidebar Footer - User Info */}
                <div className="p-3 border-t border-border-color">
                    <div className="flex items-center gap-3 px-3 py-2">
                        <div className="w-9 h-9 bg-gradient-to-br from-accent-orange to-accent-yellow rounded-full flex items-center justify-center">
                            <span className="text-sm font-semibold text-white">{userName.charAt(0)}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">{userName}</p>
                            <p className="text-xs text-text-muted">Maintenance Team</p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                            title="Logout"
                        >
                            <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Chat Area */}
            <main className="flex-1 flex flex-col min-w-0">
                {/* Header */}
                <header className="flex-shrink-0 h-14 border-b border-border-color bg-chat-bg flex items-center justify-between px-4">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="p-2 hover:bg-hover-bg rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-accent-orange to-accent-yellow rounded-lg flex items-center justify-center">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                            <span className="font-semibold text-foreground">CEAT Maintenance AI</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-accent-green flex items-center gap-1">
                            <span className="w-2 h-2 bg-accent-green rounded-full animate-pulse"></span>
                            Online
                        </span>
                    </div>
                </header>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto">
                    <div className="max-w-3xl mx-auto px-4 py-6">
                        <div className="space-y-6">
                            {messages.map((message, index) => (
                                <div
                                    key={message.id}
                                    className={`flex gap-4 animate-fade-in-up`}
                                    style={{ animationDelay: `${index * 0.05}s` }}
                                >
                                    {/* Avatar */}
                                    <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${message.role === "assistant"
                                            ? "bg-gradient-to-br from-accent-orange to-accent-yellow"
                                            : "bg-accent-green"
                                        }`}>
                                        {message.role === "assistant" ? (
                                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                            </svg>
                                        ) : (
                                            <span className="text-sm font-medium text-white">{userName.charAt(0)}</span>
                                        )}
                                    </div>

                                    {/* Message Content */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-sm font-medium text-foreground">
                                                {message.role === "assistant" ? "CEAT Assistant" : userName}
                                            </span>
                                            <span className="text-xs text-text-muted">
                                                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                        <div className={`prose prose-invert max-w-none ${message.role === "assistant" ? "text-foreground/90" : "text-foreground"
                                            }`}>
                                            {message.role === "assistant" ? (
                                                <div className="message-content">{renderMarkdown(message.content)}</div>
                                            ) : (
                                                <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                                            )}
                                        </div>
                                    </div>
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
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-sm font-medium text-foreground">CEAT Assistant</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-text-muted">
                                            <div className="flex gap-1">
                                                <div className="typing-dot"></div>
                                                <div className="typing-dot"></div>
                                                <div className="typing-dot"></div>
                                            </div>
                                            <span className="text-sm">Analyzing your query...</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>
                    </div>
                </div>

                {/* Suggestion Chips - Only show for new conversations */}
                {messages.length <= 1 && !isTyping && (
                    <div className="flex-shrink-0 max-w-3xl mx-auto w-full px-4 pb-2">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {suggestionChips.slice(0, 4).map((chip, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleSuggestionClick(chip.query)}
                                    className="px-4 py-3 text-sm bg-sidebar-bg hover:bg-hover-bg border border-border-color text-foreground rounded-xl transition-all duration-200 text-left hover:border-accent-orange/50"
                                >
                                    <span className="block text-xs text-text-muted mb-1">Ask about</span>
                                    <span className="font-medium">{chip.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Input Area */}
                <div className="flex-shrink-0 border-t border-border-color bg-chat-bg p-4">
                    <div className="max-w-3xl mx-auto">
                        <div className="relative bg-sidebar-bg border border-border-color rounded-2xl focus-within:border-accent-orange/50 transition-colors">
                            <textarea
                                ref={textareaRef}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Describe your machine problem..."
                                rows={1}
                                className="w-full px-4 py-4 pr-14 bg-transparent text-foreground placeholder-text-muted focus:outline-none resize-none text-sm"
                                style={{ minHeight: "56px", maxHeight: "200px" }}
                            />
                            <div className="absolute right-2 bottom-2 flex items-center gap-2">
                                <button
                                    onClick={handleSend}
                                    disabled={!input.trim() || isTyping}
                                    className="p-2.5 bg-accent-orange hover:bg-accent-orange/90 text-white rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                        <p className="text-xs text-text-muted text-center mt-3">
                            CEAT Maintenance AI provides troubleshooting guidance. Always follow safety procedures.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
