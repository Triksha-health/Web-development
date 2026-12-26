import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { API_BASE, wasSaved } from "../lib/api";

type Status = "idle" | "working" | "done" | "error";

/**
 * "Leave the waitlist" page. Reached from the link in the confirmation
 * email, which carries a code (?t=...). Nothing happens until the visitor
 * presses the button, so a mail scanner that only opens the link removes
 * nobody.
 */
export default function UnsubscribePage() {
  const [params] = useSearchParams();
  const token = params.get("t") || "";
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    document.title = "Leave the waitlist | Triksha";
  }, []);

  const leave = async () => {
    setStatus("working");
    try {
      const res = await fetch(`${API_BASE}/api/newsletter/unsubscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      setStatus((await wasSaved(res)) ? "done" : "error");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="theme-light sec">
      <div className="site-wrap">
        <div className="flex max-w-[640px] flex-col gap-[18px]">
          <p className="section-label">Waitlist</p>

          {status === "done" ? (
            <>
              <h1 className="h-display">You have left the waitlist</h1>
              <p className="lede" role="status">
                Your email address has been removed. We will not email you again.
              </p>
              <p className="text-body">
                Changed your mind? You can <Link to="/#waitlist">join again</Link> at any time.
              </p>
            </>
          ) : !token ? (
            <>
              <h1 className="h-display">This link is incomplete</h1>
              <p className="lede">
                Please open the link from your confirmation email again. If it still does not
                work, reply to that email and we will remove you ourselves.
              </p>
            </>
          ) : (
            <>
              <h1 className="h-display">Leave the Triksha waitlist?</h1>
              <p className="lede">
                We will remove your email address and will not email you again.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  className="cta cta-navy disabled:cursor-wait disabled:opacity-70"
                  onClick={leave}
                  disabled={status === "working"}
                >
                  {status === "working" ? "Removing…" : "Remove me"}
                </button>
                <Link to="/" className="text-ink-900 underline underline-offset-2">
                  Keep me on the list
                </Link>
              </div>
              {status === "error" ? (
                <p className="text-body" role="alert">
                  We could not remove you just now. Please try again, or reply to your
                  confirmation email and we will do it for you.
                </p>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
