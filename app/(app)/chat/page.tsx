import { ChatPanel } from "@/components/chat/chat-panel";

export const metadata = { title: "Chat" };

export default function ChatPage() {
  return (
    <div>
      <h1 className="mb-6 text-lg font-medium">Chat</h1>
      <ChatPanel />
    </div>
  );
}
