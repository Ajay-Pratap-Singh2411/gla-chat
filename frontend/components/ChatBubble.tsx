"use client";

interface ChatBubbleProps {
  role: "user" | "assistant";
  content: string;
  timestamp?: Date;
}

export default function ChatBubble({ role, content, timestamp }: ChatBubbleProps) {
  const isUser = role === "user";

  const formatTime = (date?: Date) => {
    if (!date) return "";
    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Parse inline markdown (**bold**, *italic*, `code`, [text](url))
  const renderInline = (text: string): React.ReactNode[] => {
    const tokenRegex =
      /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|\*[^*]+\*)/g;
    const parts = text.split(tokenRegex);

    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        return (
          <strong
            key={idx}
            className={isUser ? "font-semibold" : "font-semibold text-gray-900"}
          >
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        return (
          <code
            key={idx}
            className={
              isUser
                ? "px-1 py-0.5 rounded bg-white/20 text-xs font-mono"
                : "px-1.5 py-0.5 rounded bg-gray-100 text-gray-800 text-xs font-mono"
            }
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        return (
          <a
            key={idx}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className={
              isUser
                ? "underline font-medium"
                : "text-blue-600 underline hover:text-blue-800 font-medium"
            }
          >
            {linkMatch[1]}
          </a>
        );
      }
      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return (
          <em key={idx} className="italic">
            {part.slice(1, -1)}
          </em>
        );
      }
      return part;
    });
  };

  // Convert markdown formatting to JSX
  const renderContent = (text: string) => {
    const lines = text.split("\n");
    const elements: React.ReactNode[] = [];
    let listItems: { type: "ul" | "ol"; content: string }[] = [];

    const flushList = (keyPrefix: string) => {
      if (listItems.length === 0) return;
      const listType = listItems[0].type;
      const ListTag = listType === "ul" ? "ul" : "ol";
      elements.push(
        <ListTag
          key={`${keyPrefix}-list`}
          className={`my-1.5 space-y-1 pl-5 ${
            listType === "ul" ? "list-disc" : "list-decimal"
          }`}
        >
          {listItems.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInline(item.content)}
            </li>
          ))}
        </ListTag>
      );
      listItems = [];
    };

    lines.forEach((rawLine, i) => {
      const line = rawLine.trimEnd();
      const trimmed = line.trim();

      const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
      if (ulMatch) {
        if (listItems.length > 0 && listItems[0].type !== "ul") {
          flushList(`pre-${i}`);
        }
        listItems.push({ type: "ul", content: ulMatch[1] });
        return;
      }

      const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
      if (olMatch) {
        if (listItems.length > 0 && listItems[0].type !== "ol") {
          flushList(`pre-${i}`);
        }
        listItems.push({ type: "ol", content: olMatch[1] });
        return;
      }

      flushList(`line-${i}`);

      if (trimmed === "") {
        return;
      }

      if (/^[-*_]{3,}$/.test(trimmed)) {
        elements.push(<hr key={i} className="my-3 border-gray-200" />);
        return;
      }

      const h3Match = trimmed.match(/^###\s+(.+)$/);
      if (h3Match) {
        elements.push(
          <h3
            key={i}
            className={`text-sm font-bold mt-3 mb-1 ${
              isUser ? "text-white" : "text-[#1e3a8a]"
            }`}
          >
            {renderInline(h3Match[1])}
          </h3>
        );
        return;
      }

      const h2Match = trimmed.match(/^##\s+(.+)$/);
      if (h2Match) {
        elements.push(
          <h2
            key={i}
            className={`text-base font-bold mt-3 mb-1.5 ${
              isUser ? "text-white" : "text-[#1e3a8a]"
            }`}
          >
            {renderInline(h2Match[1])}
          </h2>
        );
        return;
      }

      const h1Match = trimmed.match(/^#\s+(.+)$/);
      if (h1Match) {
        elements.push(
          <h1
            key={i}
            className={`text-lg font-bold mt-3 mb-2 ${
              isUser ? "text-white" : "text-[#1e3a8a]"
            }`}
          >
            {renderInline(h1Match[1])}
          </h1>
        );
        return;
      }

      elements.push(
        <p key={i} className="my-1 leading-relaxed">
          {renderInline(trimmed)}
        </p>
      );
    });

    flushList("end");
    return elements;
  };

  return (
    <div
      className={`flex message-enter ${isUser ? "justify-end" : "justify-start"} mb-4`}
    >
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-[#1e3a8a] flex items-center justify-center mr-2 mt-1 flex-shrink-0 shadow-sm">
          <span className="text-white text-xs font-bold">GB</span>
        </div>
      )}

      <div className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
        {!isUser && (
          <span className="text-xs text-gray-500 mb-1 ml-1 font-medium">GLA Buddy</span>
        )}
        <div
          className={`${
            isUser
              ? "chat-bubble-user"
              : "chat-bubble-bot"
          } text-sm leading-relaxed`}
        >
          <div className={isUser ? "" : "prose prose-sm max-w-none"}>
            {renderContent(content)}
          </div>
        </div>
        {timestamp && (
          <span className="text-xs text-gray-400 mt-1 mx-1">
            {formatTime(timestamp)}
          </span>
        )}
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center ml-2 mt-1 flex-shrink-0 shadow-sm">
          <span className="text-blue-700 text-xs font-bold">You</span>
        </div>
      )}
    </div>
  );
}
