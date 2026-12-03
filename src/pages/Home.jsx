import React from "react";
import { useNavigate } from "react-router-dom";
import { SCENES } from "@/data/scenes";
import { Train, Trees, Mountain, Waves, Building2, Clock, MapPin, ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";

const ICONS = { Train, Trees, Mountain, Waves, Building2 };

export default function Home() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:py-14">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-medium mb-4">
            <Train className="h-3.5 w-3.5" /> Railroad Operations
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900">
            Take the throttle on the Addison Branch
          </h1>
          <p className="mt-4 text-lg text-slate-500 max-w-2xl mx-auto">
            Choose where to start your run. You're the engineer of a Rutland 2-6-0 Mogul working a mixed train over the 16.8-mile branch from Leicester Junction to Fort Ticonderoga, picking up and setting out cars on the waybills.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          {SCENES.map((s) => {
            const Icon = ICONS[s.icon] || Train;
            return (
              <button
                key={s.id}
                onClick={() => navigate(`/game?scene=${s.id}`, { state: { start: true } })}
                className="group text-left rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 hover:shadow-xl hover:ring-slate-300 transition-all"
              >
                <div className="h-44 rounded-2xl mb-5 flex items-end p-4 relative overflow-hidden bg-slate-800">
                  <Image src={s.photo} alt={s.name} className="absolute inset-0 h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="relative flex items-center gap-2 text-white/90">
                    <Icon className="h-6 w-6 drop-shadow" />
                    <span className="text-sm font-semibold drop-shadow">{s.era}</span>
                  </div>
                </div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-slate-900">{s.name}</h3>
                    <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {s.era}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {s.location}
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-slate-400 group-hover:translate-x-1 group-hover:text-slate-900 transition-all" />
                </div>
                <p className="mt-3 text-sm text-slate-500 leading-relaxed">{s.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}