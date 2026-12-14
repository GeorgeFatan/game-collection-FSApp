import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style/LoginPage.css";

interface FieldErrors {
  email?: string;
  password?: string;
  code?: string; // pentru erorile cand nu punem codul 2fa
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [requires2FA, setRequires2FA] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  // validare inputuri
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const navigate = useNavigate();

  //show hide password
  const [showPassword, setShowPassword] = useState(false);

  function completeLogin(data: { access_token: string; user: unknown }) {
    localStorage.setItem("token", data.access_token);
    localStorage.setItem("user", JSON.stringify(data.user));
    window.dispatchEvent(new Event("storage"));
    navigate("/shelf");
  }

  // functie de validare a inputurilor
  function validateFormInput(): boolean {
    const newErrors: FieldErrors = {};

    if (!requires2FA) {
      if (!email.trim()) {
        newErrors.email = "Te rog să introduci emailul";
      }
      if (!password.trim()) {
        newErrors.password = "Te rog să introduci parola";
      }
    } else if (!code.trim()) {
      newErrors.code = "Te rog să introduci codul de verificare";
    }

    setFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!validateFormInput()) {
      return; // daca nu trece validarea
    }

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
            body: JSON.stringify({ email: email.trim(), password }),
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
            body: JSON.stringify({ email: email.trim(), code }),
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
    setFieldErrors({});
  }

  function handleBackToMainPage() {
    navigate("/");
  }

  return (
    <form onSubmit={handleSubmit} className="login-form" noValidate>
      <h2 className="login-title">
        {requires2FA
          ? "Enter your 6-digit verification code"
          : "Please login to your account...."}
      </h2>

      {errorMsg && <p className="login-error">{errorMsg}</p>}
      {!requires2FA ? (
        <>
          <div className="input-group">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              className="login-input"
            />
            {fieldErrors.email && (
              <span className="field-error">{fieldErrors.email}</span>
            )}
          </div>
          <div className="input-group">
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      password: undefined,
                    }));
                  }
                }}
                className="login-input password-input"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="show-password-button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                ) : (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                )}
              </button>
            </div>
            {fieldErrors.password && (
              <span className="field-error">{fieldErrors.password}</span>
            )}
          </div>
          <button
            className="nav-button login-button"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Checking..." : "Login"}
          </button>
          <button
            className="nav-button"
            onClick={handleBackToMainPage}
            type="button"
          >
            Back to Main Page
          </button>
        </>
      ) : (
        <>
          <p className="login-subtitle">Code sent for {email}</p>
          <div className="input-group">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="6-digit code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, ""));
                if (fieldErrors.code) {
                  setFieldErrors((prev) => ({ ...prev, code: undefined }));
                }
              }}
              className="login-input"
            />
            {fieldErrors.code && (
              <span className="field-error">{fieldErrors.code}</span>
            )}
          </div>
          <button
            className="nav-button login-button"
            type="submit"
            disabled={isSubmitting}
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
