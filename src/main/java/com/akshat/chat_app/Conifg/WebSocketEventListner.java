package com.akshat.chat_app.Conifg;

import com.akshat.chat_app.Controller.ChatMessage;
import com.akshat.chat_app.Controller.messageType;
import lombok.RequiredArgsConstructor;
import lombok.extern.apachecommons.CommonsLog;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessageSendingOperations;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;
import org.springframework.messaging.simp.SimpMessageType;


@Component
@RequiredArgsConstructor
@Slf4j
public class WebSocketEventListner {

    private final SimpMessageSendingOperations messagingTemplate;
    private final OnlineUsers onlineUsers;

    @EventListener()
    public void webSocketDisconnectListner(SessionDisconnectEvent event)
    {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        String username = onlineUsers.remove(accessor.getSessionId());
        if(username != null)
        {
            log.info("Disconnected from {}" , username);
            var message = ChatMessage.builder()
                    .type(messageType.LEAVE).
                    user(username)
                    .users(onlineUsers.snapshot())
                    .build();
            messagingTemplate.convertAndSend("/topic/public",message);
        }
    }
}
