import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style/RegisterPage.css";

interface FieldErrors {
  email?: string;
  password?: string;
}

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  function validateRegisterInput(): boolean {
    const newErrors: FieldErrors = {};

    if (!email.trim()) {
      newErrors.email = "Te rog să introduci emailul";
    }
    if (!password.trim()) {
      newErrors.password = "Te rog să introduci parola";
    }

    setFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();

    if (!validateRegisterInput()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/auth/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
        },
      );

      if (!res.ok) {
        const error = await res.json();
        alert(error.message || "Registration failed");
        return;
      }

      navigate("/login");
    } catch {
      alert("Network error. Please try again.");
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
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }
          }}
          className="register-input"
        />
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
