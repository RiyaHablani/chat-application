const asyncHandler = require("express-async-handler");
const Chat = require("../models/chatModel");
const User = require("../models/userModel");

//@description     Create or fetch One to One Chat
//@route           POST /api/chat/
//@access          Protected
const accessChat = asyncHandler(async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    console.log("UserId param not sent with request");
    return res.sendStatus(400);
  }

  var isChat = await Chat.find({
    isGroupChat: false,
    $and: [
      { users: { $elemMatch: { $eq: req.user._id } } },
      { users: { $elemMatch: { $eq: userId } } },
    ],
  })
    .populate("users", "-password")
    .populate("latestMessage");

  isChat = await User.populate(isChat, {
    path: "latestMessage.sender",
    select: "name pic email",
  });

  if (isChat.length > 0) {
    res.send(isChat[0]);
  } else {
    var chatData = {
      chatName: "sender",
      isGroupChat: false,
      users: [req.user._id, userId],
    };

    try {
      const createdChat = await Chat.create(chatData);
      const FullChat = await Chat.findOne({ _id: createdChat._id })
        .populate("users", "-password")
        .populate("latestMessage");
      
      const populatedChat = await User.populate(FullChat, {
        path: "latestMessage.sender",
        select: "name pic email",
      });
      
      res.status(200).json(populatedChat);
    } catch (error) {
      res.status(400);
      throw new Error(error.message);
    }
  }
});

//@description     Fetch all chats for a user
//@route           GET /api/chat/
//@access          Protected
const fetchChats = asyncHandler(async (req, res) => {
  try {
    Chat.find({ users: { $elemMatch: { $eq: req.user._id } } })
      .populate("users", "-password")
      .populate("groupAdmin", "-password")
      .populate("latestMessage")
      .sort({ updatedAt: -1 })
      .then(async (results) => {
        results = await User.populate(results, {
          path: "latestMessage.sender",
          select: "name pic email",
        });
        res.status(200).send(results);
      });
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

//@description     Create New Group Chat
//@route           POST /api/chat/group
//@access          Protected
const createGroupChat = asyncHandler(async (req, res) => {
  if (!req.body.users || !req.body.name) {
    return res.status(400).send({ message: "Please Fill all the feilds" });
  }

  var users = JSON.parse(req.body.users);

  if (users.length < 2) {
    return res
      .status(400)
      .send("More than 2 users are required to form a group chat");
  }

  users.push(req.user);

  try {
    const groupChat = await Chat.create({
      chatName: req.body.name,
      users: users,
      isGroupChat: true,
      groupAdmin: req.user._id,
    });

    const fullGroupChat = await Chat.findOne({ _id: groupChat._id })
      .populate("users", "-password")
      .populate("groupAdmin", "-password");

    // Emit socket event to notify all group members about the new group chat
    const io = req.app.get('io');
    if (io) {
      console.log("=== CONTROLLER: Emitting group chat created event ===");
      console.log("Group chat ID:", fullGroupChat._id);
      console.log("Group chat name:", fullGroupChat.chatName);
      console.log("Users to notify:", fullGroupChat.users.map(u => ({ id: u._id, name: u.name })));
      
      fullGroupChat.users.forEach((user) => {
        console.log(`Emitting to user: ${user._id} (${user.name})`);
        io.to(user._id).emit('group chat created', fullGroupChat);
      });
    } else {
      console.log("Socket.io instance not found!");
    }

    res.status(200).json(fullGroupChat);
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

// @desc    Rename Group
// @route   PUT /api/chat/rename
// @access  Protected
const renameGroup = asyncHandler(async (req, res) => {
  const { chatId, chatName } = req.body;

  // First, find the chat to check if it's a group chat and get the admin
  const chat = await Chat.findById(chatId);
  
  if (!chat) {
    res.status(404);
    throw new Error("Chat Not Found");
  }

  // Check if it's a group chat
  if (!chat.isGroupChat) {
    res.status(400);
    throw new Error("This is not a group chat");
  }

  // Check if the requester is the group admin
  if (chat.groupAdmin.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Only the group admin can rename the group");
  }

  const updatedChat = await Chat.findByIdAndUpdate(
    chatId,
    {
      chatName: chatName,
    },
    {
      new: true,
    }
  )
    .populate("users", "-password")
    .populate("groupAdmin", "-password");

  res.json(updatedChat);
});

// @desc    Remove user from Group
// @route   PUT /api/chat/groupremove
// @access  Protected
const removeFromGroup = asyncHandler(async (req, res) => {
  const { chatId, userId } = req.body;

  // First, find the chat to check if it's a group chat and get the admin
  const chat = await Chat.findById(chatId);
  
  if (!chat) {
    res.status(404);
    throw new Error("Chat Not Found");
  }

  // Check if it's a group chat
  if (!chat.isGroupChat) {
    res.status(400);
    throw new Error("This is not a group chat");
  }

  // Check if the requester is the group admin
  if (chat.groupAdmin.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Only the group admin can remove users from the group");
  }

  // Check if the user to be removed is actually in the group
  const userInGroup = chat.users.some(user => user.toString() === userId);
  if (!userInGroup) {
    res.status(400);
    throw new Error("User is not in this group");
  }

  // Prevent admin from removing themselves
  if (userId === req.user._id.toString()) {
    res.status(400);
    throw new Error("Group admin cannot remove themselves. Use leave group functionality instead.");
  }

  const removed = await Chat.findByIdAndUpdate(
    chatId,
    {
      $pull: { users: userId },
    },
    {
      new: true,
    }
  )
    .populate("users", "-password")
    .populate("groupAdmin", "-password");

  res.json(removed);
});

// @desc    Add user to Group
// @route   PUT /api/chat/groupadd
// @access  Protected
const addToGroup = asyncHandler(async (req, res) => {
  const { chatId, userId } = req.body;

  // First, find the chat to check if it's a group chat and get the admin
  const chat = await Chat.findById(chatId);
  
  if (!chat) {
    res.status(404);
    throw new Error("Chat Not Found");
  }

  // Check if it's a group chat
  if (!chat.isGroupChat) {
    res.status(400);
    throw new Error("This is not a group chat");
  }

  // Check if the requester is the group admin
  if (chat.groupAdmin.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Only the group admin can add users to the group");
  }

  // Check if the user is already in the group
  const userInGroup = chat.users.some(user => user.toString() === userId);
  if (userInGroup) {
    res.status(400);
    throw new Error("User is already in this group");
  }

  const added = await Chat.findByIdAndUpdate(
    chatId,
    {
      $push: { users: userId },
    },
    {
      new: true,
    }
  )
    .populate("users", "-password")
    .populate("groupAdmin", "-password");

  res.json(added);
});

// @desc    Leave Group (for group admin - transfers admin or deletes group)
// @route   PUT /api/chat/leavegroup
// @access  Protected
const leaveGroup = asyncHandler(async (req, res) => {
  const { chatId } = req.body;

  console.log("=== LEAVE GROUP REQUEST ===");
  console.log("Chat ID:", chatId);
  console.log("User ID:", req.user._id);
  console.log("User name:", req.user.name);

  // First, find the chat to check if it's a group chat and get the admin
  const chat = await Chat.findById(chatId);
  
  if (!chat) {
    console.log("Chat not found with ID:", chatId);
    res.status(404);
    throw new Error("Chat Not Found");
  }

  console.log("Chat found:", {
    id: chat._id,
    name: chat.chatName,
    isGroupChat: chat.isGroupChat,
    admin: chat.groupAdmin,
    users: chat.users
  });

  // Check if it's a group chat
  if (!chat.isGroupChat) {
    console.log("Not a group chat");
    res.status(400);
    throw new Error("This is not a group chat");
  }

  // Check if the requester is the group admin
  if (chat.groupAdmin.toString() !== req.user._id.toString()) {
    console.log("User is not the group admin. Admin:", chat.groupAdmin, "User:", req.user._id);
    res.status(403);
    throw new Error("Only the group admin can use this leave group functionality");
  }

  // Check if the admin is actually in the group
  const adminInGroup = chat.users.some(user => user.toString() === req.user._id.toString());
  if (!adminInGroup) {
    console.log("Admin is not in the group users list");
    res.status(400);
    throw new Error("You are not a member of this group");
  }

  console.log("leave group...");

  // If there are other users in the group, transfer admin to the first other user
  if (chat.users.length > 1) {
    console.log("Transferring admin rights to another user...");
    // Find another user to transfer admin to (not the current admin)
    const otherUsers = chat.users.filter(user => user.toString() !== req.user._id.toString());
    const newAdmin = otherUsers[0];

    console.log("New admin will be:", newAdmin);

    const updatedChat = await Chat.findByIdAndUpdate(
      chatId,
      {
        $pull: { users: req.user._id },
        groupAdmin: newAdmin,
      },
      {
        new: true,
      }
    )
      .populate("users", "-password")
      .populate("groupAdmin", "-password");

    console.log("Admin able to leave group successfully");
    res.json({
      message: "Admin left the group successfully",
      chat: updatedChat
    });
  } else {
    console.log("Deleting group as admin is the only member...");
    // If admin is the only user, delete the group
    await Chat.findByIdAndDelete(chatId);
    console.log("Group deleted successfully");
    res.json({
      message: "Group deleted as you were the only member"
    });
  }
});

// @desc    Leave Group (for regular users - non-admin)
// @route   PUT /api/chat/leavegroupuser
// @access  Protected
const leaveGroupUser = asyncHandler(async (req, res) => {
  const { chatId } = req.body;

  // First, find the chat to check if it's a group chat
  const chat = await Chat.findById(chatId);
  
  if (!chat) {
    res.status(404);
    throw new Error("Chat Not Found");
  }

  // Check if it's a group chat
  if (!chat.isGroupChat) {
    res.status(400);
    throw new Error("This is not a group chat");
  }

  // Check if the user is actually in the group
  const userInGroup = chat.users.some(user => user.toString() === req.user._id.toString());
  if (!userInGroup) {
    res.status(400);
    throw new Error("You are not a member of this group");
  }

  // Check if the user is the admin
  if (chat.groupAdmin.toString() === req.user._id.toString()) {
    res.status(400);
    throw new Error("Group admin cannot use this endpoint. Use /leavegroup instead.");
  }

  // Remove the user from the group
  const updatedChat = await Chat.findByIdAndUpdate(
    chatId,
    {
      $pull: { users: req.user._id },
    },
    {
      new: true,
    }
  )
    .populate("users", "-password")
    .populate("groupAdmin", "-password");

  res.json({
    message: "You have left the group",
    chat: updatedChat
  });
});

module.exports = {
  accessChat,
  fetchChats,
  createGroupChat,
  renameGroup,
  addToGroup,
  removeFromGroup,
  leaveGroup,
  leaveGroupUser,
};
