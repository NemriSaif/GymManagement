'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // Add conversation_id column to messages table
    await queryInterface.addColumn('messages', 'conversation_id', {
      type: Sequelize.UUID,
      allowNull: false,
      references: {
        model: 'conversations',
        key: 'id'
      }
    });

    // Create index on conversation_id
    await queryInterface.addIndex('messages', ['conversation_id']);

    // Populate conversation_id for existing messages
    // First, get all messages
    const messages = await queryInterface.sequelize.query(
      'SELECT id, sender_id, receiver_id FROM messages',
      { type: Sequelize.QueryTypes.SELECT }
    );

    // Group messages by conversation (sender-receiver pairs)
    const conversationMap = new Map();

    for (const message of messages) {
      const userIds = [message.sender_id, message.receiver_id].sort();
      const conversationKey = `${userIds[0]}_${userIds[1]}`;

      if (!conversationMap.has(conversationKey)) {
        // Find or create conversation
        const [conversation] = await queryInterface.sequelize.query(
          'SELECT id FROM conversations WHERE (user1_id = ? AND user2_id = ?) OR (user1_id = ? AND user2_id = ?)',
          {
            replacements: [userIds[0], userIds[1], userIds[1], userIds[0]],
            type: Sequelize.QueryTypes.SELECT
          }
        );

        if (conversation) {
          conversationMap.set(conversationKey, conversation.id);
        } else {
          // Create new conversation if it doesn't exist
          const [newConversation] = await queryInterface.sequelize.query(
            'INSERT INTO conversations (id, user1_id, user2_id, created_at, updated_at) VALUES (gen_random_uuid(), ?, ?, NOW(), NOW()) RETURNING id',
            {
              replacements: [userIds[0], userIds[1]],
              type: Sequelize.QueryTypes.INSERT
            }
          );
          conversationMap.set(conversationKey, newConversation[0].id);
        }
      }

      // Update message with conversation_id
      await queryInterface.sequelize.query(
        'UPDATE messages SET conversation_id = ? WHERE id = ?',
        {
          replacements: [conversationMap.get(conversationKey), message.id],
          type: Sequelize.QueryTypes.UPDATE
        }
      );
    }
  },

  async down (queryInterface, Sequelize) {
    // Remove conversation_id column from messages table
    await queryInterface.removeColumn('messages', 'conversation_id');
  }
};
