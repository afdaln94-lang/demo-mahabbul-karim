"use client";

import { ArrowRight, Calculator, CalendarClock, PiggyBank } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  formatRupiah,
  SAVINGS_CALCULATOR_CONFIG,
  TravelPackage,
} from "@/lib/mockData";
import {
  AnimatedValue,
  FadeInSection,
  MotionButton,
} from "./MotionPrimitives";

interface SavingsCalculatorProps {
  packages: TravelPackage[];
  onApplyPackageToForm: (pkg: TravelPackage) => void;
}

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function SavingsCalculator({
  packages,
  onApplyPackageToForm,
}: SavingsCalculatorProps) {
  const eligiblePackages = useMemo(
    () => packages.filter((p) => p.eligibleForSavingsCalc && p.numericPriceIdr),
    [packages]
  );

  const [selectedPkgId, setSelectedPkgId] = useState<string>(
    eligiblePackages[0]?.id ?? SAVINGS_CALCULATOR_CONFIG.defaultPackageId
  );
  const [monthlySaving, setMonthlySaving] = useState<number>(
    SAVINGS_CALCULATOR_CONFIG.defaultMonthlyIdr
  );

  useEffect(() => {
    if (
      eligiblePackages.length > 0 &&
      !eligiblePackages.some((p) => p.id === selectedPkgId)
    ) {
      setSelectedPkgId(eligiblePackages[0].id);
    }
  }, [eligiblePackages, selectedPkgId]);

  const selectedPkg =
    eligiblePackages.find((p) => p.id === selectedPkgId) ??
    eligiblePackages[0];

  const targetPrice = selectedPkg?.numericPriceIdr ?? 36900000;

  const calculation = useMemo(() => {
    const safeMonthly = Math.max(
      SAVINGS_CALCULATOR_CONFIG.minMonthlyIdr,
      Math.min(SAVINGS_CALCULATOR_CONFIG.maxMonthlyIdr, monthlySaving)
    );
    const totalMonths = Math.ceil(targetPrice / safeMonthly);
    const years = Math.floor(totalMonths / 12);
    const remainingMonths = totalMonths % 12;

    const now = new Date();
    const targetDate = new Date(
      now.getFullYear(),
      now.getMonth() + totalMonths,
      1
    );
    const estimatedDepartureText = `${MONTH_NAMES_ID[targetDate.getMonth()]} ${targetDate.getFullYear()}`;

    let durationReadable = `${totalMonths} bulan`;
    if (years > 0 && remainingMonths > 0) {
      durationReadable = `${years} tahun ${remainingMonths} bulan`;
    } else if (years > 0 && remainingMonths === 0) {
      durationReadable = `${years} tahun pas`;
    }

    return {
      totalMonths,
      durationReadable,
      estimatedDepartureText,
    };
  }, [targetPrice, monthlySaving]);

  return (
    <section
      id="kalkulator-tabungan"
      className="bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <FadeInSection className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-amber-600">
            <Calculator className="h-4 w-4" aria-hidden="true" />
            Simulasi Rencana Ibadah
          </p>
          <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Kalkulator Simulasi Tabungan Umroh
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Geser nominal tabungan bulanan Anda untuk melihat estimasi waktu
            menabung hingga siap berangkat bersama PT Safar Mulia Nusantara.
          </p>
        </FadeInSection>

        <FadeInSection
          delay={0.08}
          className="mt-12 overflow-hidden rounded-[2rem] bg-white shadow-[0_18px_55px_rgba(15,23,42,0.07)] ring-1 ring-slate-200/80"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Panel Input Minimalis */}
            <div className="lg:col-span-7 p-6 sm:p-10">
              <fieldset>
                <legend className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
                  1. Pilih Paket Tujuan
                </legend>
                <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {eligiblePackages.map((pkg) => {
                    const active = pkg.id === selectedPkg?.id;
                    return (
                      <label
                        key={pkg.id}
                        className={`flex min-h-18 cursor-pointer flex-col justify-center rounded-2xl p-4 transition-all ${
                          active
                            ? "bg-emerald-50/90 ring-2 ring-emerald-800 shadow-xs"
                            : "bg-slate-50/80 ring-1 ring-slate-200/90 hover:bg-emerald-50/40"
                        }`}
                      >
                        <input
                          type="radio"
                          name="calc-package"
                          value={pkg.id}
                          checked={active}
                          onChange={() => setSelectedPkgId(pkg.id)}
                          className="sr-only"
                        />
                        <span className="text-sm font-bold text-slate-900">
                          {pkg.name}
                        </span>
                        <span className="mt-1 text-lg font-extrabold text-emerald-900">
                          {formatRupiah(pkg.numericPriceIdr ?? 0)}
                        </span>
                        {pkg.name.toLowerCase().includes("ramadhan") && (
                          <span className="mt-0.5 text-xs text-slate-500">
                            Estimasi / harga simulasi
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {/* Slider Tabungan */}
              <div className="mt-9">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <label
                    htmlFor="monthly-saving-range"
                    className="text-sm font-extrabold uppercase tracking-wider text-slate-500"
                  >
                    2. Tabungan per Bulan
                  </label>
                  <div className="text-right">
                    <AnimatedValue
                      valueKey={monthlySaving}
                      className="text-2xl sm:text-3xl font-extrabold tracking-tight text-emerald-900"
                    >
                      {formatRupiah(monthlySaving)}
                    </AnimatedValue>
                    <span className="text-sm font-semibold text-slate-500">
                      {" "}
                      / bln
                    </span>
                  </div>
                </div>

                <div className="mt-5">
                  <input
                    id="monthly-saving-range"
                    type="range"
                    min={SAVINGS_CALCULATOR_CONFIG.minMonthlyIdr}
                    max={SAVINGS_CALCULATOR_CONFIG.maxMonthlyIdr}
                    step={SAVINGS_CALCULATOR_CONFIG.stepIdr}
                    value={monthlySaving}
                    onChange={(e) => setMonthlySaving(Number(e.target.value))}
                    aria-valuetext={`${formatRupiah(monthlySaving)} per bulan`}
                    className="sm-range"
                  />
                  <div className="mt-2.5 flex justify-between text-xs font-semibold text-slate-400">
                    <span>Rp 500.000</span>
                    <span>Rp 2.500.000</span>
                    <span>Rp 5.000.000</span>
                  </div>
                </div>

                <div className="mt-6">
                  <p className="text-xs font-semibold text-slate-500">
                    Pilih Cepat Nominal:
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {SAVINGS_CALCULATOR_CONFIG.quickPresets.map((preset) => {
                      const isActive = monthlySaving === preset;
                      return (
                        <MotionButton
                          key={preset}
                          type="button"
                          onClick={() => setMonthlySaving(preset)}
                          className={`min-h-11 rounded-full px-3 py-2 text-sm font-bold transition-colors cursor-pointer ${
                            isActive
                              ? "bg-emerald-900 text-white shadow-xs"
                              : "bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
                          }`}
                        >
                          {formatRupiah(preset)}
                        </MotionButton>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Panel Hasil Gelap Elegan dengan Transisi Angka Mulus */}
            <div className="lg:col-span-5 flex flex-col justify-between bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-950 p-6 sm:p-10 text-white">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold text-amber-300">
                  <PiggyBank className="h-4 w-4" aria-hidden="true" />
                  Estimasi Hasil Simulasi
                </span>

                <div className="mt-6 border-b border-white/10 pb-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200/80">
                    Target Paket Dipilih
                  </p>
                  <p className="mt-1 text-base font-bold text-white">
                    {selectedPkg?.name ?? "Paket Umrah"}
                  </p>
                  <AnimatedValue
                    valueKey={targetPrice}
                    className="mt-0.5 text-xl font-extrabold text-amber-400"
                  >
                    {formatRupiah(targetPrice)}
                  </AnimatedValue>
                </div>

                <div className="mt-6 space-y-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200/80">
                      Estimasi Lama Menabung
                    </p>
                    <div className="mt-1">
                      <AnimatedValue
                        valueKey={calculation.totalMonths}
                        className="text-4xl font-extrabold tracking-tight text-white"
                      >
                        {calculation.totalMonths} Bulan
                      </AnimatedValue>
                    </div>
                    <p className="mt-1 text-sm font-medium text-amber-300">
                      Setara &plusmn;{" "}
                      <AnimatedValue valueKey={calculation.durationReadable}>
                        {calculation.durationReadable}
                      </AnimatedValue>
                    </p>
                  </div>

                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-200/80">
                      <CalendarClock
                        className="h-4 w-4 text-amber-400"
                        aria-hidden="true"
                      />
                      Perkiraan Waktu Keberangkatan
                    </p>
                    <div className="mt-1">
                      <AnimatedValue
                        valueKey={calculation.estimatedDepartureText}
                        className="font-serif text-2xl sm:text-3xl font-bold text-amber-400"
                      >
                        {calculation.estimatedDepartureText}
                      </AnimatedValue>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/75">
                      Simulasi dihitung dari bulan berjalan. Jadwal resmi
                      menyesuaikan kuota PT Safar Mulia Nusantara.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-2">
                <MotionButton
                  type="button"
                  disabled={!selectedPkg}
                  onClick={() => selectedPkg && onApplyPackageToForm(selectedPkg)}
                  className="flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3.5 text-base font-extrabold text-slate-950 shadow-lg shadow-slate-950/20 transition-colors hover:bg-amber-400 cursor-pointer"
                >
                  <span>Konsultasi Paket Ini</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </MotionButton>
              </div>
            </div>
          </div>
        </FadeInSection>
      </div>
    </section>
  );
}
