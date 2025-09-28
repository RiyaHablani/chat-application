import React, { createContext, useContext, useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { useToast } from "@chakra-ui/react";
import io from "socket.io-client";

const ChatContext = createContext();

const ChatProvider = ({ children }) => {
  const [selectedChat, setSelectedChat] = useState();
  const [user, setUser] = useState();
  const [notification, setNotification] = useState([]);
  const [chats, setChats] = useState();
  const [socket, setSocket] = useState();
  const toast = useToast();

  const history = useHistory();

  useEffect(() => {
    try {
      const userInfo = JSON.parse(localStorage.getItem("userInfo"));
      setUser(userInfo);

      if (!userInfo) history.push("/");
    } catch (error) {
      console.error("Error parsing userInfo from localStorage:", error);
      setUser(null);
      history.push("/");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history]);

  // Initialize socket connection
  useEffect(() => {
    if (user) {
      console.log("Initializing socket connection for user:", user._id);
      const newSocket = io("http://localhost:5000");
      
      newSocket.on("connect", () => {
        console.log("Socket connected successfully");
        newSocket.emit("setup", user);
      });

      newSocket.on("connected", () => {
        console.log("Socket setup completed for user:", user._id);
        // Test if socket is working by emitting a test event
        newSocket.emit("test", { message: "Socket test from user " + user._id });
      });

      newSocket.on("disconnect", () => {
        console.log("Socket disconnected");
      });

      setSocket(newSocket);

      return () => {
        console.log("Closing socket connection");
        newSocket.close();
      };
    }
  }, [user]);

  // Listen for group chat creation events
  useEffect(() => {
    if (socket && user) {
      console.log("Setting up group chat created listener for user:", user._id);
      
      const handleGroupChatCreated = (newGroupChat) => {
        console.log("=== GROUP CHAT CREATED EVENT RECEIVED ===");
        console.log("Event data:", newGroupChat);
        console.log("Current user ID:", user._id);
        console.log("Group users:", newGroupChat.users?.map(u => ({ id: u._id, name: u.name })));
        
        // Check if the current user is a member of this group
        const isMember = newGroupChat.users?.some(u => u._id === user._id);
        console.log("Is current user a member?", isMember);
        
        if (isMember) {
          console.log("User is a member, updating chat list...");
          
          setChats(prevChats => {
            console.log("Previous chats:", prevChats?.length || 0);
            // Check if chat already exists to avoid duplicates
            const chatExists = prevChats?.find(chat => chat._id === newGroupChat._id);
            if (!chatExists) {
              console.log("Adding new group chat to user's chat list");
              const newChats = [newGroupChat, ...(prevChats || [])];
              console.log("New chats count:", newChats.length);
              return newChats;
            }
            console.log("Group chat already exists, not adding duplicate");
            return prevChats;
          });

          // Add notification for group chat creation
          const notificationMessage = {
            _id: `group-${newGroupChat._id}-${Date.now()}`,
            chat: newGroupChat,
            content: `You have been added to group "${newGroupChat.chatName}"`,
            sender: {
              _id: newGroupChat.groupAdmin._id,
              name: newGroupChat.groupAdmin.name,
              pic: newGroupChat.groupAdmin.pic
            },
            createdAt: new Date().toISOString()
          };
          
          setNotification(prevNotifications => {
            const exists = prevNotifications.find(n => n._id === notificationMessage._id);
            if (!exists) {
              console.log("Adding notification for group chat creation");
              return [notificationMessage, ...prevNotifications];
            }
            return prevNotifications;
          });

          // Show toast notification
          toast({
            title: "New Group Chat!",
            description: `You have been added to group "${newGroupChat.chatName}"`,
            status: "success",
            duration: 5000,
            isClosable: true,
            position: "top-right",
          });
        } else {
          console.log("User is not a member of this group, ignoring event");
        }
      };

      socket.on("group chat created", handleGroupChatCreated);

      return () => {
        console.log("Removing group chat created listener");
        socket.off("group chat created", handleGroupChatCreated);
      };
    }
  }, [socket, user, toast]);

  return (
    <ChatContext.Provider
      value={{
        selectedChat,
        setSelectedChat,
        user,
        setUser,
        notification,
        setNotification,
        chats,
        setChats,
        socket,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const ChatState = () => {
  return useContext(ChatContext);
};

export default ChatProvider;
