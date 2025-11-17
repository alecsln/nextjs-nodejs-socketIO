'use client'

import { Message } from '@/types'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getAvatarUrl, formatMessageTime } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface MessageBubbleProps {
  message: Message
  isOwn: boolean
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  return (
    <div className={cn(
      "flex gap-3 animate-message-in",
      isOwn ? "flex-row-reverse" : "flex-row"
    )}>
      {!isOwn && (
        <Avatar className="h-8 w-8 mt-1">
          <AvatarImage src={getAvatarUrl(message.sender)} />
          <AvatarFallback className="text-xs">
            {message.sender.username[0].toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )}
      
      <div className={cn(
        "flex flex-col gap-1 max-w-xs lg:max-w-md",
        isOwn ? "items-end" : "items-start"
      )}>
        {!isOwn && (
          <span className="text-xs text-muted-foreground px-1">
            {message.sender.username}
          </span>
        )}
        
        <div className={cn(
          "message-bubble",
          isOwn ? "sent" : "received"
        )}>
          <p className="text-sm leading-relaxed">{message.content}</p>
        </div>
        
        <span className="text-xs text-muted-foreground px-1">
          {formatMessageTime(message.createdAt)}
          {isOwn && message.isRead && (
            <span className="ml-1 text-blue-500">✓✓</span>
          )}
        </span>
      </div>
    </div>
  )
}
