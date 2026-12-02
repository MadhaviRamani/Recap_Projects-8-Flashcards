import LoginBar from "./LoginBar";
import { ThemeSwitcher } from "./ThemeSwitcher";

export function Settings() {
  return (
    <section aria-label="Settings">
      <h2>Settings</h2>
      <h3>Account</h3>
      <LoginBar />
      <h3>Appearance</h3>
      <ThemeSwitcher />
    </section>
  );
}
