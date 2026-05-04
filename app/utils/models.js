export const MODEL_OPTIONS = [
  {
    id: "auto",
    label: "Auto",
    provider: "auto",
    model: "auto",
    badge: "Smart",
    badgeColor: "green",
    description: "Automatically picks a Puter model for your prompt",
    icon: "✨",
  },
  {
    id: "gpt-nano",
    label: "GPT 5.4 Nano",
    provider: "puter",
    model: "openai/gpt-5.4-nano",
    aliases: ["gpt-5.4-nano"],
    badge: "Puter",
    badgeColor: "green",
    description: "Fast OpenAI model through Puter",
    icon: "🤖",
  },
  {
    id: "gpt-chat",
    label: "GPT 5.2 Chat",
    provider: "puter",
    model: "openai/gpt-5.2-chat",
    aliases: ["gpt-5.2-chat"],
    badge: "Puter",
    badgeColor: "green",
    description: "OpenAI chat model through Puter",
    icon: "🧠",
  },
  {
    id: "claude-sonnet",
    label: "Claude Sonnet 4.5",
    provider: "puter",
    model: "anthropic/claude-sonnet-4-5",
    aliases: ["claude-sonnet-4-5"],
    badge: "Puter",
    badgeColor: "purple",
    description: "Anthropic Claude through Puter",
    icon: "🎭",
  },
  {
    id: "claude-haiku-45",
    label: "Claude Haiku 4.5",
    provider: "puter",
    model: "anthropic/claude-haiku-4-5",
    aliases: ["claude-haiku-4-5"],
    badge: "Puter",
    badgeColor: "purple",
    description: "Fast Claude model through Puter",
    icon: "⚡",
  },
  {
    id: "grok",
    label: "Grok 4.1 Fast",
    provider: "puter",
    model: "x-ai/grok-4-1-fast",
    aliases: ["grok-4-1-fast"],
    badge: "Puter",
    badgeColor: "blue",
    description: "xAI Grok model through Puter",
    icon: "🚀",
  },
  {
    id: "gemini-flash",
    label: "Gemini 2.5 Flash",
    provider: "puter",
    model: "google/gemini-2.5-flash",
    aliases: ["gemini-2.5-flash"],
    badge: "Puter",
    badgeColor: "yellow",
    description: "Google Gemini through Puter",
    icon: "✨",
  },
  {
    id: "gemini-flash-lite",
    label: "Gemini 2.5 Flash Lite",
    provider: "puter",
    model: "google/gemini-2.5-flash-lite",
    aliases: ["gemini-2.5-flash-lite"],
    badge: "Puter",
    badgeColor: "yellow",
    description: "Fast Gemini model through Puter",
    icon: "🌟",
  },
  {
    id: "llama-maverick",
    label: "Llama 4 Maverick",
    provider: "puter",
    model: "meta-llama/llama-4-maverick",
    aliases: ["llama-4-maverick"],
    badge: "Puter",
    badgeColor: "orange",
    description: "Meta Llama model through Puter",
    icon: "🦙",
  },
  {
    id: "llama-fast",
    label: "Llama 3.1 8B",
    provider: "puter",
    model: "meta-llama/llama-3.1-8b-instruct",
    aliases: ["llama-3.1-8b-instruct"],
    badge: "Puter",
    badgeColor: "orange",
    description: "Fast lightweight Llama model through Puter",
    icon: "🦙",
  },
  {
    id: "gemma-31b",
    label: "Gemma 4 31B",
    provider: "puter",
    model: "google/gemma-4-31b-it",
    aliases: ["gemma-4-31b-it"],
    badge: "Puter",
    badgeColor: "yellow",
    description: "Google Gemma open model through Puter",
    icon: "💎",
  },
  {
    id: "gemma-26b",
    label: "Gemma 4 26B",
    provider: "puter",
    model: "google/gemma-4-26b-a4b-it",
    aliases: ["gemma-4-26b-a4b-it"],
    badge: "Puter",
    badgeColor: "yellow",
    description: "Efficient Gemma model through Puter",
    icon: "💎",
  },
  {
    id: "qwen-coder",
    label: "Qwen Coder Plus",
    provider: "puter",
    model: "qwen/qwen3-coder-plus",
    aliases: ["qwen3-coder-plus"],
    badge: "Puter",
    badgeColor: "blue",
    description: "Qwen coding model through Puter",
    icon: "🐉",
  },
];

export const BADGE_COLORS = {
  green: "badge-green",
  purple: "badge-purple",
  blue: "badge-blue",
  yellow: "badge-yellow",
  orange: "badge-orange",
};

export function getModelById(id) {
  return MODEL_OPTIONS.find((model) => model.id === id);
}

export function chooseAutoModel(prompt) {
  const text = prompt.toLowerCase();
  const words = text.match(/[a-z0-9]+/g) || [];

  const codingWords = [
    "code",
    "bug",
    "error",
    "debug",
    "function",
    "component",
    "react",
    "next",
    "javascript",
    "python",
    "api",
    "css",
    "html",
    "sql",
  ];

  const reasoningWords = [
    "explain",
    "why",
    "reason",
    "compare",
    "analyze",
    "plan",
    "architecture",
    "essay",
    "write",
    "rewrite",
  ];

  const googleWords = [
    "gemini",
    "google",
    "summarize",
    "extract",
    "classify",
  ];

  const quickWords = [
    "hi",
    "hello",
    "thanks",
    "ok",
    "yes",
    "no",
    "short",
    "quick",
  ];

  if (text.includes("llama")) {
    return {
      option: getModelById("llama-maverick"),
      reason: "Llama-specific prompt",
    };
  }

  if (text.includes("gemma")) {
    return {
      option: getModelById("gemma-31b"),
      reason: "Gemma-specific prompt",
    };
  }

  if (codingWords.some((word) => text.includes(word))) {
    return {
      option: getModelById("qwen-coder"),
      reason: "coding/debugging prompt",
    };
  }

  if (reasoningWords.some((word) => text.includes(word))) {
    return {
      option: getModelById("claude-sonnet"),
      reason: "reasoning or writing prompt",
    };
  }

  if (googleWords.some((word) => text.includes(word))) {
    return {
      option: getModelById("gemini-flash"),
      reason: "summarization/classification style prompt",
    };
  }

  if (prompt.length < 80 && quickWords.some((word) => words.includes(word))) {
    return {
      option: getModelById("gemini-flash-lite"),
      reason: "short or lightweight prompt",
    };
  }

  return {
    option: getModelById("gpt-nano"),
    reason: "general chat prompt",
  };
}
