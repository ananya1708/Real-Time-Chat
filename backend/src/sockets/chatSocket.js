const Message = require("../models/Message");

const ROOM = "public-chat";

// socket.id -> username
const connectedUsers = new Map();

// username -> number of active connections
const userConnections = new Map();

function getUserStatusList() {
  return Array.from(userConnections.entries()).map(
    ([username, connectionCount]) => ({
      username,
      online: connectionCount > 0
    })
  );
}

function broadcastUserStatus(io) {
  const users = getUserStatusList();

  io.to(ROOM).emit("user_status", users);

  const onlineCount = users.filter(
    (user) => user.online
  ).length;

  io.to(ROOM).emit("online_users", onlineCount);
}

function registerChatSocket(io) {
  io.on("connection", (socket) => {

    // ==========================================
    // JOIN ROOM
    // ==========================================

    socket.on("join_room", ({ username }) => {
      const cleanUsername = String(username || "")
        .trim()
        .slice(0, 30);

      if (!cleanUsername) return;

      socket.data.username = cleanUsername;

      socket.join(ROOM);

      connectedUsers.set(
        socket.id,
        cleanUsername
      );

      const currentConnections =
        userConnections.get(cleanUsername) || 0;

      userConnections.set(
        cleanUsername,
        currentConnections + 1
      );

      socket.emit("joined_room", {
        username: cleanUsername
      });

      broadcastUserStatus(io);
    });

    // ==========================================
    // SEND MESSAGE
    // ==========================================

    socket.on(
      "send_message",
      async ({ message }) => {
        const username = socket.data.username;

        const cleanMessage = String(
          message || ""
        ).trim();

        if (
          !username ||
          !cleanMessage ||
          cleanMessage.length > 1000
        ) {
          socket.emit("chat_error", {
            message: "Invalid message."
          });

          return;
        }

        try {
          // Get every user who has joined the chat,
          // except the sender.
          const recipients = Array.from(
            userConnections.keys()
          ).filter(
            (user) => user !== username
          );

          // Users who are currently online.
          const onlineRecipients = recipients.filter(
            (user) =>
              (userConnections.get(user) || 0) > 0
          );

          // Sender has already sent and seen their
          // own message.
          const deliveredTo = [username];
          const readBy = [username];

          // Everyone currently online has received
          // the message because Socket.IO broadcasts
          // it to the room.
          deliveredTo.push(...onlineRecipients);

          const savedMessage =
            await Message.create({
              username,
              message: cleanMessage,
              recipients,
              deliveredTo: [
                ...new Set(deliveredTo)
              ],
              readBy
            });

          // Send message to everyone in the room.
          io.to(ROOM).emit(
            "new_message",
            savedMessage
          );

        } catch (error) {
          console.error(
            "Socket message error:",
            error
          );

          socket.emit("chat_error", {
            message:
              "Message could not be sent."
          });
        }
      }
    );

    // ==========================================
    // MESSAGE DELIVERED
    // ==========================================

    socket.on(
      "message_delivered",
      async ({ messageId }) => {
        const username =
          socket.data.username;

        if (!username || !messageId) {
          return;
        }

        try {
          const updatedMessage =
            await Message.findByIdAndUpdate(
              messageId,
              {
                $addToSet: {
                  deliveredTo: username
                }
              },
              {
                new: true
              }
            );

          if (!updatedMessage) {
            return;
          }

          io.to(ROOM).emit(
            "message_status_updated",
            {
              messageId:
                updatedMessage._id,

              deliveredTo:
                updatedMessage.deliveredTo,

              readBy:
                updatedMessage.readBy
            }
          );

        } catch (error) {
          console.error(
            "Message delivery update error:",
            error
          );
        }
      }
    );

    // ==========================================
    // MESSAGE READ
    // ==========================================

    socket.on(
      "message_read",
      async ({ messageId }) => {
        const username =
          socket.data.username;

        if (!username || !messageId) {
          return;
        }

        try {
          const updatedMessage =
            await Message.findByIdAndUpdate(
              messageId,
              {
                $addToSet: {
                  readBy: username,
                  deliveredTo: username
                }
              },
              {
                new: true
              }
            );

          if (!updatedMessage) {
            return;
          }

          io.to(ROOM).emit(
            "message_status_updated",
            {
              messageId:
                updatedMessage._id,

              deliveredTo:
                updatedMessage.deliveredTo,

              readBy:
                updatedMessage.readBy
            }
          );

        } catch (error) {
          console.error(
            "Message read update error:",
            error
          );
        }
      }
    );

    // ==========================================
    // TYPING
    // ==========================================

    socket.on(
      "typing",
      ({ isTyping }) => {
        const username =
          socket.data.username;

        if (!username) return;

        socket.to(ROOM).emit(
          "typing",
          {
            username,
            isTyping:
              Boolean(isTyping)
          }
        );
      }
    );

    // ==========================================
    // DISCONNECT
    // ==========================================

    socket.on("disconnect", () => {
      const username =
        connectedUsers.get(socket.id);

      if (!username) return;

      connectedUsers.delete(socket.id);

      const currentConnections =
        userConnections.get(username) || 0;

      if (currentConnections <= 1) {
        userConnections.set(username, 0);
      } else {
        userConnections.set(
          username,
          currentConnections - 1
        );
      }

      broadcastUserStatus(io);
    });
  });
}

module.exports = {
  registerChatSocket
};