'use client';

import { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Send, MoreVertical, Phone, Video, ChevronLeft, MessageSquare, X } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { messageService, listingService } from '@/services/api';
import { toast } from 'sonner';

export const dynamic = 'force-dynamic';

type Message = {
  id: string;
  sender_id: string;
  receiver_id: string;
  message: string;
  created_at: string;
  is_read?: number;
};

type Conversation = {
  id: string; // This will be the other user's ID
  user: {
    id: string;
    name: string;
    avatar?: string;
    online?: boolean;
  };
  lastMessage: string;
  timestamp: string;
  unread: number;
};

export default function MessagesPage() {
  const searchParams = useSearchParams();
  const { user } = useAuthStore();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [taggedProduct, setTaggedProduct] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const getProductImage = (product: any) => {
    if (product.images) {
        try {
            const parsed = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
            if (Array.isArray(parsed) && parsed.length > 0) return parsed[0];
        } catch (e) {}
    }
    return product.image || product.imageUrl || '/placeholder-image.jpg';
  };

  // Fetch conversations
  const fetchConversations = async () => {
    if (!user?.id) return;
    try {
      const data = await messageService.getConversations(user.id);
      // Map backend data to frontend structure
      if (Array.isArray(data)) {
        const formattedConversations: Conversation[] = data.map((item: any) => ({
            id: item.user_id,
            user: {
            id: item.user_id,
            name: item.user_name || 'Unknown User',
            avatar: item.user_avatar,
            online: false // No online status from backend yet
            },
            lastMessage: item.last_message || '',
            timestamp: item.timestamp,
            unread: parseInt(item.unread) || 0
        }));
        setConversations(formattedConversations);
      }
    } catch (error) {
      console.error('Failed to fetch conversations', error);
    }
  };

  useEffect(() => {
    fetchConversations();
    // Poll for new conversations every 10 seconds
    const interval = setInterval(fetchConversations, 10000);
    return () => clearInterval(interval);
  }, [user?.id]);

  // Handle URL params for starting a new conversation
  useEffect(() => {
    const sellerId = searchParams.get('seller');
    const listingId = searchParams.get('listing');

    const init = async () => {
        if (listingId && !taggedProduct) {
            try {
                const product = await listingService.getById(listingId);
                setTaggedProduct(product);
            } catch (e) {
                console.error("Failed to fetch listing for tagging", e);
            }
        }
    };
    init();

    if (sellerId && user?.id) {
       // Allow messaging self for testing? No, but let's be robust.
       if (sellerId == user.id) {
           console.warn("Attempting to message self");
           // For testing purposes, we might want to allow it, or show a toast.
           // toast.error("You cannot message yourself");
           // return; 
       }
 
       // Check if conversation exists
       const existing = conversations.find(c => c.id == sellerId);
       if (existing) {
         setActiveId(existing.id);
       } else {
         // Create temporary new conversation
         const newConv: Conversation = {
           id: sellerId,
           user: { id: sellerId, name: 'Seller', online: false }, // Placeholder name
           lastMessage: '',
           timestamp: new Date().toISOString(),
           unread: 0,
         };
         setConversations(prev => {
            if (prev.some(c => c.id == sellerId)) return prev;
            return [newConv, ...prev];
         });
         setActiveId(sellerId);
       }
     } else if (conversations.length > 0 && !activeId) {
         // Optional: Select first conversation by default on desktop
     }
   }, [searchParams, conversations, user?.id]);

  // Fetch messages when active conversation changes
  useEffect(() => {
    const fetchMessages = async () => {
      if (!user?.id || !activeId) return;
      setIsLoading(true);
      try {
        const data = await messageService.getMessages(user.id, activeId);
        if (Array.isArray(data)) {
            setMessages(data);
        }
        
        // Mark as read locally
        setConversations(prev => prev.map(c => 
          c.id === activeId ? { ...c, unread: 0 } : c
        ));
      } catch (error) {
        console.error('Failed to fetch messages', error);
        toast.error('Failed to load messages');
      } finally {
        setIsLoading(false);
      }
    };

    if (activeId) {
      fetchMessages();
      // Poll for new messages in active conversation every 5 seconds
      const interval = setInterval(fetchMessages, 5000);
      return () => clearInterval(interval);
    }
  }, [activeId, user?.id]);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const activeConversation = conversations.find(c => c.id == activeId);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newMessage.trim() && !taggedProduct) || !activeId || !user?.id) return;

    let finalMessage = newMessage;
    if (taggedProduct) {
        const productLink = `${window.location.origin}/marketplace/${taggedProduct.id}`;
        finalMessage = `[Inquiring about: ${taggedProduct.name}](${productLink})\n\n${newMessage}`;
        setTaggedProduct(null); // Clear tag after sending
    }

    const tempMessage: Message = {
      id: 'temp-' + Date.now(),
      sender_id: user.id,
      receiver_id: activeId,
      message: finalMessage,
      created_at: new Date().toISOString(),
      is_read: 0
    };

    // Optimistic update
    setMessages(prev => [...prev, tempMessage]);
    setNewMessage('');
    
    // Update conversation list optimistic
    setConversations(prev => {
        const updated = prev.map(c => {
            if (c.id == activeId) {
                return { ...c, lastMessage: tempMessage.message, timestamp: tempMessage.created_at };
            }
            return c;
        });
        // Move to top
        const active = updated.find(c => c.id == activeId);
        const others = updated.filter(c => c.id != activeId);
        return active ? [active, ...others] : updated;
    });

    try {
      await messageService.sendMessage({
        sender_id: user.id,
        receiver_id: activeId,
        message: tempMessage.message,
      });
      // Refresh messages to get the real ID and timestamp
      const data = await messageService.getMessages(user.id, activeId);
      if (Array.isArray(data)) {
        setMessages(data);
      }
    } catch (error) {
      console.error('Failed to send message', error);
      toast.error('Failed to send message');
      // Revert optimistic update (simplified, ideally we remove the temp message)
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
      {/* Sidebar List */}
      <div className={`${activeId ? 'hidden md:flex' : 'flex'} w-full md:w-1/3 border-r border-gray-200 flex-col`}>
        <div className="p-4 border-b border-gray-200">
          <h2 className="font-bold text-lg mb-4">Messages</h2>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
            <Input placeholder="Search messages..." className="pl-9 bg-gray-50 border-gray-200" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
                No messages yet.
            </div>
          ) : (
            conversations.map((conv) => (
                <div 
                key={conv.id} 
                onClick={() => setActiveId(conv.id)}
                className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors ${activeId == conv.id ? 'bg-blue-50/50 border-l-4 border-l-blue-500' : 'border-l-4 border-l-transparent'}`}
                >
                <div className="flex justify-between items-start mb-1">
                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm font-bold overflow-hidden">
                                {conv.user.avatar ? (
                                    <img src={conv.user.avatar} alt={conv.user.name} className="w-full h-full object-cover" />
                                ) : (
                                    conv.user.name.charAt(0)
                                )}
                            </div>
                            {conv.user.online && (
                                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white"></div>
                            )}
                        </div>
                        <span className={`font-medium ${conv.unread > 0 ? 'text-black' : 'text-gray-700'}`}>
                            {conv.user.name}
                        </span>
                    </div>
                    <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                        {new Date(conv.timestamp).toLocaleDateString()}
                    </span>
                </div>
                <div className="flex justify-between items-center pl-10">
                    <p className={`text-sm truncate w-full ${conv.unread > 0 ? 'font-semibold text-gray-900' : 'text-gray-500'}`}>
                        {conv.lastMessage}
                    </p>
                    {conv.unread > 0 && (
                        <span className="ml-2 bg-blue-600 text-white text-[10px] px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center">
                            {conv.unread}
                        </span>
                    )}
                </div>
                </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      {activeId ? (
        <div className={`${activeId ? 'flex' : 'hidden md:flex'} w-full md:w-2/3 flex-col bg-gray-50/30`}>
          {/* Header */}
          <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-white">
            <div className="flex items-center gap-3">
               <Button variant="ghost" size="icon" className="md:hidden -ml-2" onClick={() => setActiveId(null)}>
                 <ChevronLeft className="w-5 h-5" />
               </Button>
               <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                  {activeConversation?.user.name.charAt(0)}
               </div>
               <div>
                 <h3 className="font-bold text-gray-900">{activeConversation?.user.name}</h3>
                 {activeConversation?.user.online && <p className="text-xs text-green-600 flex items-center gap-1">● Online</p>}
               </div>
            </div>
            <div className="flex items-center gap-2">
               <Button variant="ghost" size="icon">
                 <Phone className="w-5 h-5 text-gray-500" />
               </Button>
               <Button variant="ghost" size="icon">
                 <Video className="w-5 h-5 text-gray-500" />
               </Button>
               <Button variant="ghost" size="icon">
                 <MoreVertical className="w-5 h-5 text-gray-500" />
               </Button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {isLoading && messages.length === 0 ? (
                <div className="text-center text-gray-400 mt-10">Loading messages...</div>
            ) : (
                messages.map((msg) => {
                    const isMe = msg.sender_id == user?.id; // Use loose equality for string/number mismatch
                    return (
                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                                isMe ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none'
                            }`}>
                                <p>{msg.message}</p>
                                <p className={`text-[10px] mt-1 ${isMe ? 'text-blue-100' : 'text-gray-400'}`}>
                                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        </div>
                    );
                })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Tagged Product Preview */}
          {taggedProduct && (
            <div className="px-4 pt-2 bg-white">
              <div className="flex items-center justify-between p-2 bg-blue-50 border border-blue-100 rounded-lg">
                <div className="flex items-center gap-3">
                   {taggedProduct && (
                     <img src={getProductImage(taggedProduct)} alt={taggedProduct.name} className="w-10 h-10 object-cover rounded" />
                   )}
                   <div>
                     <p className="text-xs text-blue-600 font-semibold uppercase">Inquiring about</p>
                     <p className="text-sm font-medium text-gray-900 line-clamp-1">{taggedProduct.name}</p>
                   </div>
                </div>
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="sm" 
                  className="h-6 w-6 p-0 hover:bg-blue-100 rounded-full"
                  onClick={() => setTaggedProduct(null)}
                >
                  <X className="w-4 h-4 text-blue-500" />
                </Button>
              </div>
            </div>
          )}

          {/* Input */}
          <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-200">
            <div className="flex items-center gap-2">
              <Input 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..." 
                className="flex-1 bg-gray-50 border-gray-200 focus-visible:ring-blue-500"
              />
              <Button type="submit" size="icon" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={!newMessage.trim() && !taggedProduct}>
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </form>
        </div>
      ) : (
        <div className="hidden md:flex w-2/3 flex-col items-center justify-center bg-gray-50/30 text-gray-500">
            <MessageSquare className="w-16 h-16 mb-4 text-gray-300" />
            <p className="text-lg">Select a conversation to start messaging</p>
        </div>
      )}
    </div>
  );
}
