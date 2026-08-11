import { useState } from "react";

export default function Login({ onJoin }) {
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    const value = username.trim();

    if (!value) {
      setError("Please enter a username.");
      return;
    }

    onJoin(value);
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={submit}>
        <div className="brand-mark">RC</div>
        <h1>Real-Time Chat</h1>
        <p>Enter a username to join the public chat room.</p>

        <label htmlFor="username">Username</label>
        <input
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter your username"
          maxLength={30}
          autoFocus
        />

        {error && <div className="error">{error}</div>}

        <button type="submit">Join Chat</button>
      </form>
    </main>
  );
}
