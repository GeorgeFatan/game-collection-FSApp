import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style/RegisterPage.css";

interface FieldErrors {
  username?: string;
  email?: string;
  password?: string;
}

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  function validateRegisterInput(): boolean {
    const newErrors: FieldErrors = {};
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();

    if (!trimmedUsername) {
      newErrors.username = "Te rog să introduci numele de utilizator";
    } else if (trimmedUsername.length < 3) {
      newErrors.username = "Username-ul trebuie să aibă cel puțin 3 caractere";
    }

    if (!trimmedEmail) {
      newErrors.email = "Te rog să introduci emailul";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      newErrors.email = "Te rog să introduci o adresă de email validă";
    }

    if (!password.trim()) {
      newErrors.password = "Te rog să introduci parola";
    }

    setFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!validateRegisterInput()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const trimmedUsername = username.trim();
      const trimmedEmail = email.trim();

      const res = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/auth/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: trimmedUsername,
            email: trimmedEmail,
            password,
          }),
        },
      );

      if (!res.ok) {
        const error = await res.json();
        setErrorMsg(error.message || "Registration failed");
        return;
      }

      navigate("/login");
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleBackToMainPage() {
    navigate("/");
  }

  return (
    <form className="register-form" onSubmit={handleRegister} noValidate>
      <h2 className="register-title">Please register your account....</h2>

      {errorMsg && <p className="field-error">{errorMsg}</p>}

      <div className="input-group">
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            if (fieldErrors.username) {
              setFieldErrors((prev) => ({ ...prev, username: undefined }));
            }
          }}
          className="register-input"
        />
        {fieldErrors.username && (
          <span className="field-error">{fieldErrors.username}</span>
        )}
      </div>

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
          className="register-input"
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
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
            className="register-input password-input"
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
        className="nav-button register-button"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Registering..." : "Register"}
      </button>
      <button
        className="nav-button"
        onClick={handleBackToMainPage}
        type="button"
      >
        Back to Main Page
      </button>
    </form>
  );
}
