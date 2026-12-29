import { cancellationPolicy } from "@/content/retreat";

export function CancellationPolicy() {
  return (
    <ol className="space-y-5">
      {cancellationPolicy.map((c, i) => (
        <li key={c.title}>
          <h3 className="font-semibold text-ink">
            {i + 1}. {c.title}
          </h3>
          {c.paragraphs.map((p) => (
            <p key={p} className="mt-1.5">
              {p}
            </p>
          ))}
        </li>
      ))}
    </ol>
  );
}
