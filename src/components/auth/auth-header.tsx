/** Page heading shared by every auth screen — one size, one register. */
export function AuthHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="display-font text-[2rem] font-medium leading-tight tracking-tight text-navy-900">
        {title}
      </h1>
      {subtitle ? <p className="text-sm text-gray-500">{subtitle}</p> : null}
    </div>
  );
}
