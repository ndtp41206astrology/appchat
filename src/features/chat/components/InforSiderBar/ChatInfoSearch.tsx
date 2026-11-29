import { ArrowLeft } from "lucide-react";
import { MessageSearch } from "../MessageSearch.tsx";
import type { ChatInfoSearchProps } from "../../types/chat.ts";

export const ChatInfoSearch = ({
  messages,
  query,
  onQueryChange,
  onBack,
  onClose,
  onSelectSearchMessage,
}: ChatInfoSearchProps) => {
  const keyword = query.trim().toLocaleLowerCase();
  const matchedMessages = keyword
    ? messages.filter((message) =>
        (message.mes ?? "").toLocaleLowerCase().includes(keyword),
      )
    : [];

  return (
    <>
      <div
        style={{ borderColor: "var(--border)" }}
        className="flex h-14 shrink-0 items-center justify-between border-b px-3"
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Quay lại thông tin cuộc trò chuyện"
            style={{ color: "var(--text-h)" }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-[var(--bg)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <h2
            style={{ color: "var(--text-h)" }}
            className="text-sm font-semibold"
          >
            Tìm kiếm tin nhắn
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thông tin cuộc trò chuyện"
          style={{ color: "var(--text)" }}
          className="rounded-lg px-2 py-1 text-xs font-medium transition hover:opacity-80"
        >
          ✕
        </button>
      </div>

      <div className="shrink-0 border-b border-[var(--border)] pb-2">
        <MessageSearch
          query={query}
          resultCount={matchedMessages.length}
          onQueryChange={onQueryChange}
          autoFocus
        />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {!keyword ? (
          <p className="py-8 text-center text-xs opacity-70">
            Tìm kiếm tin nhắn.
          </p>
        ) : matchedMessages.length === 0 ? null : (
          <ul className="space-y-2">
            {matchedMessages.map((msg) => (
              <li key={msg.id}>
                <button
                  type="button"
                  onClick={() => onSelectSearchMessage?.(msg)}
                  style={{
                    backgroundColor: "var(--bg)",
                    borderColor: "var(--border)",
                  }}
                  className="w-full rounded-xl border p-2.5 text-left transition hover:border-[var(--accent-border)]"
                >
                  <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                    <span
                      style={{ color: "var(--text-h)" }}
                      className="truncate font-semibold"
                    >
                      {msg.name}
                    </span>
                    {msg.createAt && (
                      <span className="shrink-0 opacity-70">
                        {msg.createAt}
                      </span>
                    )}
                  </div>
                  <p className="line-clamp-2 break-words text-xs">{msg.mes}</p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
};
