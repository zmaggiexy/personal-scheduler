import React from "react";

export const pageStyle: React.CSSProperties = {
  minHeight: "100vh",
  background: "#f6f7fb",
  padding: "32px 20px",
  fontFamily: "Arial, sans-serif",
};

export const containerStyle: React.CSSProperties = {
  maxWidth: "960px",
  margin: "0 auto",
};

export const sectionStyle: React.CSSProperties = {
  marginBottom: "24px",
  padding: "20px",
  border: "1px solid #e5e7eb",
  borderRadius: "16px",
  background: "#ffffff",
  boxShadow: "0 6px 18px rgba(0, 0, 0, 0.04)",
};

export const cardStyle: React.CSSProperties = {
  border: "1px solid #e5e7eb",
  borderRadius: "14px",
  padding: "16px",
  background: "#ffffff",
  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.03)",
};

export const taskCardStyle: React.CSSProperties = {
  ...cardStyle,
  background: "#fcfcfd",
};

export const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  border: "1px solid #d1d5db",
  borderRadius: "10px",
  fontSize: "14px",
  background: "#fff",
};

export const primaryButtonStyle: React.CSSProperties = {
  background: "#111827",
  color: "#fff",
  border: "none",
  borderRadius: "10px",
  padding: "10px 14px",
  cursor: "pointer",
  fontSize: "14px",
};

export const secondaryButtonStyle: React.CSSProperties = {
  background: "#f3f4f6",
  color: "#111827",
  border: "1px solid #d1d5db",
  borderRadius: "10px",
  padding: "10px 14px",
  cursor: "pointer",
  fontSize: "14px",
};

export const fieldGroupStyle: React.CSSProperties = {
  display: "grid",
  gap: "6px",
};

export const fieldLabelStyle: React.CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  color: "#374151",
};