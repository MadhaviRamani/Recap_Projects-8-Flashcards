import { authClient } from "../auth-client";

export default function LoginBar() {
  const { data: session, isPending, error } = authClient.useSession();

  if (isPending) {
    return <div>Loading...</div>;
  }

  // Backend down or unreachable: say so instead of pretending nobody is logged in.
  if (error) {
    return <p role="alert">Cannot reach the server. Please try again later.</p>;
  }

  if (!session) {
    // We land here with "?expired=1" after a 401 (see errorFrom in api/cards.ts).
    const expired = new URLSearchParams(window.location.search).get("expired") === "1";

    return (
      <div className="login-bar">
        {expired && <p role="status">Your session has expired. Please log in again.</p>}
        <button
          type="button"
          onClick={() => authClient.signIn.social({ provider: "github", callbackURL: "/" })}
        >
          Log in with GitHub
        </button>
      </div>
    );
  }

  return (
    <div className="login-bar">
      {session.user.image && <img src={session.user.image} alt="" width={32} height={32} />}
      <span>{session.user.name}</span>
      <button type="button" onClick={() => authClient.signOut()}>
        <span aria-hidden="true">↪</span> Log out
      </button>
    </div>
  );
}
