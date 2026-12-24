import type { ReactNode } from "react";

export const metadata = {
  title: "Fitness App API",
  description: "Backend API for the Fitness App challenge",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          backgroundColor: "#050706",
          color: "#F4F7F2",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        {children}
      </body>
    </html>
  );
}
