export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-start justify-center bg-[#faf7f2] px-4 py-8 sm:items-center sm:py-12">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-1 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold tracking-wide text-brand-700 uppercase">
          Sajilobihe Portal
        </div>
        <h1 className="mt-2 font-serif text-2xl font-bold text-stone-900">
          {title}
        </h1>
        <p className="mt-1 text-sm text-stone-600">{subtitle}</p>
        <div className="mt-6">{children}</div>
        {footer && (
          <p className="mt-6 border-t border-stone-100 pt-5 text-center text-sm text-stone-600">
            {footer}
          </p>
        )}
      </div>
    </div>
  );
}
