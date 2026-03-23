import React, { useState, useEffect } from "react";

const ChatPage = ({ onClose }) => {
  const [selectedChat, setSelectedChat] = useState(null);
  const [messageInput, setMessageInput] = useState("");
  const [allChats, setAllChats] = useState([]);

  const token = localStorage.getItem("token");
  const loggedInUserId = localStorage.getItem("userId");

  // ✅ Fetch All Users
  useEffect(() => {
    fetch("http://localhost:8082/chat/users", {
      headers: {
        Authorization: "Bearer " + token,
      },
    })
      .then((res) => res.json())
      .then((usersList) => {
        const filtered = usersList.filter(
          (u) => String(u.userId) !== String(loggedInUserId)
        );

        const formattedUsers = filtered.map((user) => ({
          id: user.userId,
          name: user.name,
          avatar: null,
          lastMessage: "",
          lastMessageTime: new Date(),
          messages: [],
        }));

        setAllChats(formattedUsers);
      })
      .catch((err) => console.error("Users fetch error:", err));
  }, []);

  // ✅ Sort chats (UI logic unchanged)
  const sortedChats = [...allChats].sort(
    (a, b) => b.lastMessageTime - a.lastMessageTime
  );

  const formatTime = (date) => {
    const now = new Date();
    const diff = now - new Date(date);
    const hours = Math.floor(diff / (1000 * 60 * 60));

    if (hours < 24) {
      return new Date(date).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else if (hours < 48) {
      return "Yesterday";
    } else {
      return new Date(date).toLocaleDateString([], {
        month: "short",
        day: "numeric",
      });
    }
  };

  // ✅ Load Chat History
  const handleChatSelect = (chat) => {
    fetch(
      `http://localhost:8082/chat/history?otherUser=${chat.id}`,
      {
        headers: {
          Authorization: "Bearer " + token,
        },
      }
    )
      .then((res) => res.json())
      .then((data) => {
        const formattedMessages = data.map((msg) => ({
          id: msg.id,
          text: msg.content,
          sender:
            String(msg.senderId) === String(loggedInUserId)
              ? "me"
              : "them",
          time: new Date(msg.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        }));

        setSelectedChat({
          ...chat,
          messages: formattedMessages,
        });
      });
  };

  const handleBackToList = () => {
    setSelectedChat(null);
  };

  // ✅ Send Message
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedChat) return;

    fetch("http://localhost:8082/chat/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify({
        receiverId: selectedChat.id,
        content: messageInput,
      }),
    })
      .then(async (res) => {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Send failed");
  }
  return res.json();
})
      .then((savedMessage) => {
        const newMessage = {
          id: savedMessage.id,
          text: savedMessage.content,
          sender: "me",
          time: new Date(savedMessage.timestamp).toLocaleTimeString(
            [],
            {
              hour: "2-digit",
              minute: "2-digit",
            }
          ),
        };

        // Update selected chat
        setSelectedChat((prev) => ({
          ...prev,
          messages: [...prev.messages, newMessage],
        }));

        // Update chat list last message
        setAllChats((prev) =>
          prev.map((chat) =>
            chat.id === selectedChat.id
              ? {
                  ...chat,
                  lastMessage: messageInput,
                  lastMessageTime: new Date(),
                }
              : chat
          )
        );

        setMessageInput("");
      });
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      handleSendMessage(e);
    }
  };

  return (
    <>
      <link
        href="https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css"
        rel="stylesheet"
      />

      <div className="chat-page-wrapper">
        {!selectedChat ? (
          <div className="chat-list-page">
            <div className="chat-page-header">
              <button className="chat-back-btn" onClick={onClose}>
                <i className="bx bx-arrow-back"></i>
              </button>
              <h2 className="chat-page-title">Messages</h2>
            </div>

            <div className="chat-list-container">
              {sortedChats.map((chat) => (
                <div
                  key={chat.id}
                  className="chat-list-item"
                  onClick={() => handleChatSelect(chat)}
                >
                  <div className="chat-list-avatar">
                    {chat.avatar ? (
                      <img src={chat.avatar} alt={chat.name} />
                    ) : (
                      <i className="bx bx-user-circle"></i>
                    )}
                  </div>
                  <div className="chat-list-info">
                    <div className="chat-list-header">
                      <h3 className="chat-list-name">
                        {chat.name}
                      </h3>
                      <span className="chat-list-time">
                        {formatTime(chat.lastMessageTime)}
                      </span>
                    </div>
                    <p className="chat-list-last-message">
                      {chat.lastMessage}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="single-chat-page">
            <div className="single-chat-header">
              <button
                className="chat-back-btn"
                onClick={handleBackToList}
              >
                <i className="bx bx-arrow-back"></i>
              </button>

              <div className="single-chat-user-avatar">
                {selectedChat.avatar ? (
                  <img
                    src={selectedChat.avatar}
                    alt={selectedChat.name}
                  />
                ) : (
                  <i className="bx bx-user-circle"></i>
                )}
              </div>

              <div className="single-chat-user-info">
                <h3 className="single-chat-user-name">
                  {selectedChat.name}
                </h3>
                <p className="single-chat-user-status">
                  Online
                </p>
              </div>
            </div>

            <div className="single-chat-messages">
              {selectedChat.messages.map((message) => (
                <div
                  key={message.id}
                  className={`chat-message-item ${
                    message.sender === "me"
                      ? "message-sent"
                      : "message-received"
                  }`}
                >
                  <div className="chat-message-bubble">
                    <p className="chat-message-text">
                      {message.text}
                    </p>
                    <span className="chat-message-time">
                      {message.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="single-chat-input-area">
              <form
                onSubmit={handleSendMessage}
                className="single-chat-input-form"
              >
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={messageInput}
                  onChange={(e) =>
                    setMessageInput(e.target.value)
                  }
                  onKeyPress={handleKeyPress}
                  className="single-chat-input-field"
                />
                <button
                  type="submit"
                  className="single-chat-send-btn"
                >
                  <i className="bx bx-send"></i>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ChatPage;