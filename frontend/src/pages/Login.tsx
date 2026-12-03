import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style/LoginPage.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [requires2FA, setRequires2FA] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  function completeLogin(data: { access_token: string; user: unknown }) {
    localStorage.setItem("token", data.access_token);
    localStorage.setItem("user", JSON.stringify(data.user));
    window.dispatchEvent(new Event("storage"));
    navigate("/shelf");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitting(true);

    try {
      if (!requires2FA) {
        const res = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/auth/login`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
          },
        );

        const data = await res.json();

        if (!res.ok) {
          setErrorMsg(data.message || "Invalid credentials..");
          return;
        }

        if (data.requires2FA) {
          setRequires2FA(true);
          return;
        }

        completeLogin(data);
      } else {
        const res = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/auth/verify-2fa`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, code }),
          },
        );

        const data = await res.json();

        if (!res.ok) {
          setErrorMsg(data.message || "Invalid or expired 2FA code.");
          return;
        }

        completeLogin(data);
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleBackToLogin() {
    setRequires2FA(false);
    setCode("");
    setErrorMsg("");
  }

  return (
    <form onSubmit={handleSubmit} className="login-form">
      <h2 className="login-title">
        {requires2FA
          ? "Enter your 6-digit verification code"
          : "Please login to your account...."}
      </h2>

      {errorMsg && <p className="login-error">{errorMsg}</p>}

      {!requires2FA ? (
        <>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="login-input"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="login-input"
            required
          />
          <button
            className="nav-button login-button"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Checking..." : "Login"}
          </button>
        </>
      ) : (
        <>
          <p className="login-subtitle">Code sent for {email}</p>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="6-digit code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className="login-input"
            required
          />
          <button
            className="nav-button login-button"
            type="submit"
            disabled={isSubmitting || code.length < 6}
          >
            {isSubmitting ? "Verifying..." : "Verify Code"}
          </button>
          <button
            type="button"
            onClick={handleBackToLogin}
            className="nav-button"
          >
            Back to login
          </button>
        </>
      )}
    </form>
  );
}