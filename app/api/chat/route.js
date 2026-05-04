export const runtime = "nodejs";

export async function POST(req) {
  try {
    const body = await req.json();

    const {
      provider = "ollama",
      model = "llama3.2:3b",
      messages = [],
    } = body;

    if (!messages || messages.length === 0) {
      return Response.json(
        { error: "No messages provided" },
        { status: 400 }
      );
    }

    if (provider === "ollama") {
      return await callOllama(model, messages);
    }

    if (provider === "gemini") {
      return await callGemini(model, messages);
    }

    return Response.json(
      { error: `Unknown provider: ${provider}` },
      { status: 400 }
    );
  } catch (error) {
    console.error("Chat route error:", error);
    return Response.json(
      {
        error: "Internal server error",
        details: error.message,
      },
      { status: 500 }
    );
  }
}

async function callOllama(model, messages) {
  try {
    const response = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        stream: false,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return Response.json(
        {
          error:
            "Ollama is not running. Please start Ollama on your computer.",
          details: errorText,
          fix: "Run: ollama serve",
        },
        { status: 503 }
      );
    }

    const data = await response.json();
    const reply =
      data?.message?.content || "No response from Ollama model.";

    return Response.json({ reply });
  } catch (error) {
    return Response.json(
      {
        error:
          "Cannot connect to Ollama. Make sure Ollama is installed and running.",
        details: error.message,
        fix: "Install from https://ollama.com then run: ollama serve",
      },
      { status: 503 }
    );
  }
}

async function callGemini(model, messages) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "your_gemini_key_here" || apiKey === "") {
    return Response.json(
      {
        error:
          "Gemini API key not set. Please add GEMINI_API_KEY to your .env.local file.",
        fix: "Get free key from https://aistudio.google.com",
      },
      { status: 400 }
    );
  }

  const geminiMessages = messages
    .filter((msg) => msg.content && msg.content.trim())
    .map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

  if (geminiMessages.length === 0) {
    return Response.json(
      { error: "No valid messages to send to Gemini" },
      { status: 400 }
    );
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: geminiMessages,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
        },
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    return Response.json(
      {
        error: "Gemini API request failed",
        details: data?.error?.message || JSON.stringify(data),
      },
      { status: response.status }
    );
  }

  const reply =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ||
    "No response from Gemini.";

  return Response.json({ reply });
}
