import type { Metadata } from "next";
import ThemeRegistry from "../theme/ThemeRegistry";
import "./globals.css";

export const metadata: Metadata = {
  title: "Task Manager - Collaborative Kanban",
  description: "Modern team-based Kanban task management application",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, backgroundColor: "#F8F9FA" }}>
        <ThemeRegistry>{children}</ThemeRegistry>
      </body>
    </html>
  );
}
