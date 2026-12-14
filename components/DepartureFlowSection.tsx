"use client";

import { BookOpenCheck, Building2, Compass, PlaneTakeoff } from "lucide-react";
import { DEPARTURE_STEPS } from "@/lib/mockData";
import {
  FadeInSection,
  StaggerContainer,
  StaggerItem,
} from "./MotionPrimitives";

const STEP_ICON_MAP = {
  office: Building2,
  manasik: BookOpenCheck,
  airport: PlaneTakeoff,
  kaaba: Compass,
};

const COMPACT_SUMMARIES: Record<number, string> = {
  1: "Konsultasi santai & pengurusan paspor di kantor Jl. Jend. Ahmad Yani No. 18, Watampone.",
  2: "Pembekalan tata cara ibadah dan doa bersama pembimbing di Watampone.",
  3: "Berangkat terkoordinasi dari Bone menuju Bandara Sultan Hasanuddin Makassar.",
  4: "Menunaikan ibadah Umrah & ziarah di Madinah–Makkah dengan pendampingan penuh.",
};

export function DepartureFlowSection() {
  return (
    <section
      id="alur-keberangkatan"
      className="bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <FadeInSection className="max-w-2xl">
          <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-amber-600">
            Alur Keberangkatan Jamaah Bone
          </p>
          <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Empat Langkah Tenang dari Watampone ke Tanah Suci
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Alur sederhana yang dirancang agar jamaah dewasa maupun orang tua
            selalu merasa tenang dan terbimbing di setiap tahapan.
          </p>
        </FadeInSection>

        {/* Timeline Minimalis (Vertikal di Mobile, Horizontal dengan Garis Penghubung di Desktop) */}
        <div className="relative mt-14">
          {/* Garis penghubung horizontal (Desktop) */}
          <div
            className="pointer-events-none hidden lg:block absolute left-8 right-8 top-7 h-px bg-gradient-to-r from-emerald-900/20 via-amber-500/50 to-emerald-900/20"
            aria-hidden="true"
          />

          <StaggerContainer className="relative grid grid-cols-1 gap-8 lg:grid-cols-4 lg:gap-7">
            {DEPARTURE_STEPS.map((step, index) => {
              const Icon = STEP_ICON_MAP[step.iconKey];
              const isLast = index === DEPARTURE_STEPS.length - 1;

              return (
                <StaggerItem
                  key={step.stepNumber}
                  className="relative flex gap-5 lg:flex-col lg:gap-0"
                >
                  {/* Garis penghubung vertikal (Mobile) */}
                  {!isLast && (
                    <span
                      className="lg:hidden absolute left-7 top-14 -bottom-8 w-px bg-gradient-to-b from-emerald-900/25 to-amber-500/35"
                      aria-hidden="true"
                    />
                  )}

                  {/* Titik Lingkaran Timeline */}
                  <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-900 text-amber-400 shadow-[0_8px_20px_rgba(6,78,59,0.18)] ring-4 ring-white">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                    <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-xs font-extrabold text-slate-950 shadow-xs">
                      {step.stepNumber}
                    </span>
                  </div>

                  {/* Teks Ringkas */}
                  <div className="pt-0.5 lg:mt-6">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                      {step.location}
                    </p>
                    <h3 className="mt-1.5 text-lg font-bold text-slate-900">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm sm:text-base leading-relaxed text-slate-600">
                      {COMPACT_SUMMARIES[step.stepNumber] ?? step.description}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </div>
    </section>
  );
}
