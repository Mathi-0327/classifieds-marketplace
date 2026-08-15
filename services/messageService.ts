import { db } from "@/lib/db";
import { conversationService } from "./conversationService";

export const messageService = {
  async sendMessage(
    senderId: string,
    data: {
      conversationId?: string;
      productId?: string;
      receiverId?: string;
      content: string;
    }
  ) {
    if (!data.content || !data.content.trim()) {
      throw new Error("Message content cannot be empty.");
    }

    let conversationId = data.conversationId;

    // If conversationId is not provided, find or create one
    if (!conversationId) {
      if (!data.productId || !data.receiverId) {
        throw new Error("Product ID and Receiver ID are required to start a conversation.");
      }

      if (senderId === data.receiverId) {
        throw new Error("You cannot send messages to yourself.");
      }

      const conversation = await conversationService.getOrCreateConversation(
        senderId,
        data.receiverId,
        data.productId
      );
      conversationId = conversation.id;
    }

    // Verify conversation participant
    const conversation = await db.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      throw new Error("Conversation not found.");
    }

    if (conversation.buyerId !== senderId && conversation.sellerId !== senderId) {
      throw new Error("You are not a participant in this conversation.");
    }

    // Create message & update conversation's updatedAt
    const [message] = await Promise.all([
      db.message.create({
        data: {
          conversationId,
          senderId,
          content: data.content.trim(),
          isRead: false,
        },
        include: {
          sender: {
            select: { id: true, name: true, avatar: true },
          },
        },
      }),
      db.conversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() },
      }),
    ]);

    return {
      message,
      conversationId,
    };
  },
};
