
import { CircleCheck, CircleX } from "lucide-react";

function PasswordStrength({ password = "", isVisible = false }) {
  const passwordRules = [
    {
      label: "Minimum 8 characters",
      valid: password.length >= 8,
    },
    {
      label: "At least one uppercase letter (A-Z)",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "At least one lowercase letter (a-z)",
      valid: /[a-z]/.test(password),
    },
    {
      label: "At least one number (0-9)",
      valid: /[0-9]/.test(password),
    },
    {
      label: "At least one special character (!@#$)",
      valid: /[^A-Za-z0-9]/.test(password),
    },
  ];

  if (!isVisible || password.length === 0) {
    return null;
  }

  return (
    <div className="mt-2 space-y-2 px-1">
      <p className="text-sm font-medium text-slate-700">
        Password must contain:
      </p>

      <ul className="space-y-2">
        {passwordRules.map((rule) => (
          <li
            key={rule.label}
            className="flex items-center gap-2 text-sm"
          >
            {rule.valid ? (
              <CircleCheck
                size={17}
                strokeWidth={2}
                className="shrink-0 text-green-600"
              />
            ) : (
              <CircleX
                size={17}
                strokeWidth={2}
                className="shrink-0 text-red-600"
              />
            )}

            <span
              className={
                rule.valid ? "text-green-700" : "text-red-600"
              }
            >
              {rule.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PasswordStrength;
