import Card from "../ui/Card";

export default function FeatureCard({ number, title, description }) {
  return (
    <Card className="h-full">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 font-serif font-bold text-brand-700">
        {number}
      </div>
      <h3 className="mt-4 font-serif text-lg font-bold text-stone-900">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-stone-600">
        {description}
      </p>
    </Card>
  );
}
