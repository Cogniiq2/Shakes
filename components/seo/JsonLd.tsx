/** JSON-LD sicher einbetten: „<“ wird maskiert, damit Daten das Script-Element nicht verlassen können. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
