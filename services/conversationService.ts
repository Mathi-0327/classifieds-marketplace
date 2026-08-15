import { db } from "@/lib/db";

export const conversationService = {
  async getOrCreateConversation(buyerId: string, sellerId: string, productId: string) {
    if (buyerId === sellerId) {
      throw new Error("You cannot start a conversation with yourself.");
    }

    const product = await db.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new Error("Product not found.");
    }

    let conversation = await db.conversation.findUnique({
      where: {
        buyerId_sellerId_productId: {
          buyerId,
          sellerId,
          productId,
        },
      },
      include: {
        buyer: { select: { id: true, name: true, avatar: true, email: true } },
        seller: { select: { id: true, name: true, avatar: true, email: true } },
        product: {
          select: {
            id: true,
            title: true,
            price: true,
            status: true,
            images: { take: 1, orderBy: { position: "asc" } },
          },
        },
      },
    });

    if (!conversation) {
      conversation = await db.conversation.create({
        data: {
          buyerId,
          sellerId,
          productId,
        },
        include: {
          buyer: { select: { id: true, name: true, avatar: true, email: true } },
          seller: { select: { id: true, name: true, avatar: true, email: true } },
          product: {
            select: {
              id: true,
              title: true,
              price: true,
              status: true,
              images: { take: 1, orderBy: { position: "asc" } },
            },
          },
        },
      });
    }

    return conversation;
  },

  async getUserConversations(userId: string) {
    const conversations = await db.conversation.findMany({
      where: {
        OR: [{ buyerId: userId }, { sellerId: userId }],
      },
      orderBy: { updatedAt: "desc" },
      include: {
        buyer: { select: { id: true, name: true, avatar: true, email: true } },
        seller: { select: { id: true, name: true, avatar: true, email: true } },
        product: {
          select: {
            id: true,
            title: true,
            price: true,
            status: true,
            images: { take: 1, orderBy: { position: "asc" } },
          },
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    // Compute unread count for current user for each conversation
    const detailed = await Promise.all(
      conversations.map(async (c) => {
        const unreadCount = await db.message.count({
          where: {
            conversationId: c.id,
            senderId: { not: userId },
            isRead: false,
          },
        });

        return {
          ...c,
          lastMessage: c.messages[0] || null,
          unreadCount,
        };
      })
    );

    return detailed;
  },

  async getConversationById(conversationId: string, userId: string) {
    const conversation = await db.conversation.findUnique({
      where: { id: conversationId },
      include: {
        buyer: { select: { id: true, name: true, avatar: true, email: true, phone: true } },
        seller: { select: { id: true, name: true, avatar: true, email: true, phone: true } },
        product: {
          select: {
            id: true,
            title: true,
            price: true,
            status: true,
            condition: true,
            location: true,
            images: { take: 3, orderBy: { position: "asc" } },
          },
        },
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!conversation) {
      throw new Error("Conversation not found.");
    }

    if (conversation.buyerId !== userId && conversation.sellerId !== userId) {
      throw new Error("You are not authorized to view this conversation.");
    }

    // Mark unread messages sent by the other party as read
    await db.message.updateMany({
      where: {
        conversationId,
        senderId: { not: userId },
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    return conversation;
  },
};
