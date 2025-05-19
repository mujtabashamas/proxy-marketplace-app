import React from "react";
import packages from "@/lib/packages.json";
import { Check } from "lucide-react";

export default function PackageCards({ onSelect }) {
  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-8">
      {packages.map((pkg) => (
        <div
          key={pkg.uniqueId}
          className={`relative rounded-3xl p-8 shadow-xl flex flex-col gap-5 border-2 transition-all duration-200 ${pkg.highlighted ? 'border-[#bf3c1f] bg-[#23293a]' : 'border-[#23293a] bg-[#181d28]'}`}
        >
          {pkg.highlighted && (
            <span className="absolute top-5 right-5 bg-[#bf3c1f] text-white text-xs px-3 py-1 rounded-full font-semibold uppercase shadow">Most Popular</span>
          )}
          <div className="flex flex-col items-start gap-1 mb-2">
            <span className="text-2xl font-extrabold text-white">{pkg.name}</span>
            <span className="text-[#ff7043] text-4xl font-black flex items-end gap-2">
              ${pkg.price}
              <span className="text-base text-gray-400 font-bold mb-1">USD</span>
            </span>
            <span className="text-gray-400 text-sm">{pkg.durationDays} days</span>
          </div>
          <div className="text-gray-300 mb-2 min-h-[48px]">{pkg.description}</div>
          {pkg.features && (
            <ul className="text-gray-200 text-sm mb-4 flex-1 grid gap-1 list-none pl-0">
              {pkg.features.map((feature, idx) => (
                feature && <li key={idx} className="flex items-center gap-2"><Check className="w-4 h-4 text-[#ff7043]" />{feature}</li>
              ))}
            </ul>
          )}
          <button
            className={`w-full font-bold rounded-xl px-4 py-3 mt-auto transition-all text-white cursor-pointer ${pkg.highlighted ? 'bg-[#bf3c1f] hover:bg-[#ff7043]' : 'bg-[#ff7043] hover:bg-[#bf3c1f]'}`}
            onClick={() => onSelect(pkg)}
          >
            {pkg.cta || "Choose Plan"}
          </button>
        </div>
      ))}
    </div>
  );
}
