"use client";

import React, { useState, useRef } from "react";
import { id } from "@instantdb/react";
import db from "../lib/db";

function App() {
  const { isLoading, user, error } = db.useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-neutral-500">Loading…</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <p className="text-red-600">Error: {error.message}</p>
      </div>
    );
  }

  // #region agent log
  fetch("http://127.0.0.1:7519/ingest/6dfc892c-ea98-4dfe-b1f1-30626d05baba", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "1eac3b" },
    body: JSON.stringify({
      sessionId: "1eac3b",
      location: "page.tsx:App:return",
      message: "auth branch (post-fix)",
      data: { hasUser: !!user, rendering: user ? "Main" : "Login" },
      timestamp: Date.now(),
      hypothesisId: "A",
      runId: "post-fix",
    }),
  }).catch(() => {});
  // #endregion

  if (user) {
    return <Main user={user} />;
  }
  return <Login />;
}

function Login() {
  const [sentEmail, setSentEmail] = useState("");

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-50 p-4">
      <div className="w-full max-w-sm rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
        {!sentEmail ? (
          <EmailStep onSendEmail={setSentEmail} />
        ) : (
          <CodeStep sentEmail={sentEmail} />
        )}
      </div>
    </div>
  );
}

function EmailStep({ onSendEmail }: { onSendEmail: (email: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const inputEl = inputRef.current!;
    const email = inputEl.value.trim();
    onSendEmail(email);
    db.auth.sendMagicCode({ email }).catch((err) => {
      const msg = err?.body?.message ?? err?.message ?? "Unknown error";
      const hint = msg.toLowerCase().includes("unauthorized")
        ? " Enable Magic Code in the InstantDB dashboard (Auth) for this app."
        : "";
      alert("Failed to send code: " + msg + hint);
      onSendEmail("");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
      <h2 className="text-xl font-semibold text-stone-800">Log in</h2>
      <p className="text-sm text-stone-600">
        Enter your email and we’ll send you a verification code. We’ll create an
        account if you don’t have one.
      </p>
      <input
        ref={inputRef}
        type="email"
        className="w-full rounded border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-600 focus:outline-none focus:ring-1 focus:ring-amber-600"
        placeholder="you@example.com"
        required
        autoFocus
      />
      <button
        type="submit"
        className="w-full rounded bg-amber-700 px-3 py-2 font-medium text-white hover:bg-amber-800 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:ring-offset-2"
      >
        Send code
      </button>
    </form>
  );
}

function CodeStep({ sentEmail }: { sentEmail: string }) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const inputEl = inputRef.current!;
    const code = inputEl.value.trim();
    db.auth.signInWithMagicCode({ email: sentEmail, code }).catch((err) => {
      inputEl.value = "";
      const msg = err?.body?.message ?? err?.message ?? "Invalid code";
      const hint = msg.toLowerCase().includes("unauthorized")
        ? " Enable Magic Code in the InstantDB dashboard (Auth) for this app."
        : "";
      alert(msg + hint);
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
      <h2 className="text-xl font-semibold text-stone-800">Enter your code</h2>
      <p className="text-sm text-stone-600">
        We sent an email to <strong>{sentEmail}</strong>. Paste the code from
        that email below.
      </p>
      <input
        ref={inputRef}
        type="text"
        className="w-full rounded border border-stone-300 px-3 py-2 font-mono text-stone-800 focus:border-amber-600 focus:outline-none focus:ring-1 focus:ring-amber-600"
        placeholder="123456"
        required
        autoFocus
      />
      <button
        type="submit"
        className="w-full rounded bg-amber-700 px-3 py-2 font-medium text-white hover:bg-amber-800 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:ring-offset-2"
      >
        Verify code
      </button>
    </form>
  );
}

function useProfile(userId: string | undefined) {
  const { data, isLoading, error } = db.useQuery(
    userId
      ? {
          profiles: {
            $: { where: { "user.id": userId } },
          },
        }
      : null
  );
  const profile = data?.profiles?.[0];
  return { profile, isLoading, error };
}

function Main({ user }: { user: { id: string; email?: string } }) {
  const [profileJustCreated, setProfileJustCreated] = useState(false);
  const { profile, isLoading: profileLoading } = useProfile(user.id);
  // #region agent log
  if (typeof window !== "undefined") {
    fetch("http://127.0.0.1:7519/ingest/6dfc892c-ea98-4dfe-b1f1-30626d05baba", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "1eac3b" },
      body: JSON.stringify({
        sessionId: "1eac3b",
        location: "page.tsx:Main:render",
        message: "Main profile state",
        data: { hasProfile: !!profile, profileLoading, profileJustCreated, userId: user.id?.slice(0, 8) },
        timestamp: Date.now(),
        hypothesisId: "H2",
      }),
    }).catch(() => {});
  }
  // #endregion
  if (profileLoading && !profileJustCreated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-neutral-500">Loading…</p>
      </div>
    );
  }

  const showMain = profile || profileJustCreated;
  if (!showMain) {
    return <SetupProfile userId={user.id} onSuccess={() => setProfileJustCreated(true)} />;
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white px-4 py-3 shadow-sm">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <h1 className="text-lg font-semibold text-stone-800">Poetry Share</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-stone-600">{user.email}</span>
            <button
              type="button"
              onClick={() => db.auth.signOut()}
              className="rounded border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-50"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8">
        <ComposeForm profileId={profile?.id ?? user.id} />
        <PoemList />
      </main>
    </div>
  );
}

function SetupProfile({ userId, onSuccess }: { userId: string; onSuccess?: () => void }) {
  const [displayName, setDisplayName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = displayName.trim() || "Anonymous";
    setSubmitting(true);
    const log = (loc: string, data: Record<string, unknown>) => {
      fetch("http://127.0.0.1:7519/ingest/6dfc892c-ea98-4dfe-b1f1-30626d05baba", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "1eac3b" },
        body: JSON.stringify({ sessionId: "1eac3b", location: loc, message: "profile flow", data, timestamp: Date.now(), hypothesisId: "H2" }),
      }).catch(() => {});
    };
    try {
      log("SetupProfile:beforeTransact", { userId: userId.slice(0, 8) });
      await db.transact(
        db.tx.profiles[userId]
          .update({ displayName: name })
          .link({ user: userId })
      );
      log("SetupProfile:afterTransactResolved", { userId: userId.slice(0, 8) });
      onSuccess?.();
    } catch (err: unknown) {
      // #region agent log
      const errObj = err && typeof err === "object" ? err as Record<string, unknown> : {};
      const topLevelMessage = typeof errObj?.message === "string" ? errObj.message : undefined;
      const body = errObj?.body && typeof errObj.body === "object" && errObj.body !== null ? errObj.body as Record<string, unknown> : undefined;
      fetch("http://127.0.0.1:7519/ingest/6dfc892c-ea98-4dfe-b1f1-30626d05baba", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "1eac3b" },
        body: JSON.stringify({
          sessionId: "1eac3b",
          location: "page.tsx:SetupProfile:catch",
          message: "create profile error (post-fix)",
          data: {
            errMessage: (err instanceof Error ? err.message : undefined) ?? topLevelMessage ?? body?.message ?? String(err),
            errHint: errObj?.hint,
            errBody: body,
            userId: userId?.slice(0, 8),
            runId: "post-fix",
          },
          timestamp: Date.now(),
          hypothesisId: "H1",
        }),
      }).catch(() => {});
      // #endregion
      const message =
        (err instanceof Error ? err.message : undefined) ??
        (typeof errObj?.message === "string" ? errObj.message : undefined) ??
        (body && typeof body.message === "string" ? body.message : undefined) ??
        "Failed to create profile";
      const hint = typeof errObj?.hint === "string" ? errObj.hint : undefined;
      alert(hint ? `${message}\n\n${hint}` : message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-50 p-4">
      <div className="w-full max-w-sm rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-stone-800">Set your name</h2>
        <p className="mt-1 text-sm text-stone-600">
          How should we display you when you post poems?
        </p>
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col space-y-4">
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full rounded border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-600 focus:outline-none focus:ring-1 focus:ring-amber-600"
            placeholder="Display name (optional)"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded bg-amber-700 px-3 py-2 font-medium text-white hover:bg-amber-800 disabled:opacity-50"
          >
            {submitting ? "Saving…" : "Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}

function ComposeForm({ profileId }: { profileId: string }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const t = title.trim();
    const b = body.trim();
    if (!t || !b) return;
    setSubmitting(true);
    try {
      db.transact(
        db.tx.poems[id()]
          .update({
            title: t,
            body: b,
            createdAt: Date.now(),
          })
          .link({ author: profileId })
      );
      setTitle("");
      setBody("");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to post poem";
      alert(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mb-8 rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-stone-800">New poem</h2>
      <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-600 focus:outline-none focus:ring-1 focus:ring-amber-600"
          placeholder="Title"
          required
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={6}
          className="w-full resize-y rounded border border-stone-300 px-3 py-2 text-stone-800 focus:border-amber-600 focus:outline-none focus:ring-1 focus:ring-amber-600"
          placeholder="Your poem…"
          required
        />
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded bg-amber-700 px-3 py-2 font-medium text-white hover:bg-amber-800 disabled:opacity-50 sm:w-auto sm:max-w-[8rem]"
        >
          {submitting ? "Posting…" : "Post poem"}
        </button>
      </form>
    </section>
  );
}

function PoemList() {
  const { isLoading, error, data } = db.useQuery({
    poems: {
      $: { order: { serverCreatedAt: "desc" } },
      author: {},
    },
  });

  if (isLoading) {
    return <p className="text-neutral-500">Loading poems…</p>;
  }
  if (error) {
    return <p className="text-red-600">Error loading poems: {error.message}</p>;
  }

  const poems = data?.poems ?? [];

  if (poems.length === 0) {
    return (
      <p className="rounded-lg border border-stone-200 bg-white p-6 text-center text-stone-500">
        No poems yet. Be the first to share one.
      </p>
    );
  }

  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold text-stone-800">All poems</h2>
      <ul className="space-y-4">
        {poems.map((poem) => (
          <li
            key={poem.id}
            className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm"
          >
            <h3 className="text-lg font-semibold text-stone-800">{poem.title}</h3>
            <pre className="mt-2 whitespace-pre-wrap font-serif text-stone-700">
              {poem.body}
            </pre>
            <p className="mt-2 text-sm text-stone-500">
              — {poem.author?.displayName ?? "Anonymous"}
              {" · "}
              {new Date(poem.createdAt).toLocaleDateString()}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default App;
