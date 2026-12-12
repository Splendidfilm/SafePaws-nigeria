// src/components/marketing/terms/Section.tsx
type SectionProps = {
  id: string;
  number: string;
  title: string;
  children: React.ReactNode;
};

export default function Section({ id, number, title, children }: SectionProps) {
  return (
    <section id={id} className="w-full scroll-mt-24">
      <h2 className="mb-6 flex items-center gap-3 text-2xl font-bold text-text">
        <span className="p-4 mr-4 flex items-center justify-center bg-[#EAF2ED] text-primary  rounded-lg text-xl font-semibold">
          {number}
        </span>
        <div className="font-serif">
        {title}
        </div>
      </h2>
      <div className="  ">
      {children}
      </div>
    </section>
  );
}
