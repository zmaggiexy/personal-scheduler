import React from "react";
import { sectionStyle } from "../styles";

type SectionCardProps = {
  title: string;
  children: React.ReactNode;
  rightSlot?: React.ReactNode;
};

export default function SectionCard({
  title,
  children,
  rightSlot,
}: SectionCardProps) {
  return (
    <section style={sectionStyle}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          marginBottom: "16px",
        }}
      >
        <h2 style={{ margin: 0 }}>{title}</h2>
        {rightSlot}
      </div>

      {children}
    </section>
  );
}