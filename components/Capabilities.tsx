import { CAPABILITIES } from "@/content/capabilities";

export function Capabilities() {
  return (
    <dl className="card divide-y divide-line overflow-hidden">
      {CAPABILITIES.map((group, index) => (
        <div
          key={group.name}
          className="grid gap-4 p-5 sm:p-6 md:grid-cols-12 md:items-center md:gap-8"
          data-reveal=""
          style={{ "--i": index } as React.CSSProperties}
        >
          <dt className="flex items-center gap-3 font-bold text-text md:col-span-3">
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full bg-accent"
            />
            {group.name}
          </dt>
          <dd className="md:col-span-9">
            <ul className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li key={item} className="chip text-text/85">
                  {item}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}
