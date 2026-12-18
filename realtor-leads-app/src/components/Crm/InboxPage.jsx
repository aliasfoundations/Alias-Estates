import React, { useEffect, useRef, useState } from 'react';
import { Send, MessageSquare } from 'lucide-react';

export default function InboxPage({ messages, onSendMessage, onMarkRead }) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    onMarkRead?.();
  }, [messages.length, onMarkRead]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!draft.trim() || sending) return;
    setSending(true);
    try {
      await onSendMessage(draft.trim());
      setDraft('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
          Message <span className="font-playfair-accent">Inbox</span>
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Direct messages between you and your ALIAS Estates team.
        </p>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-3xl overflow-hidden flex flex-col h-[540px]">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#FF184C] text-white flex items-center justify-center">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-bold text-gray-900">ALIAS Estates Team</div>
            <div className="text-xs text-emerald-600 font-medium">Direct Client Support</div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FAFAFA]">
          {messages.length === 0 ? (
            <div className="text-center text-sm text-gray-400 py-12">
              No messages yet. Say hello to the ALIAS team below!
            </div>
          ) : (
            messages.map((msg) => {
              const isClient = msg.sender_role === 'CLIENT';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isClient ? 'items-end' : 'items-start'}`}
                >
                  <div className="text-[11px] font-medium text-gray-400 mb-1 px-1">
                    {isClient ? 'You' : msg.sender_name}
                  </div>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isClient
                        ? 'bg-[#FF184C] text-white rounded-br-sm'
                        : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'
                    }`}
                  >
                    {msg.body}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-4 bg-white border-t border-gray-100 flex items-center gap-3"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a message to ALIAS Estates..."
            className="flex-1 px-4 py-2.5 rounded-full border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
          />
          <button
            type="submit"
            disabled={sending || !draft.trim()}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold bg-[#FF184C] hover:bg-[#E01442] text-white disabled:opacity-50 transition cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
