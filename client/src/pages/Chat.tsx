import { trpc } from "@/lib/trpc";
import {
  ArrowLeft,
  Brain,
  Loader2,
  Mic,
  MicOff,
  Send,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "wouter";
import { Streamdown } from "streamdown";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  createdAt: Date;
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-sm flex items-center justify-center flex-shrink-0 ${
          isUser
            ? "bg-secondary/60 border border-border"
            : "bg-primary/10 border border-primary/30"
        }`}
      >
        {isUser ? (
          <div className="font-display text-xs text-foreground">U</div>
        ) : (
          <Zap className="w-3.5 h-3.5 text-primary" fill="currentColor" />
        )}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[75%] rounded-lg px-4 py-3 ${
          isUser
            ? "bg-secondary/60 border border-border/60 rounded-tr-sm"
            : "bg-primary/5 border border-primary/20 rounded-tl-sm"
        }`}
      >
        {isUser ? (
          <p className="font-condensed text-sm text-foreground leading-relaxed tracking-wide">
            {message.content}
          </p>
        ) : (
          <div className="font-condensed text-sm text-foreground leading-relaxed tracking-wide prose prose-invert prose-sm max-w-none">
            <Streamdown>{message.content}</Streamdown>
          </div>
        )}
        <div className="font-condensed text-xs text-muted-foreground/50 mt-1 tracking-wider">
          {new Date(message.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
      </div>
    </div>
  );
}

const SUGGESTED_PROMPTS = [
  "How do I stay motivated when I miss a workout?",
  "Can you explain the progressive overload in my plan?",
  "What should I eat before my morning workout?",
  "I'm feeling stressed — what breathing exercise should I do?",
  "How can I improve my sleep quality?",
  "What's the best way to track my progress?",
];

export default function Chat() {
  const params = useParams<{ planId: string }>();
  const planId = params.planId ? parseInt(params.planId) : undefined;
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [localMessages, setLocalMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { data: history, isLoading: historyLoading } = (trpc as any).chat.getHistory.useQuery(
    { planId },
    { refetchOnWindowFocus: false }
  );

  const sendMessage = (trpc as any).chat.send.useMutation({
    onSuccess: (data: { message: string }) => {
      const aiMsg: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: data.message,
        createdAt: new Date(),
      };
      setLocalMessages((prev) => [...prev, aiMsg]);
    },
  });

  // Merge server history with local messages
  const allMessages: Message[] = [
    ...(history || []),
    ...localMessages.filter(
      (lm) => !(history || []).some((hm: Message) => hm.content === lm.content && Math.abs(new Date(hm.createdAt).getTime() - new Date(lm.createdAt).getTime()) < 5000)
    ),
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [allMessages]);

  // Voice input setup
  useEffect(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SR) {
      const recognition = new SR() as any;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev) => prev + (prev ? " " : "") + transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
    }
  }, []);

  const toggleVoice = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || sendMessage.isPending) return;

    const userMsg: Message = {
      id: Date.now(),
      role: "user",
      content: trimmed,
      createdAt: new Date(),
    };
    setLocalMessages((prev) => [...prev, userMsg]);
    setInput("");

    sendMessage.mutate({ message: trimmed, planId });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestedPrompt = (prompt: string) => {
    setInput(prompt);
    inputRef.current?.focus();
  };

  return (
    <div className="h-screen bg-background text-foreground flex flex-col">
      {/* Background */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_40%_40%_at_70%_30%,oklch(0.78_0.12_75/0.04)_0%,transparent_60%)] pointer-events-none" />

      {/* Header */}
      <div className="border-b border-border/40 bg-background/90 backdrop-blur-md z-10 flex-shrink-0">
        <div className="container py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {planId ? (
              <Link href={`/dashboard/plan/${planId}`}>
                <button className="flex items-center gap-2 font-condensed text-xs tracking-wider uppercase text-muted-foreground hover:text-foreground transition-colors">
                  <ArrowLeft className="w-4 h-4" />
                  Plan
                </button>
              </Link>
            ) : (
              <Link href="/dashboard">
                <button className="flex items-center gap-2 font-condensed text-xs tracking-wider uppercase text-muted-foreground hover:text-foreground transition-colors">
                  <ArrowLeft className="w-4 h-4" />
                  Dashboard
                </button>
              </Link>
            )}
          </div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-sm bg-primary/10 border border-primary/30 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-primary" fill="currentColor" />
            </div>
            <div>
              <div className="font-display text-sm tracking-widest">VITALFORGE AI</div>
              <div className="font-condensed text-xs text-primary tracking-wider">Your Wellness Coach</div>
            </div>
          </div>
          <div className="w-16" />
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto relative z-10">
        <div className="container max-w-3xl py-6 space-y-4">
          {/* Welcome message */}
          {allMessages.length === 0 && !historyLoading && (
            <div className="text-center py-12 space-y-6">
              <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto">
                <Brain className="w-7 h-7 text-primary" />
              </div>
              <div>
                <h2 className="font-display text-3xl text-chiaroscuro mb-2">YOUR AI COACH</h2>
                <p className="font-condensed text-muted-foreground tracking-wide max-w-md mx-auto">
                  Ask me anything about your wellness plan, fitness techniques, nutrition advice, or mental health strategies.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 max-w-lg mx-auto">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSuggestedPrompt(prompt)}
                    className="text-left p-3 rounded-sm border border-border/60 bg-secondary/20 hover:border-primary/40 hover:bg-primary/5 transition-all"
                  >
                    <p className="font-condensed text-xs text-foreground/70 tracking-wide leading-relaxed">{prompt}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {historyLoading && (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 text-primary animate-spin" />
            </div>
          )}

          {allMessages.map((msg) => (
            <MessageBubble key={`${msg.role}-${msg.id}`} message={msg} />
          ))}

          {/* Typing indicator */}
          {sendMessage.isPending && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-sm bg-primary/10 border border-primary/30 flex items-center justify-center flex-shrink-0">
                <Zap className="w-3.5 h-3.5 text-primary" fill="currentColor" />
              </div>
              <div className="bg-primary/5 border border-primary/20 rounded-lg rounded-tl-sm px-4 py-3">
                <div className="flex gap-1 items-center h-5">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      <div className="border-t border-border/40 bg-background/90 backdrop-blur-md z-10 flex-shrink-0">
        <div className="container max-w-3xl py-4">
          <div className="flex gap-3 items-end">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask your wellness coach anything..."
                rows={1}
                className="w-full px-4 py-3 pr-12 rounded-sm bg-secondary/50 border border-border text-foreground font-condensed text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all resize-none"
                style={{ minHeight: "48px", maxHeight: "160px" }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = "auto";
                  target.style.height = Math.min(target.scrollHeight, 160) + "px";
                }}
              />
              {/* Voice button inside input */}
              {recognitionRef.current && (
                <button
                  onClick={toggleVoice}
                  className={`absolute right-3 bottom-3 w-6 h-6 flex items-center justify-center rounded-sm transition-all ${
                    isListening ? "text-destructive animate-pulse" : "text-muted-foreground hover:text-primary"
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}
            </div>
            <button
              onClick={handleSend}
              disabled={!input.trim() || sendMessage.isPending}
              className="w-12 h-12 rounded-sm btn-gold flex items-center justify-center flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sendMessage.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>
          <p className="font-condensed text-xs text-muted-foreground/50 mt-2 tracking-wider text-center">
            Press Enter to send · Shift+Enter for new line · Not medical advice
          </p>
        </div>
      </div>
    </div>
  );
}
