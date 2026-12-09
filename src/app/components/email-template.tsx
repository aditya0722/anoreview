import * as React from "react";

interface EmailTemplateProps {
  userName: string;
  verificationCode: string;
}

export function EmailTemplate({
  userName,
  verificationCode,
}: EmailTemplateProps) {
  return (
    <div
      style={{
        fontFamily: "Arial, sans-serif",
        maxWidth: "500px",
        margin: "0 auto",
        padding: "30px 20px",
        color: "#333",
        backgroundColor: "#ffffff",
      }}
    >
      <h2 style={{ color: "#222" }}>Verify Your Email Address</h2>

      <p>Hi {userName},</p>

      <p>
        Thank you for signing up! Please use the verification code below to
        verify your email address.
      </p>

      <div
        style={{
          backgroundColor: "#f4f4f5",
          padding: "20px",
          textAlign: "center",
          borderRadius: "8px",
          margin: "25px 0",
        }}
      >
        <h1
          style={{
            fontSize: "32px",
            letterSpacing: "8px",
            color: "#2563eb",
            margin: 0,
          }}
        >
          {verificationCode}
        </h1>
      </div>

      <p>This verification code will expire in 10 minutes.</p>

      <p>If you didn't create an account, you can safely ignore this email.</p>

      <p style={{ marginTop: "30px" }}>
        Best regards,
        <br />
        <strong>Your Team</strong>
      </p>
    </div>
  );
}
