import { ChatInterface } from '@/components/chat/chat-interface';

export default function ChatPage() {
  return (
    <div className="flex h-[calc(100vh-10rem)] flex-col space-y-6 xl:h-[calc(100vh-14rem)]">
      <div className="space-y-2">
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          AI Companion
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Chat with your AI assistant for motivation, advice, or just to talk.
        </p>
      </div>
      <ChatInterface />
    </div>
  );
}
