export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#F4EFE6] px-4 py-8">
      <div className="w-full max-w-md rounded-[10px] border border-[#DDD4C5] bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold tracking-wide text-brand-600 uppercase">
          Sajilobihe Account
        </p>
        <h1 className="mt-1.5 text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
        <div className="mt-6">{children}</div>
        {footer && (
          <p className="mt-6 border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
            {footer}
          </p>
        )}
      </div>
    </div>
  );
}
