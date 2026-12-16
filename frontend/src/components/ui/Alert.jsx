const styles = {
  error: "border-red-200 bg-red-50 text-red-700",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  info: "border-blue-200 bg-blue-50 text-blue-800",
};

export default function Alert({ type = "error", children }) {
  if (!children) return null;
  return (
    <div
      role="alert"
      className={`rounded-lg border px-4 py-3 text-sm font-medium ${styles[type] || styles.error}`}
    >
      {children}
    </div>
  );
}
