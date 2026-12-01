/** Centered confirmation card used after account creation and reset requests. */
export function AuthSuccessCard({
  icon,
  title,
  description,
  note,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: React.ReactNode;
  note?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="auth-reveal flex flex-col items-center gap-4 rounded-xl border border-gray-200 bg-white p-8 text-center shadow-card">
      {icon}
      <div className="flex flex-col gap-2">
        <h1 className="display-font text-xl font-medium tracking-tight text-navy-900">{title}</h1>
        <p className="text-sm leading-relaxed text-gray-500">{description}</p>
        {note ? <p className="text-xs leading-relaxed text-gray-500">{note}</p> : null}
      </div>
      {children}
    </div>
  );
}
