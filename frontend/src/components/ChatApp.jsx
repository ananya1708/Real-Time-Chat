
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { fetchMessages, API_URL } from "../services/api";

function formatTime(date) {
  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
}

export default function ChatApp({ username }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [onlineUsers, setOnlineUsers] = useState(0);
  const [userStatuses, setUserStatuses] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");

  const socketRef = useRef(null);
  const typingTimeout = useRef(null);
  const bottomRef = useRef(null);

  // =========================================================
  // CONNECT TO CHAT
  // =========================================================

  useEffect(() => {
    let active = true;

    const socket = io(API_URL, {
      transports: ["websocket", "polling"]
    });

    socketRef.current = socket;

    // =======================================================
    // SOCKET CONNECTED
    // =======================================================

    socket.on("connect", async () => {
      if (!active) return;

      setConnected(true);
      setError("");

      // First join the room
      socket.emit("join_room", {
        username
      });

      // Then load previous messages
      try {
        const data = await fetchMessages();

        if (!active) return;

        setMessages(data);

        // Mark messages from other users as delivered/read
        // because they are visible in the chat.
        data.forEach((message) => {
          if (message.username !== username) {
            socket.emit("message_delivered", {
              messageId: message._id
            });

            socket.emit("message_read", {
              messageId: message._id
            });
          }
        });
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      }
    });

    // =======================================================
    // SOCKET DISCONNECTED
    // =======================================================

    socket.on("disconnect", () => {
      if (!active) return;

      setConnected(false);
    });

    // =======================================================
    // ONLINE USER COUNT
    // =======================================================

    socket.on("online_users", (count) => {
      if (!active) return;

      setOnlineUsers(count);
    });

    // =======================================================
    // INDIVIDUAL ONLINE/OFFLINE STATUS
    // =======================================================

    socket.on("user_status", (users) => {
      if (!active) return;

      setUserStatuses(users);
    });

    // =======================================================
    // NEW REAL-TIME MESSAGE
    // =======================================================

    socket.on("new_message", (message) => {
      if (!active) return;

      setMessages((current) => {
        // Prevent duplicate messages
        if (
          current.some(
            (item) => item._id === message._id
          )
        ) {
          return current;
        }

        return [...current, message];
      });

      // If the message belongs to another user,
      // this user has received and can see it.
      if (message.username !== username) {
        socket.emit("message_delivered", {
          messageId: message._id
        });

        // Since the chat window is open and the message
        // is visible, mark it as read.
        socket.emit("message_read", {
          messageId: message._id
        });
      }
    });

    // =======================================================
    // MESSAGE STATUS UPDATED
    // =======================================================

    socket.on(
      "message_status_updated",
      ({
        messageId,
        deliveredTo,
        readBy
      }) => {
        if (!active) return;

        setMessages((current) =>
          current.map((message) => {
            if (
              String(message._id) !==
              String(messageId)
            ) {
              return message;
            }

            return {
              ...message,
              deliveredTo:
                deliveredTo || [],
              readBy:
                readBy || []
            };
          })
        );
      }
    );

    // =======================================================
    // TYPING INDICATOR
    // =======================================================

    socket.on(
      "typing",
      ({
        username: typingUsername,
        isTyping
      }) => {
        if (!active) return;

        setTypingUsers((current) => {
          if (isTyping) {
            return current.includes(
              typingUsername
            )
              ? current
              : [
                  ...current,
                  typingUsername
                ];
          }

          return current.filter(
            (name) =>
              name !== typingUsername
          );
        });
      }
    );

    // =======================================================
    // CHAT ERROR
    // =======================================================

    socket.on(
      "chat_error",
      ({ message }) => {
        if (!active) return;

        setError(message);
      }
    );

    // =======================================================
    // CLEANUP
    // =======================================================

    return () => {
      active = false;

      clearTimeout(
        typingTimeout.current
      );

      socket.disconnect();

      socketRef.current = null;
    };
  }, [username]);

  // =========================================================
  // AUTO SCROLL
  // =========================================================

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, typingUsers]);

  // =========================================================
  // HANDLE TYPING
  // =========================================================

  function handleChange(event) {
    const value = event.target.value;

    setText(value);
    setError("");

    const socket = socketRef.current;

    if (!socket?.connected) {
      return;
    }

    socket.emit("typing", {
      isTyping:
        value.trim().length > 0
    });

    clearTimeout(
      typingTimeout.current
    );

    typingTimeout.current =
      setTimeout(() => {
        socket.emit("typing", {
          isTyping: false
        });
      }, 900);
  }

  // =========================================================
  // SEND MESSAGE
  // =========================================================

  function sendMessage(event) {
    event.preventDefault();

    const message = text.trim();

    if (!message) {
      return;
    }

    const socket = socketRef.current;

    if (!socket?.connected) {
      setError(
        "You are disconnected. Please wait for reconnection."
      );

      return;
    }

    socket.emit("send_message", {
      message
    });

    socket.emit("typing", {
      isTyping: false
    });

    clearTimeout(
      typingTimeout.current
    );

    setText("");
  }

  // =========================================================
  // MESSAGE STATUS
  // =========================================================

  function getMessageStatus(message) {
    // Only show status for our own messages
    if (message.username !== username) {
      return null;
    }

    const recipients =
      message.recipients || [];

    const deliveredTo =
      message.deliveredTo || [];

    const readBy =
      message.readBy || [];

    // -------------------------------------------------------
    // EVERY RECIPIENT HAS READ THE MESSAGE
    // -------------------------------------------------------

    const everyoneRead =
      recipients.length > 0 &&
      recipients.every((user) =>
        readBy.includes(user)
      );

    if (everyoneRead) {
      return {
        symbol: "✓✓",
        label: "Read",
        className: "read"
      };
    }

    // -------------------------------------------------------
    // AT LEAST ONE RECIPIENT RECEIVED THE MESSAGE
    // -------------------------------------------------------

    const someoneDelivered =
      recipients.some((user) =>
        deliveredTo.includes(user)
      );

    if (someoneDelivered) {
      return {
        symbol: "✓✓",
        label: "Delivered",
        className: "delivered"
      };
    }

    // -------------------------------------------------------
    // MESSAGE SENT BUT NOBODY ELSE RECEIVED IT
    // -------------------------------------------------------

    return {
      symbol: "✓",
      label: "Sent",
      className: "sent"
    };
  }

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="app-shell">

      {/* =====================================================
          SIDEBAR
          ===================================================== */}

      <aside className="sidebar">

        {/* Brand */}
        <div className="sidebar-brand">

          <div className="brand-mark small">
            RC
          </div>

          <div>
            <strong>
              Real-Time Chat
            </strong>

            <span>
              Public chat room
            </span>
          </div>

        </div>

        {/* ===================================================
            USERS
            =================================================== */}

        <div className="sidebar-section">

          <div className="section-title">
            Users
          </div>

          {/* Online count */}
          <div className="online-card">

            <span className="online-dot" />

            <strong>
              {onlineUsers}
            </strong>

            <span>
              {onlineUsers === 1
                ? "user"
                : "users"}{" "}
              online
            </span>

          </div>

          {/* Individual statuses */}
          <div className="user-status-list">

            {userStatuses.map((user) => (
              <div
                className="status-user"
                key={user.username}
              >

                <span
                  className={`user-status-dot ${
                    user.online
                      ? "online"
                      : "offline"
                  }`}
                />

                <div>

                  <strong>
                    {user.username}
                  </strong>

                  <span>
                    {user.online
                      ? "Online"
                      : "Offline"}
                  </span>

                </div>

              </div>
            ))}

          </div>

        </div>

        {/* ===================================================
            CURRENT USER
            =================================================== */}

        <div className="sidebar-section">

          <div className="section-title">
            Current User
          </div>

          <div className="user-card">

            <div className="avatar">
              {username
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>

              <strong>
                {username}
              </strong>

              <span>
                {connected
                  ? "Connected"
                  : "Disconnected"}
              </span>

            </div>

          </div>

        </div>

        {/* ===================================================
            CHAT INFORMATION
            =================================================== */}

        <div className="sidebar-note">

          <strong>
            Chat Information
          </strong>

          <p>
            Messages are stored in MongoDB
            and delivered in real time using
            Socket.IO.
          </p>

        </div>

      </aside>

      {/* =====================================================
          CHAT PANEL
          ===================================================== */}

      <main className="chat-panel">

        {/* Header */}
        <header className="chat-header">

          <div>

            <div className="eyebrow">
              Real-Time Connection
            </div>

            <h1>
              Real-Time Chat Room
            </h1>

            <p>
              Messages are delivered instantly.
            </p>

          </div>

          {/* Connection status */}
          <div
            className={
              connected
                ? "status connected"
                : "status"
            }
          >

            <span className="status-dot" />

            {connected
              ? "Connected"
              : "Disconnected"}

          </div>

        </header>

        {/* ===================================================
            MESSAGES
            =================================================== */}

        <section
          className="messages"
          aria-live="polite"
        >

          {/* Empty state */}
          {messages.length === 0 && (
            <div className="empty-state">

              <h2>
                No messages yet
              </h2>

              <p>
                Type your first message
                to start the conversation.
              </p>

            </div>
          )}

          {/* Messages */}
          {messages.map((item) => {

            const mine =
              item.username === username;

            const status =
              getMessageStatus(item);

            return (
              <div
                key={item._id}
                className={`message-row ${
                  mine ? "mine" : ""
                }`}
              >

                <div
                  className={`message-bubble ${
                    mine ? "mine" : ""
                  }`}
                >

                  {/* Message metadata */}
                  <div className="message-meta">

                    <strong>
                      {mine
                        ? "You"
                        : item.username}
                    </strong>

                    <time>
                      {formatTime(
                        item.createdAt
                      )}
                    </time>

                  </div>

                  {/* Message text */}
                  <div className="message-text">
                    {item.message}
                  </div>

                  {/* =================================================
                      MESSAGE STATUS
                      ================================================= */}

                  {mine && status && (
                    <div
                      className={`message-status ${status.className}`}
                      title={status.label}
                    >
                      {status.symbol}
                    </div>
                  )}

                </div>

              </div>
            );
          })}

          {/* =================================================
              TYPING INDICATOR
              ================================================= */}

          {typingUsers.length > 0 && (
            <div className="typing">

              {typingUsers.join(", ")}{" "}

              {typingUsers.length === 1
                ? "is"
                : "are"}{" "}

              typing...

            </div>
          )}

          <div ref={bottomRef} />

        </section>

        {/* Error */}
        {error && (
          <div className="error chat-error">
            {error}
          </div>
        )}

        {/* ===================================================
            MESSAGE COMPOSER
            =================================================== */}

        <form
          className="composer"
          onSubmit={sendMessage}
        >

          <input
            value={text}
            onChange={handleChange}
            placeholder="Type your message..."
            maxLength={1000}
            aria-label="Message"
          />

          <button
            type="submit"
            disabled={
              !connected ||
              !text.trim()
            }
            aria-label="Send message"
          >
            ↑
          </button>

        </form>

        <div className="composer-hint">
          Enter to send
        </div>

      </main>

    </div>
  );
}

