package com.akshat.chat_app.Controller;

import lombok.*;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ChatMessage {

    private String content;

    private String user;

    private messageType type;

    // Everyone currently online; filled in by the server on JOIN/LEAVE.
    private List<String> users;
}
