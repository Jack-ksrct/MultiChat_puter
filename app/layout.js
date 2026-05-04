import "./globals.css";

export const metadata = {
  title: "Multi-Model AI Chat",
  description:
    "AI chat with GPT, Claude, Grok, Gemini, and Qwen through Puter.js",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <head>
        <script
          src="https://js.puter.com/v2/"
          defer
        ></script>
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
