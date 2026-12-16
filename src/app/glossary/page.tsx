import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FM Glossary',
  description:
    'Plain-English facilities management glossary from TAFM covering PPM, SFG20, EICR, ACOP L8, CAFM, TM44, and TUPE.',
  alternates: { canonical: '/glossary' },
};

const TERMS = [
  { term: 'ACOP L8', def: 'HSE Approved Code of Practice for the control of Legionella bacteria in water systems.' },
  { term: 'BMS', def: 'Building Management System: computer-based control monitoring HVAC, lighting, and energy plant.' },
  { term: 'BMU', def: 'Building Maintenance Unit: rooftop rail-mounted cradle system used for high-level facade access.' },
  { term: 'CAFM', def: 'Computer-Aided Facilities Management software used to track assets, PPM schedules, reactive tickets, and compliance certificates.' },
  { term: 'EICR', def: 'Electrical Installation Condition Report: periodic fixed-wire inspection under BS 7671.' },
  { term: 'F-Gas', def: 'Fluorinated greenhouse gas regulations governing refrigerant leak checks and certified AC handling.' },
  { term: 'IRATA', def: 'Industrial Rope Access Trade Association certification for safe working at height.' },
  { term: 'LEV', def: 'Local Exhaust Ventilation: industrial extraction requiring statutory thorough examination.' },
  { term: 'PPM', def: 'Planned Preventative Maintenance: scheduled servicing designed to prevent asset failure and maintain compliance.' },
  { term: 'SFG20', def: 'The UK industry standard for building maintenance task specifications and frequencies.' },
  { term: 'TM44', def: 'Statutory energy inspection required for commercial air conditioning systems over 12 kW.' },
  { term: 'TUPE', def: 'Transfer of Undertakings (Protection of Employment) regulations governing staff transfers during contract mobilisation.' },
];

export default function GlossaryPage() {
  return (
    <div className="bg-[#0B132B] pt-[var(--header-h)] text-[#F4F5F7]">
      <section className="border-b border-white/10 bg-[#070D1F] py-20 sm:py-28">
        <div className="tafm-container">
          <p className="type-kicker text-[#FF7A00]">Terminology</p>
          <h1 className="type-display mt-4 max-w-[16ch] text-white">FM Glossary.</h1>
          <p className="type-lead mt-5 max-w-[52ch] text-[#CBD2DE]">
            Plain-English definitions for the technical, statutory, and commercial terms used across
            UK facilities management.
          </p>
        </div>
      </section>

      <section className="bg-[#F5F4F0] py-20 text-[#0B132B] sm:py-24">
        <div className="tafm-container grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TERMS.map((item) => (
            <div key={item.term} className="rounded-[4px] border border-[#0B132B]/12 bg-white p-6">
              <h2 className="text-lg text-[#0B132B]">{item.term}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#465066]">{item.def}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
