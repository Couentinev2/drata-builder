"use client";

import * as React from "react";

type Citation = { title: string; url?: string };
type ChatMsg = {
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  cta?: { label: string; href: string };
};

export type HomepageAssistantProps = {
  enabled?: boolean;
  title?: string;
  subtitle?: string;
  placeholder?: string;
  suggestedQuestions?: string[];
  ctaLabel?: string;
  ctaHref?: string;
};

export default function HomepageAssistant({
  enabled = true,
  title = "Ask Drata",
  subtitle = "Get quick answers with sources.",
  placeholder = "Ask about SOC 2, ISO 27001, HIPAA, pricing, or onboarding…",
  suggestedQuestions = [
    "What does Drata do?",
    "How does Drata help with SOC 2?",
    "What integrations does Drata support?",
  ],
  ctaLabel = "Book a demo",
  ctaHref = "/demo",
}: HomepageAssistantProps) {
  const [input, setInput] = React.useState("");
  const [isStreaming, setIsStreaming] = React.useState(false);
  const [messages, setMessages] = React.useState<ChatMsg[]>([
    {
      role: "assistant",
      content:
        "Hi! Ask me anything about Drata. I’ll answer with sources and a suggested next step.",
      cta: { label: ctaLabel, href: ctaHref },
    },
  ]);

  if (!enabled) return null;

  async function onSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    setMessages((m) => [...m, { role: "user", content: trimmed }, { role: "assistant", content: "" }]);
    setInput("");
    setIsStreaming(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });

      if (!res.ok || !res.body) throw new Error("No stream");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // We’ll stream plain text chunks, then end with a JSON “footer” line:
        // \n__JSON__{...}
        const jsonMarker = "\n__JSON__";
        const markerIndex = buffer.indexOf(jsonMarker);

        if (markerIndex >= 0) {
          const textPart = buffer.slice(0, markerIndex);
          const jsonPart = buffer.slice(markerIndex + jsonMarker.length).trim();

          // Flush remaining streamed text
          if (textPart) {
            setMessages((m) => {
              const copy = [...m];
              const last = copy[copy.length - 1];
              if (last?.role === "assistant") last.content += textPart;
              return copy;
            });
          }

          // Apply citations/cta payload
          try {
            const payload = JSON.parse(jsonPart) as {
              citations?: Citation[];
              cta?: { label: string; href: string };
            };
            setMessages((m) => {
              const copy = [...m];
              const last = copy[copy.length - 1];
              if (last?.role === "assistant") {
                last.citations = payload.citations ?? [];
                last.cta = payload.cta ?? { label: ctaLabel, href: ctaHref };
              }
              return copy;
            });
          } catch {
            // ignore footer parse errors for prototype
          }

          buffer = "";
          break;
        } else {
          // No JSON footer yet; stream text normally
          setMessages((m) => {
            const copy = [...m];
            const last = copy[copy.length - 1];
            if (last?.role === "assistant") last.content += buffer;
            return copy;
          });
          buffer = "";
        }
      }
    } catch {
      setMessages((m) => {
        const copy = [...m];
        const last = copy[copy.length - 1];
        if (last?.role === "assistant") {
          last.content =
            "Sorry — I couldn’t retrieve an answer right now. Please try again.";
          last.cta = { label: ctaLabel, href: ctaHref };
        }
        return copy;
      });
    } finally {
      setIsStreaming(false);
    }
  }

  return (
    <section className="w-full">
      <div className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-white/5 p-5 shadow-sm backdrop-blur">
        <div className="mb-4">
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          <p className="text-sm text-white/70">{subtitle}</p>
        </div>

        <div
          className="h-[360px] overflow-y-auto rounded-xl border border-white/10 bg-black/20 p-4"
          role="log"
          aria-live="polite"
        >
          <div className="space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={
                  msg.role === "user"
                    ? "flex justify-end"
                    : "flex justify-start"
                }
              >
                <div
                  className={
                    msg.role === "user"
                      ? "max-w-[85%] rounded-2xl bg-white text-black px-4 py-2 text-sm"
                      : "max-w-[85%] rounded-2xl bg-white/10 px-4 py-2 text-sm text-white"
                  }
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {msg.role === "assistant" && msg.citations?.length ? (
                    <div className="mt-3 border-t border-white/10 pt-3">
                      <p className="text-xs text-white/70">Sources</p>
                      <ul className="mt-1 space-y-1 text-xs">
                        {msg.citations.map((c, i) => (
                          <li key={i} className="text-white/80">
                            {c.url ? (
                              <a
                                className="underline underline-offset-2 hover:text-white"
                                href={c.url}
                                target="_blank"
                                rel="noreferrer"
                              >
                                {c.title}
                              </a>
                            ) : (
                              c.title
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {msg.role === "assistant" && msg.cta ? (
                    <div className="mt-3">
                      <a
                        className="inline-flex items-center rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-black hover:opacity-90"
                        href={msg.cta.href}
                      >
                        {msg.cta.label}
                      </a>
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {suggestedQuestions.slice(0, 3).map((q) => (
            <button
              key={q}
              type="button"
              className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-white/80 hover:bg-white/10"
              onClick={() => onSend(q)}
              disabled={isStreaming}
            >
              {q}
            </button>
          ))}
        </div>

        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            onSend(input);
          }}
        >
          <label className="sr-only" htmlFor="assistant-input">
            Ask a question
          </label>
          <input
            id="assistant-input"
            className="flex-1 rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/40 outline-none focus:ring-2 focus:ring-white/20"
            placeholder={placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isStreaming}
          />
          <button
            className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-black disabled:opacity-60"
            type="submit"
            disabled={isStreaming}
          >
            {isStreaming ? "…" : "Send"}
          </button>
        </form>
      </div>
    </section>
  );
}
