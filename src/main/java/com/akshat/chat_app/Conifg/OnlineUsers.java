package com.akshat.chat_app.Conifg;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Tracks connected usernames, keyed by websocket session id. */
@Component
public class OnlineUsers {
    private final Map<String, String> bySession = new ConcurrentHashMap<>();

    public void add(String sessionId, String username) {
        bySession.put(sessionId, username);
    }

    public String remove(String sessionId) {
        return bySession.remove(sessionId);
    }

    public List<String> snapshot() {
        List<String> names = new ArrayList<>(new java.util.TreeSet<>(bySession.values()));
        return Collections.unmodifiableList(names);
    }
}
