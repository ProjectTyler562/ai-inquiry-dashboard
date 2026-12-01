"use client";

import { useActionState, useState } from "react";
import {
  generateReplyAction,
  saveDraftAction,
  type DraftState,
  type SaveDraftState,
} from "../actions";

export type Draft = { id: string; body: string; edited: boolean };

type Props = {
  inquiryId: string;
  customerEmail: string;
  subject: string;
  draft: Draft | null;
};

/**
 * The AI-suggested reply: generate a draft, edit it, save it, then copy it or
 * open it in the owner's email app. Nothing here sends an email by itself.
 */
export function ReplyPanel({ inquiryId, customerEmail, subject, draft }: Props) {
  // The editor reports unsaved changes up here, so "Regenerate" can warn about them.
  const [dirty, setDirty] = useState(false);

  return (
    <>
      <GenerateButton
        inquiryId={inquiryId}
        hasDraft={draft !== null}
        wouldLoseEdits={dirty || (draft?.edited ?? false)}
      />
      {draft && (
        // key = a fresh editor (and fresh text) whenever a new draft arrives.
        <DraftEditor
          key={draft.id}
          inquiryId={inquiryId}
          draft={draft}
          customerEmail={customerEmail}
          subject={subject}
          onDirtyChange={setDirty}
        />
      )}
    </>
  );
}

const initialDraftState: DraftState = { error: null };

function GenerateButton({
  inquiryId,
  hasDraft,
  wouldLoseEdits,
}: {
  inquiryId: string;
  hasDraft: boolean;
  wouldLoseEdits: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    generateReplyAction.bind(null, inquiryId),
    initialDraftState,
  );

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (wouldLoseEdits && !window.confirm("Replace your edited reply with a new AI draft?")) {
          event.preventDefault();
        }
      }}
      className="mt-3"
    >
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        {pending ? "Writing a draft…" : hasDraft ? "Regenerate" : "Draft a reply with AI"}
      </button>
      <p aria-live="polite" className="mt-2 text-sm text-red-600 dark:text-red-400">
        {state.error}
      </p>
    </form>
  );
}

const initialSaveState: SaveDraftState = { error: null, saved: false };

function DraftEditor({
  inquiryId,
  draft,
  customerEmail,
  subject,
  onDirtyChange,
}: {
  inquiryId: string;
  draft: Draft;
  customerEmail: string;
  subject: string;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [text, setText] = useState(draft.body);
  // What's in the database right now, to tell whether there are unsaved changes.
  const [savedText, setSavedText] = useState(draft.body);
  const [copied, setCopied] = useState(false);

  const [state, formAction, pending] = useActionState(
    async (previous: SaveDraftState, formData: FormData) => {
      const result = await saveDraftAction(inquiryId, draft.id, previous, formData);
      if (result.saved) {
        const saved = String(formData.get("body")).trim();
        setText(saved);
        setSavedText(saved);
        onDirtyChange(false);
      }
      return result;
    },
    initialSaveState,
  );

  const dirty = text !== savedText;
  const mailto = `mailto:${customerEmail}?subject=${encodeURIComponent(
    `Re: ${subject}`,
  )}&body=${encodeURIComponent(text)}`;

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <form action={formAction} className="mt-4">
      <label htmlFor="reply-body" className="sr-only">
        Reply to {customerEmail}
      </label>
      <textarea
        id="reply-body"
        name="body"
        rows={10}
        maxLength={10_000}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          onDirtyChange(event.target.value !== savedText);
        }}
        className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm leading-relaxed text-zinc-900 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={pending || !dirty}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 shadow-sm hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
        >
          {pending ? "Saving…" : "Save changes"}
        </button>
        <button
          type="button"
          onClick={copy}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 shadow-sm hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
        <a
          href={mailto}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 shadow-sm hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
        >
          Open in email app
        </a>
        <span aria-live="polite" className="text-sm">
          {state.error ? (
            <span className="text-red-600 dark:text-red-400">{state.error}</span>
          ) : dirty ? (
            <span className="text-amber-700 dark:text-amber-400">Unsaved changes</span>
          ) : draft.edited || state.saved ? (
            <span className="text-zinc-500 dark:text-zinc-400">Saved · edited by you</span>
          ) : (
            <span className="text-zinc-500 dark:text-zinc-400">AI draft, not yet edited</span>
          )}
        </span>
      </div>
    </form>
  );
}
