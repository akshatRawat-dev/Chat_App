// Change this if your Spring Boot server runs on another host or port.
const WS_ENDPOINT = "http://localhost:8080/ws";

const joinOverlay = document.getElementById("join-overlay");
const joinForm = document.getElementById("join-form");
const usernameInput = document.getElementById("username-input");
const joinError = document.getElementById("join-error");
const messageForm = document.getElementById("message-form");
const messageInput = document.getElementById("message-input");
const sendButton = document.getElementById("send-button");
const messages = document.getElementById("messages");
const userList = document.getElementById("user-list");
const onlineCount = document.getElementById("online-count");
const connectionDot = document.getElementById("connection-dot");
const connectionLabel = document.getElementById("connection-label");
const profileName = document.getElementById("profile-name");
const profileAvatar = document.getElementById("profile-avatar");

let stompClient = null;
let username = "";
const onlineUsers = new Set();

function setConnection(connected) {
  connectionDot.classList.toggle("connected", connected);
  connectionLabel.textContent = connected ? "Connected" : "Not connected";
  messageInput.disabled = !connected;
  sendButton.disabled = !connected;
}

function connect() {
  const socket = new SockJS(WS_ENDPOINT);
  stompClient = Stomp.over(socket);
  stompClient.debug = null; // Set to console.log to inspect STOMP frames.

  stompClient.connect({}, () => {
    setConnection(true);
    stompClient.subscribe("/topic/public", (frame) => {
      const message = JSON.parse(frame.body);
      showMessage(message);
    });

    // Register this user with the backend and store their username in the session.
    stompClient.send("/app/chat-addUser", {}, JSON.stringify({
      user: username,
      content: "",
      type: "JOIN"
    }));
  }, (error) => {
    console.error("WebSocket connection error:", error);
    setConnection(false);
    connectionLabel.textContent = "Connection failed";
    joinError.textContent = "Could not connect. Check that Spring Boot is running on port 8080.";
  });
}

function showMessage(message) {
  const type = String(message.type || "CHAT").toUpperCase();
  const sender = message.user || "Someone";

  if (Array.isArray(message.users)) {
    onlineUsers.clear();
    message.users.forEach((u) => onlineUsers.add(u));
  }

  if (type === "JOIN") {
    onlineUsers.add(sender);
    renderUsers();
    addSystemMessage(`${sender} joined the room`);
    return;
  }

  if (type === "LEAVE") {
    onlineUsers.delete(sender);
    renderUsers();
    addSystemMessage(`${sender} left the room`);
    return;
  }

  const welcome = messages.querySelector(".welcome-card");
  if (welcome) welcome.remove();

  const row = document.createElement("article");
  row.className = "message-row";

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = initials(sender);

  const content = document.createElement("div");
  content.className = "message-content";

  const meta = document.createElement("div");
  meta.className = "message-meta";

  const name = document.createElement("span");
  name.className = "message-name";
  name.textContent = sender;

  const time = document.createElement("span");
  time.className = "message-time";
  time.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const text = document.createElement("p");
  text.className = "message-text";
  // textContent prevents user-supplied messages from being interpreted as HTML.
  text.textContent = message.content ?? message.Content ?? "";

  meta.append(name, time);
  content.append(meta, text);
  row.append(avatar, content);
  messages.appendChild(row);
  scrollToLatest();
}

function addSystemMessage(text) {
  const welcome = messages.querySelector(".welcome-card");
  if (welcome) welcome.remove();

  const item = document.createElement("div");
  item.className = "system-message";
  item.textContent = text;
  messages.appendChild(item);
  scrollToLatest();
}

function renderUsers() {
  userList.replaceChildren();
  onlineCount.textContent = String(onlineUsers.size);

  if (onlineUsers.size === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-users";
    empty.textContent = "No one else is here yet";
    userList.appendChild(empty);
    return;
  }

  [...onlineUsers].sort((a, b) => a.localeCompare(b)).forEach((name) => {
    const item = document.createElement("li");
    const avatar = document.createElement("span");
    avatar.className = "avatar";
    avatar.textContent = initials(name);

    const label = document.createElement("span");
    label.textContent = name;

    const presence = document.createElement("span");
    presence.className = "user-presence";

    item.append(avatar, label, presence);
    userList.appendChild(item);
  });
}

function initials(name) {
  return name.trim().slice(0, 2).toUpperCase() || "?";
}

function scrollToLatest() {
  messages.scrollTop = messages.scrollHeight;
}

joinForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const chosenName = usernameInput.value.trim();

  if (!chosenName) {
    joinError.textContent = "Please enter a username.";
    return;
  }

  username = chosenName;
  profileName.textContent = username;
  profileAvatar.textContent = initials(username);
  joinOverlay.classList.add("hidden");
  connect();
});

messageForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const content = messageInput.value.trim();

  if (!content || !stompClient || !stompClient.connected) return;

  stompClient.send("/app/chat-sendmessage", {}, JSON.stringify({
    user: username,
    content: content,
    type: "CHAT"
  }));

  messageInput.value = "";
  messageInput.focus();
});

document.getElementById("change-name").addEventListener("click", () => {
  if (stompClient && stompClient.connected) {
    alert("To change your username, refresh the page and join again.");
  } else {
    joinOverlay.classList.remove("hidden");
  }
});

window.addEventListener("beforeunload", () => {
  if (stompClient && stompClient.connected) {
    stompClient.disconnect(() => {});
  }
});

renderUsers();
setConnection(false);
