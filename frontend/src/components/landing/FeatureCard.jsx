import Card from "../ui/Card";

export default function FeatureCard({ number, title, description }) {
  return (
    <Card className="h-full">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-sm font-bold text-brand-700">
        {number}
      </div>
      <h3 className="mt-3 text-base font-bold text-slate-900">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
        {description}
      </p>
    </Card>
  );
}
