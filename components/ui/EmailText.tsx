import { site } from "@/lib/site";

/** E-Mail-Adresse, die bei Platzmangel nur nach dem „@“ umbricht – nicht mitten im Domainnamen. */
export function EmailText({ email = site.email }: { email?: string }) {
  const at = email.indexOf("@");
  if (at < 0) return <>{email}</>;
  return (
    <>
      {email.slice(0, at + 1)}
      <wbr />
      {email.slice(at + 1)}
    </>
  );
}
