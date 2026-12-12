import { MessageBubble } from "./MessageBubble";
import { useMessageBubble } from "../hooks/useMessageBubble";
import type {MessageBubbleProps} from "../types/chat.ts";

export const MessageBubbleContainer = (props: MessageBubbleProps) => {
    const viewProps = useMessageBubble(props);

    return <MessageBubble {...viewProps} />;
};