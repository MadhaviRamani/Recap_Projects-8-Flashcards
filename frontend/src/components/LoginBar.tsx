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
    return (
      <button
        type="button"
        onClick={() => authClient.signIn.social({ provider: "github", callbackURL: "/" })}
      >
        Log in with GitHub
      </button>
    );
  }

  return (
    <div>
      {session.user.image && <img src={session.user.image} alt="" width={32} height={32} />}
      <span>{session.user.name}</span>
      <button type="button" onClick={() => authClient.signOut()}>
        Log out
      </button>
    </div>
  );
}
