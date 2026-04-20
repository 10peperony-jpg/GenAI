"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Hexagon, Send, Plus, Terminal } from "lucide-react";
import { initiateAndRespondToAIChat, InitiateAndRespondToAIChatInput } from "@/ai/flows/initiate-and-respond-to-ai-chat";
import { accessPreviousChatConversations } from "@/ai/flows/access-previous-chat-conversations";
import { auth, db } from "@/lib/firebase";
import { doc, collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, updateDoc, arrayUnion } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

type Message = {
  role: 'user' | 'model';
  content: string;
};

export default function ChatPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [chats, setChats] = useState<any[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!auth.currentUser) return;
    const userId = auth.currentUser.uid;
    const q = query(collection(db, "users", userId, "chats"), orderBy("createdAt", "desc"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chatList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setChats(chatList);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const startNewChat = () => {
    setMessages([]);
    setActiveChatId(null);
  };

  const loadChat = (chat: any) => {
    setActiveChatId(chat.id);
    setMessages(chat.messages || []);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      const response = await initiateAndRespondToAIChat({
        message: input,
        chatHistory: messages
      });

      const aiMessage: Message = { role: 'model', content: response.response };
      const finalMessages = [...updatedMessages, aiMessage];
      setMessages(finalMessages);

      if (auth.currentUser) {
        const userId = auth.currentUser.uid;
        if (activeChatId) {
          await updateDoc(doc(db, "users", userId, "chats", activeChatId), {
            messages: finalMessages,
            updatedAt: serverTimestamp()
          });
        } else {
          const docRef = await addDoc(collection(db, "users", userId, "chats"), {
            title: input.slice(0, 30) + (input.length > 30 ? "..." : ""),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            messages: finalMessages
          });
          setActiveChatId(docRef.id);
        }
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Chat Error", description: "The neural link encountered an error." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col md:flex-row gap-6">
      {/* Sidebar: Chat History */}
      <div className="w-full md:w-64 glass p-4 flex flex-col h-[200px] md:h-full">
        <Button 
          onClick={startNewChat}
          className="w-full mb-4 bg-galactic-cyan/10 border border-galactic-cyan/30 text-galactic-cyan hover:bg-galactic-cyan/20 font-headline text-xs tracking-widest h-10"
        >
          <Plus className="w-4 h-4 mr-2" />
          NEW SESSION
        </Button>
        <ScrollArea className="flex-1">
          <div className="space-y-2">
            {chats.map((chat) => (
              <button
                key={chat.id}
                onClick={() => loadChat(chat)}
                className={`w-full text-left p-3 rounded-lg border transition-all text-xs font-body truncate
                  ${activeChatId === chat.id 
                    ? "bg-galactic-cyan/20 border-galactic-cyan text-white" 
                    : "bg-white/5 border-transparent text-white/60 hover:border-white/20 hover:text-white"
                  }`}
              >
                {chat.title || "Untitled Session"}
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Main Chat Interface */}
      <div className="flex-1 glass flex flex-col min-h-0">
        <header className="p-4 border-b border-galactic-cyan/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-galactic-cyan/10 flex items-center justify-center border border-galactic-cyan/30">
              <Terminal className="w-5 h-5 text-galactic-cyan" />
            </div>
            <div>
              <h2 className="font-headline text-sm neon-text-cyan tracking-wider">NEURAL LINK</h2>
              <p className="font-body text-[10px] text-white/40 uppercase tracking-tighter">Encrypted Connection Established</p>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center opacity-40 text-center px-12 space-y-4">
              <Hexagon className="w-16 h-16 text-galactic-cyan animate-pulse" />
              <p className="font-headline text-xs tracking-[0.2em] text-galactic-cyan">SYSTEM STANDBY. AWAITING INPUT...</p>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
              <div className={`max-w-[80%] flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <Avatar className={`h-8 w-8 shrink-0 ${msg.role === 'user' ? 'border-galactic-violet' : 'border-galactic-cyan'} border`}>
                  <AvatarFallback className={msg.role === 'user' ? 'bg-galactic-violet/20 text-galactic-violet' : 'bg-galactic-cyan/20 text-galactic-cyan'}>
                    {msg.role === 'user' ? 'U' : 'AI'}
                  </AvatarFallback>
                </Avatar>
                <div className={`p-4 rounded-2xl font-body text-base leading-relaxed
                  ${msg.role === 'user' 
                    ? "bg-galactic-violet text-white shadow-lg shadow-galactic-violet/20" 
                    : "glass-dark border-galactic-cyan/20 text-white/90"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="glass-dark p-4 rounded-2xl flex items-center gap-2">
                <span className="w-2 h-2 bg-galactic-cyan rounded-full animate-bounce delay-0" />
                <span className="w-2 h-2 bg-galactic-cyan rounded-full animate-bounce delay-150" />
                <span className="w-2 h-2 bg-galactic-cyan rounded-full animate-bounce delay-300" />
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>

        <div className="p-6 border-t border-galactic-cyan/10">
          <form onSubmit={handleSend} className="relative">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Query the nexus..."
              className="w-full bg-white/5 border-galactic-cyan/20 focus:border-galactic-cyan focus:ring-galactic-cyan/50 text-white font-body h-14 pl-6 pr-16 rounded-xl"
            />
            <Button 
              type="submit" 
              disabled={!input.trim() || isLoading}
              className="absolute right-2 top-2 h-10 w-10 bg-galactic-cyan text-galactic-space hover:bg-white neon-border-cyan rounded-lg p-0"
            >
              <Send className="w-5 h-5" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
