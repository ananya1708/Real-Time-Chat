import { useState } from "react";
import Login from "./components/Login";
import ChatApp from "./components/ChatApp";
import "./styles.css";

export default function App() {
  const [username, setUsername] = useState(
    () => sessionStorage.getItem("chat_username") || ""
  );

  function handleJoin(name) {
    sessionStorage.setItem("chat_username", name);
    setUsername(name);
  }

  return username ? (
    <ChatApp username={username} />
  ) : (
    <Login onJoin={handleJoin} />
  );
}