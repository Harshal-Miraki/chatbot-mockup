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

    const activeConversation = conversations.find(c => c.id === activeConversationId);
    const messages = activeConversation?.messages || [];

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    useEffect(() => {
        const userData = localStorage.getItem("user");
        if (userData) {
            const user = JSON.parse(userData);
            setUserName(user.name || "Engineer");
        }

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

    useEffect(() => {
        if (conversations.length > 0) {
            localStorage.setItem("conversations", JSON.stringify(conversations));
        }
    }, [conversations]);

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

        setConversations(prev => prev.map(conv => {
            if (conv.id === activeConversationId) {
                const newTitle = conv.messages.length <= 1
                    ? input.trim().slice(0, 35) + (input.length > 35 ? "..." : "")
                    : conv.title;
                return { ...conv, title: newTitle, messages: [...conv.messages, userMessage] };
            }
            return conv;
        }));

        setInput("");
        setIsTyping(true);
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
                return { ...conv, messages: [...conv.messages, assistantMessage] };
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

    const renderMarkdown = (content: string) => {
        return content.split('\n').map((line, i) => {
            if (line.startsWith('## ')) {
                return <h2 key={i} className="text-sm font-semibold text-ceat-orange mt-4 mb-2">{line.replace('## ', '')}</h2>;
            }
            if (line.startsWith('### ')) {
                return <h3 key={i} className="text-sm font-medium text-ceat-blue-light mt-3 mb-1.5">{line.replace('### ', '')}</h3>;
            }
            if (line.startsWith('---')) {
                return <hr key={i} className="border-border-color my-4" />;
            }
            if (line.startsWith('- ') || line.startsWith('* ')) {
                return <li key={i} className="ml-4 text-foreground/85 my-0.5 list-disc list-inside text-sm leading-relaxed">{formatInlineMarkdown(line.substring(2))}</li>;
            }
            if (/^\d+\.\s/.test(line)) {
                const match = line.match(/^(\d+)\.\s(.*)$/);
                if (match) return <li key={i} className="ml-4 text-foreground/85 my-0.5 list-decimal list-inside text-sm leading-relaxed">{formatInlineMarkdown(match[2])}</li>;
            }
            if (line.startsWith('|') && line.endsWith('|')) {
                const cells = line.split('|').filter(Boolean).map(cell => cell.trim());
                if (cells.every(cell => cell.match(/^-+$/))) return null;
                return (
                    <div key={i} className="grid grid-cols-3 gap-2 text-xs my-1 bg-ceat-blue/8 rounded-lg px-3 py-2">
                        {cells.map((cell, j) => <span key={j} className={j === 0 ? "font-medium text-ceat-orange" : "text-foreground/70"}>{cell}</span>)}
                    </div>
                );
            }
            if (line.trim() === '') return <div key={i} className="h-1.5"></div>;
            return <p key={i} className="text-foreground/85 my-0.5 leading-relaxed text-sm">{formatInlineMarkdown(line)}</p>;
        });
    };

    const formatInlineMarkdown = (text: string) => {
        const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
        return parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) return <strong key={i} className="font-medium text-foreground">{part.slice(2, -2)}</strong>;
            if (part.startsWith('`') && part.endsWith('`')) return <code key={i} className="bg-ceat-orange/10 text-ceat-orange-light px-1 py-0.5 rounded text-xs font-mono">{part.slice(1, -1)}</code>;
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
        <div className="h-screen bg-background flex overflow-hidden">
            {/* Sidebar */}
            <aside className={`${sidebarOpen ? 'w-64' : 'w-0'} flex-shrink-0 bg-sidebar-bg flex flex-col transition-all duration-300 overflow-hidden`}>
                <div className="p-3">
                    <button
                        onClick={createNewConversation}
                        className="w-full flex items-center gap-2 px-3 py-2.5 bg-ceat-blue/15 hover:bg-ceat-blue/25 rounded-lg text-foreground transition-colors"
                    >
                        <svg className="w-4 h-4 text-ceat-blue-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        <span className="text-sm">New Chat</span>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-2">
                    {conversations.map((conv) => (
                        <div
                            key={conv.id}
                            className={`group flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer transition-colors mb-0.5 ${activeConversationId === conv.id ? 'bg-ceat-blue/20' : 'hover:bg-hover-bg'
                                }`}
                            onClick={() => setActiveConversationId(conv.id)}
                        >
                            <svg className="w-4 h-4 text-text-muted flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm text-foreground/90 truncate">{conv.title}</p>
                                <p className="text-xs text-text-muted">{formatDate(conv.createdAt)}</p>
                            </div>
                            <button
                                onClick={(e) => { e.stopPropagation(); deleteConversation(conv.id); }}
                                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-ceat-orange/15 rounded transition-all"
                            >
                                <svg className="w-3.5 h-3.5 text-ceat-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        </div>
                    ))}
                </div>

                <div className="p-3 border-t border-border-color">
                    <div className="flex items-center gap-2 px-2 py-1.5">
                        <div className="w-8 h-8 bg-ceat-blue/30 rounded-full flex items-center justify-center">
                            <span className="text-xs font-medium text-foreground">{userName.charAt(0)}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">{userName}</p>
                        </div>
                        <button onClick={handleLogout} className="p-1.5 hover:bg-ceat-orange/15 rounded-lg transition-colors" title="Logout">
                            <svg className="w-4 h-4 text-ceat-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main */}
            <main className="flex-1 flex flex-col min-w-0 bg-chat-bg">
                {/* Header */}
                <header className="h-12 flex items-center justify-between px-4 bg-sidebar-bg/50">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 hover:bg-hover-bg rounded-lg transition-colors">
                            <svg className="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                        <span className="text-sm font-medium text-foreground">Maintenance AI</span>
                    </div>
                    <span className="text-xs text-accent-green flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-accent-green rounded-full animate-pulse"></span>
                        Online
                    </span>
                </header>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto">
                    <div className="max-w-2xl mx-auto px-4 py-6">
                        {messages.map((message, index) => (
                            <div key={message.id} className="flex gap-3 mb-5 animate-fade-in-up" style={{ animationDelay: `${index * 0.03}s` }}>
                                <div className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center ${message.role === "assistant" ? "bg-ceat-blue/25" : "bg-ceat-orange/25"}`}>
                                    {message.role === "assistant" ? (
                                        <svg className="w-4 h-4 text-ceat-blue-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                    ) : (
                                        <span className="text-xs font-medium text-ceat-orange">{userName.charAt(0)}</span>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs font-medium text-foreground/80">{message.role === "assistant" ? "Assistant" : userName}</span>
                                        <span className="text-xs text-text-muted">{message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    {message.role === "assistant" ? (
                                        <div className="message-content">{renderMarkdown(message.content)}</div>
                                    ) : (
                                        <p className="text-sm text-foreground leading-relaxed">{message.content}</p>
                                    )}
                                </div>
                            </div>
                        ))}

                        {isTyping && (
                            <div className="flex gap-3 mb-5 animate-fade-in">
                                <div className="w-7 h-7 rounded-lg bg-ceat-blue/25 flex items-center justify-center">
                                    <svg className="w-4 h-4 text-ceat-blue-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div className="flex items-center gap-2 text-text-muted">
                                    <div className="flex gap-1">
                                        <div className="typing-dot"></div>
                                        <div className="typing-dot"></div>
                                        <div className="typing-dot"></div>
                                    </div>
                                    <span className="text-sm">Thinking...</span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                </div>

                {/* Suggestions */}
                {messages.length <= 1 && !isTyping && (
                    <div className="max-w-2xl mx-auto w-full px-4 pb-3">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {suggestionChips.slice(0, 4).map((chip, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleSuggestionClick(chip.query)}
                                    className="px-3 py-2.5 text-left bg-sidebar-bg hover:bg-hover-bg rounded-xl transition-colors"
                                >
                                    <span className="block text-[10px] text-text-muted mb-0.5">Ask about</span>
                                    <span className="text-xs font-medium text-foreground">{chip.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Input */}
                <div className="p-4 bg-sidebar-bg/30">
                    <div className="max-w-2xl mx-auto">
                        <div className="relative bg-sidebar-bg rounded-xl">
                            <textarea
                                ref={textareaRef}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Describe your machine problem..."
                                rows={1}
                                className="w-full px-4 py-3 pr-12 bg-transparent text-foreground placeholder-text-muted focus:outline-none resize-none text-sm"
                                style={{ minHeight: "48px", maxHeight: "200px" }}
                            />
                            <button
                                onClick={handleSend}
                                disabled={!input.trim() || isTyping}
                                className="absolute right-2 bottom-2 p-2 bg-ceat-orange hover:bg-ceat-orange-light text-white rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
                                </svg>
                            </button>
                        </div>
                        <p className="text-[10px] text-text-muted text-center mt-2">Press Enter to send • Shift+Enter for new line</p>
                    </div>
                </div>
            </main>
        </div>
    );
}
