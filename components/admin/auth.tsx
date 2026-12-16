"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { adminLink } from "@/lib/admin/config";
import { adminRequest, fieldClass } from "./api";

export function Login({ area }: { area: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      await adminRequest("login", {
        email: String(data.get("email")).trim(),
        password: data.get("password"),
      });
      location.assign(adminLink(area, "mfa"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sign-in failed.");
    } finally {
      setPending(false);
    }
  }
  return (
    <form onSubmit={submit} className="flex max-w-104 flex-col gap-4">
      <h1 className="font-serif text-3xl">Admin sign-in</h1>
      <label className="flex flex-col gap-1">
        Email
        <input
          className={fieldClass}
          type="email"
          name="email"
          required
          maxLength={254}
          autoComplete="username"
        />
      </label>
      <label className="flex flex-col gap-1">
        Password
        <input
          className={fieldClass}
          type="password"
          name="password"
          required
          maxLength={256}
          autoComplete="current-password"
        />
      </label>
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      <Button loading={pending} type="submit">
        Sign in
      </Button>
    </form>
  );
}

export function Mfa({ area }: { area: string }) {
  const [factor, setFactor] = useState("");
  const [secret, setSecret] = useState("");
  const [pending, setPending] = useState(false);
  const [initial, setInitial] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    adminRequest<{ factorId: string | null }>("mfa-status")
      .then(
        (data) => {
          if (active) setFactor(data.factorId ?? "");
        },
        (cause) => {
          if (active)
            setError(
              cause instanceof Error ? cause.message : "Unable to load authenticator settings.",
            );
        },
      )
      .finally(() => {
        if (active) setInitial(false);
      });
    return () => {
      active = false;
    };
  }, []);
  async function enroll() {
    setPending(true);
    setError("");
    try {
      const data = await adminRequest<{ factorId: string; secret: string | null }>("mfa-enroll");
      setFactor(data.factorId);
      setSecret(data.secret ?? "");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to enroll.");
    } finally {
      setPending(false);
    }
  }
  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = new FormData(event.currentTarget).get("code");
    setPending(true);
    setError("");
    try {
      await adminRequest("mfa-verify", { factorId: factor, code });
      location.assign(adminLink(area, "dashboard"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to verify.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="flex max-w-112 flex-col items-start gap-4">
      <h1 className="font-serif text-3xl">Authenticator verification</h1>
      {initial && <p role="status">Loading authenticator settings…</p>}
      {!factor && !initial && (
        <Button onClick={enroll} loading={pending}>
          Set up authenticator
        </Button>
      )}
      {secret && (
        <div className="w-full rounded-md border border-line bg-surface p-4">
          <p>Add a time-based account in your authenticator app and enter this setup key.</p>
          <code className="mt-2 block font-mono wrap-anywhere">{secret}</code>
        </div>
      )}
      {factor && (
        <form className="flex w-full flex-col gap-4" onSubmit={verify}>
          <label className="flex flex-col gap-1">
            Authenticator code
            <input
              className={fieldClass}
              type="text"
              name="code"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              autoComplete="one-time-code"
              required
            />
          </label>
          <Button loading={pending} type="submit">
            Verify code
          </Button>
        </form>
      )}
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      <Logout area={area} />
    </div>
  );
}

export function Logout({ area }: { area: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        variant="secondary"
        size="sm"
        loading={pending}
        onClick={async () => {
          if (
            document.querySelector("[data-admin-unsaved]") &&
            !window.confirm("Discard unsaved changes and sign out?")
          )
            return;
          setPending(true);
          setError("");
          try {
            await adminRequest("logout");
            window.dispatchEvent(new Event("admin-signed-out"));
            location.assign(adminLink(area, "login"));
          } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Unable to sign out.");
            setPending(false);
          }
        }}
      >
        Sign out everywhere
      </Button>
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
