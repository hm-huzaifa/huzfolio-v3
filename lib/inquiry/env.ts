/**
 * Reads a server environment variable as it was meant, not as it was pasted.
 *
 * Local `.env` files strip wrapping quotes, but a value typed into a hosting dashboard keeps
 * them: `"Huzfolio <onboarding@resend.dev>"` reaches the code with the quotes, and Resend then
 * rejects the sender. Trims whitespace, removes one pair of matching wrapping quotes, and treats
 * an empty value as unset so the caller's default applies.
 */
export function readEnv(
  name: string,
  env: Record<string, string | undefined> = process.env,
): string | undefined {
  const raw = env[name];
  if (raw === undefined) return undefined;
  let value = raw.trim();
  const first = value[0];
  if (
    value.length >= 2 &&
    (first === '"' || first === "'") &&
    value[value.length - 1] === first
  ) {
    value = value.slice(1, -1).trim();
  }
  return value === "" ? undefined : value;
}
