import { CloseIcon } from "@chakra-ui/icons";
import { Badge } from "@chakra-ui/layout";
import { ChatState } from "../../Context/ChatProvider";

const UserBadgeItem = ({ user, handleFunction, admin }) => {
  const { user: currentUser } = ChatState();
  
  // Only show close icon if current user is admin
  const canRemove = admin === currentUser._id;
  
  return (
    <Badge
      px={2}
      py={1}
      borderRadius="lg"
      m={1}
      mb={2}
      variant="solid"
      fontSize={12}
      colorScheme="purple"
      cursor={canRemove ? "pointer" : "default"}
      onClick={canRemove ? handleFunction : undefined}
      maxWidth="200px"
      whiteSpace="nowrap"
      overflow="hidden"
      textOverflow="ellipsis"
    >
      <span style={{ 
        display: "inline-block", 
        maxWidth: "150px", 
        overflow: "hidden", 
        textOverflow: "ellipsis" 
      }}>
        {user.name}
      </span>
      {admin === user._id && <span> (Admin)</span>}
      {canRemove && <CloseIcon pl={1} />}
    </Badge>
  );
};

export default UserBadgeItem;
