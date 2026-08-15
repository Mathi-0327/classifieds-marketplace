"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { ConversationWithDetails } from "@/types";

export function useConversations() {
  const { data: session } = useSession();
  const [conversations, setConversations] = useState<ConversationWithDetails[]>([]);
  const [loading, setLoading] = useState(false);
  const [unreadTotal, setUnreadTotal] = useState(0);

  const fetchConversations = useCallback(async () => {
    if (!session?.user) return;
    try {
      setLoading(true);
      const res = await fetch("/api/conversations");
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setConversations(json.data);
        const total = json.data.reduce((sum: number, c: any) => sum + (c.unreadCount || 0), 0);
        setUnreadTotal(total);
      }
    } catch (err) {
      console.error("Failed to fetch conversations", err);
    } finally {
      setLoading(false);
    }
  }, [session?.user]);

  useEffect(() => {
    fetchConversations();
    // Poll every 15 seconds when authenticated
    const interval = setInterval(fetchConversations, 15000);
    return () => clearInterval(interval);
  }, [fetchConversations]);

  return {
    conversations,
    unreadTotal,
    loading,
    refresh: fetchConversations,
  };
}
