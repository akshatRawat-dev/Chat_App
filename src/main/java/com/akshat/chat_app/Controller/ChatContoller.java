package com.akshat.chat_app.Controller;

import com.akshat.chat_app.Conifg.OnlineUsers;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
public class ChatContoller {

    private final OnlineUsers onlineUsers;

    //new user connects to out application
    @MessageMapping("/chat-sendmessage")
    @SendTo("/topic/public")
    public ChatMessage sendMessage(@Payload ChatMessage  message)
    {
        return message;
    }


    @MessageMapping("/chat-addUser")
    @SendTo("/topic/public")
    public ChatMessage addUser(@Payload ChatMessage message, SimpMessageHeaderAccessor headerAccessor)
    {
        //add username in websocket sesssion
        headerAccessor.getSessionAttributes().put("username",message.getUser());
        onlineUsers.add(headerAccessor.getSessionId(), message.getUser());
        message.setUsers(onlineUsers.snapshot());
        return message;
    }
}
