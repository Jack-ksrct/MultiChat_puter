"use client";

import { useState } from "react";

function formatContent(content) {
  const lines = content.split("\n");
  const elements = [];
  let codeBlock = [];
  let inCode = false;
  let codeLanguage = "";
  let keyCounter = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith("```")) {
      if (!inCode) {
        inCode = true;
        codeLanguage = line.slice(3).trim();
      } else {
        elements.push(
          <div key={keyCounter++} className="code-block-wrap">
            {codeLanguage && (
              <div className="code-label">
                <span>
                  {codeLanguage}
                </span>
              </div>
            )}
            <pre
              className={`code-block ${codeLanguage ? "has-label" : ""}`}
            >
              <code>{codeBlock.join("\n")}</code>
            </pre>
          </div>
        );
        codeBlock = [];
        inCode = false;
        codeLanguage = "";
      }
      continue;
    }

    if (inCode) {
      codeBlock.push(line);
      continue;
    }

    if (line.startsWith("### ")) {
      elements.push(
        <h3
          key={keyCounter++}
          className="message-heading small"
        >
          {line.slice(4)}
        </h3>
      );
    } else if (line.startsWith("## ")) {
      elements.push(
        <h2
          key={keyCounter++}
          className="message-heading medium"
        >
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith("# ")) {
      elements.push(
        <h1
          key={keyCounter++}
          className="message-heading large"
        >
          {line.slice(2)}
        </h1>
      );
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      elements.push(
        <li
          key={keyCounter++}
          className="message-list-item disc"
        >
          {line.slice(2)}
        </li>
      );
    } else if (line.match(/^\d+\. /)) {
      const text = line.replace(/^\d+\. /, "");
      elements.push(
        <li
          key={keyCounter++}
          className="message-list-item decimal"
        >
          {text}
        </li>
      );
    } else if (line === "") {
      elements.push(<br key={keyCounter++} />);
    } else {
      const parts = line.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
      const formatted = parts.map((part, idx) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={idx}>
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("*") && part.endsWith("*")) {
          return (
            <em key={idx}>
              {part.slice(1, -1)}
            </em>
          );
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
          <code key={idx} className="inline-code">
              {part.slice(1, -1)}
            </code>
          );
        }
        return part;
      });

      elements.push(
        <p key={keyCounter++} className="message-paragraph">
          {formatted}
        </p>
      );
    }
  }

  return elements;
}

export default function Message({ message }) {
  const [copied, setCopied] = useState(false);

  const isUser = message.role === "user";
  const isError = message.role === "error";

  function copyMessage() {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      className={`message-row ${isUser ? "user-row" : ""}`}
    >
      <div
        className={`avatar ${isUser ? "user" : isError ? "error" : "assistant"}`}
      >
        {isUser ? "ME" : isError ? "!" : "AI"}
      </div>

      <div
        className={`message-bubble ${
          isUser ? "user" : isError ? "error" : "assistant"
        }`}
      >
        {isUser ? (
          <p className="message-paragraph">{message.content}</p>
        ) : (
          <div>{formatContent(message.content)}</div>
        )}

        {!isUser && !isError && (
          <button
            onClick={copyMessage}
            className="copy-button"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        )}
      </div>
    </div>
  );
}
