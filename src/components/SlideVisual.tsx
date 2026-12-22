import { FileText, Folder, Image as ImageIcon, Shield, Upload } from 'lucide-react';
import type { GallerySlide } from '@/types/portfolio';

interface SlideVisualProps {
  slide?: GallerySlide;
  accentColor?: string;
  compact?: boolean;
}

export function SlideVisual({
  slide,
  accentColor = '#0338C0',
  compact = false,
}: SlideVisualProps) {
  if (slide?.url) {
    return (
      <img
        src={slide.url}
        alt={slide.caption || 'Project visual'}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
      />
    );
  }

  const key = slide?.mockupKey || 'generic';

  switch (key) {
    case 'mylab-dashboard':
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#F5F7FF] p-4 sm:p-5 select-none">
          <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-2xs">
            <div className="flex items-center justify-between border-b border-neutral-100 bg-neutral-50 px-3 py-1.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#0338C0]" />
                <span className="font-mono text-[9px] font-semibold uppercase text-[#06122C]">
                  neurabot / mylab
                </span>
              </div>
              <span className="rounded bg-[#0338C0]/10 px-1.5 py-0.5 font-mono text-[8px] font-medium text-[#0338C0]">
                WSI 80x Ready
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 p-3">
              <div className="rounded border border-neutral-100 bg-[#F5F7FF]/60 p-2">
                <div className="font-mono text-[8px] text-neutral-500">PROJECTS</div>
                <div className="text-sm font-bold text-[#09090B] tabular-nums">239</div>
              </div>
              <div className="rounded border border-neutral-100 bg-white p-2">
                <div className="font-mono text-[8px] text-neutral-500">COLLAB</div>
                <div className="text-sm font-bold text-[#0338C0] tabular-nums">981</div>
              </div>
              <div className="rounded border border-neutral-100 bg-white p-2">
                <div className="font-mono text-[8px] text-neutral-500">LABELS</div>
                <div className="text-sm font-bold text-[#09090B] tabular-nums">1,239</div>
              </div>
            </div>
          </div>
          {!compact && (
            <div className="mt-3 flex items-center justify-between rounded-md bg-[#06122C] px-3 py-2 text-white">
              <span className="text-[10px] font-semibold">Aa Plus Jakarta Sans</span>
              <span className="font-mono text-[9px] text-[#FFD023]">#0338C0</span>
            </div>
          )}
        </div>
      );

    case 'mylab-filelist':
      return (
        <div className="flex h-full w-full flex-col justify-center bg-white p-4 select-none">
          <div className="divide-y divide-neutral-100 rounded-lg border border-neutral-200 text-[10px]">
            <div className="flex justify-between bg-neutral-50 px-3 py-1.5 font-mono text-[8px] text-neutral-400">
              <span>PATHOLOGY REPOSITORY</span>
              <span>SIZE</span>
            </div>
            {[
              { name: 'Research Xray Folder', size: '203 KB', icon: 'folder' },
              { name: 'Pathology Cancer Slides', size: '150 KB', icon: 'folder' },
              { name: 'VOL-27568_WSI.svs', size: '10 GB', icon: 'file' },
            ].map((f) => (
              <div key={f.name} className="flex items-center justify-between px-3 py-2">
                <span className="flex items-center gap-1.5 font-medium text-neutral-800">
                  {f.icon === 'folder' ? (
                    <Folder className="h-3 w-3 text-[#4F46E5]" />
                  ) : (
                    <FileText className="h-3 w-3 text-[#00C3D0]" />
                  )}
                  {f.name}
                </span>
                <span className="font-mono text-[9px] text-neutral-400">{f.size}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'mylab-system':
      return (
        <div className="flex h-full w-full flex-col justify-between bg-[#06122C] p-4 text-white select-none">
          <div className="flex items-center justify-between font-mono text-[9px] text-neutral-400">
            <span>DESIGN SYSTEM</span>
            <span>1440PX • 12 COLS</span>
          </div>
          <div className="my-2">
            <div className="text-xl font-bold tracking-tight">Aa Bb Cc</div>
            <div className="text-[10px] text-neutral-300">Plus Jakarta Sans &amp; Inter Scale</div>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {['#0338C0', '#4F46E5', '#00C3D0', '#FFD023'].map((hex) => (
              <div
                key={hex}
                className="rounded p-1.5 text-center font-mono text-[8px] text-white"
                style={{ backgroundColor: hex }}
              >
                {hex}
              </div>
            ))}
          </div>
        </div>
      );

    case 'mylab-brand':
      return (
        <div className="flex h-full w-full flex-col justify-between bg-[#0338C0] p-4 text-white select-none">
          <div className="flex items-center justify-between font-mono text-[9px] text-blue-200">
            <span>NEURABOT 2026</span>
            <span>AESCLERA SERIES</span>
          </div>
          <div className="my-auto">
            <div className="text-base font-bold leading-snug">
              Medical imaging. Clearer by design.
            </div>
            <div className="mt-1 text-[10px] text-blue-100">
              Clarity • Intelligence • Humanity
            </div>
          </div>
          <div className="border-t border-white/20 pt-2 font-mono text-[8px] text-blue-100">
            PTF-2001S | PTF-2006M | PTF-2060M
          </div>
        </div>
      );

    case 'siplah-dashboard':
      return (
        <div className="flex h-full w-full flex-col justify-between bg-neutral-50 p-4 select-none">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] text-neutral-500">SIPLAH FINANCE</span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-medium text-emerald-700">
              SLA 6/8 Tercapai
            </span>
          </div>
          <div className="my-2 grid grid-cols-2 gap-2">
            <div className="rounded border border-neutral-200 bg-white p-2.5">
              <div className="text-[9px] text-neutral-500">Semua Pesanan</div>
              <div className="font-mono text-xs font-bold text-[#09090B] tabular-nums">
                Rp 15.239.392
              </div>
            </div>
            <div className="rounded border border-neutral-200 bg-white p-2.5">
              <div className="text-[9px] text-neutral-500">Overall SLA</div>
              <div className="font-mono text-xs font-bold text-[#0338C0] tabular-nums">
                36 jam / 48j
              </div>
            </div>
          </div>
          <div className="flex h-10 items-end gap-1 rounded border border-neutral-200 bg-white p-2">
            {[45, 70, 50, 85, 65, 95, 75, 80].map((h, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t-xs ${i === 5 ? 'bg-[#0338C0]' : 'bg-neutral-200'}`}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      );

    case 'siplah-login':
      return (
        <div className="flex h-full w-full items-center justify-center bg-neutral-100 p-4 select-none">
          <div className="w-full max-w-[200px] rounded-lg border border-neutral-200 bg-white p-3 shadow-2xs">
            <div className="text-[11px] font-semibold text-[#09090B]">Selamat Datang!</div>
            <div className="mt-2 space-y-1.5">
              <div className="h-5 rounded border border-neutral-200 bg-neutral-50 px-2 text-[8px] leading-5 text-neutral-400">
                Username / Email
              </div>
              <div className="h-5 rounded border border-neutral-200 bg-neutral-50 px-2 text-[8px] leading-5 text-neutral-400">
                ••••••••••
              </div>
              <div className="h-5 rounded bg-[#0338C0] text-center text-[8px] font-medium leading-5 text-white">
                Sign in to SIPLah
              </div>
            </div>
          </div>
        </div>
      );

    case 'siplah-register':
      return (
        <div className="flex h-full w-full flex-col justify-between bg-white p-4 select-none">
          <div className="flex items-center gap-1.5 font-mono text-[8px] text-[#0338C0]">
            <span className="rounded bg-[#0338C0] px-1.5 py-0.5 text-white">01 Akun</span>
            <span>→</span>
            <span className="rounded bg-[#0338C0]/10 px-1.5 py-0.5 font-semibold">02 KTP/NPWP</span>
          </div>
          <div className="my-2 rounded-lg border border-dashed border-neutral-300 bg-neutral-50 p-3 text-center">
            <Upload className="mx-auto h-4 w-4 text-[#0338C0]" />
            <div className="mt-1 text-[9px] font-medium text-neutral-700">
              Drag &amp; Drop KTP / NPWP
            </div>
            <div className="text-[8px] text-neutral-400">PNG / JPG / PDF (Max 2MB)</div>
          </div>
          <div className="text-[8px] font-medium text-emerald-600">
            Encrypted &amp; tax-compliant verification
          </div>
        </div>
      );

    case 'siplah-analytics':
      return (
        <div className="flex h-full w-full flex-col justify-between bg-[#06122C] p-4 text-white select-none">
          <div className="font-mono text-[9px] text-blue-300">CASHFLOW ANALYTICS</div>
          <div className="flex h-16 items-end gap-1.5">
            {[35, 60, 48, 82, 74, 96, 68, 90].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-xs bg-[#2966DC]"
                style={{ height: `${h}%`, opacity: 0.45 + i * 0.07 }}
              />
            ))}
          </div>
          <div className="flex justify-between font-mono text-[8px] text-neutral-400">
            <span>Q1 2026</span>
            <span>Rp 40jt Peak</span>
          </div>
        </div>
      );

    case 'absensia-hero':
      return (
        <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-neutral-50 via-blue-50/50 to-white p-4 select-none">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-xs font-semibold text-[#09090B]">
              <Shield className="h-3.5 w-3.5 text-[#0338C0]" /> absensia
            </span>
            <span className="rounded border border-neutral-200 bg-white px-1.5 py-0.5 font-mono text-[8px]">
              On-Premise
            </span>
          </div>
          <div className="my-2">
            <div className="text-xs font-bold text-[#09090B]">
              Sistem HR Fleksibel &amp; Sepenuhnya Milik Anda
            </div>
            <div className="mt-2 flex gap-1.5">
              <span className="rounded bg-[#0338C0] px-2 py-0.5 text-[9px] text-white">
                Request Demo
              </span>
              <span className="rounded border border-neutral-200 bg-white px-2 py-0.5 text-[9px]">
                Coba Gratis
              </span>
            </div>
          </div>
          <div className="flex justify-between rounded border border-neutral-200 bg-white px-2.5 py-1.5 text-[9px]">
            <span className="text-neutral-500">Active Employees</span>
            <span className="font-mono font-bold text-emerald-600 tabular-nums">
              3.18K (+12.8%)
            </span>
          </div>
        </div>
      );

    case 'absensia-dashboard':
    case 'absensia-modules':
    case 'absensia-ai':
      return (
        <div className="flex h-full w-full flex-col justify-between bg-white p-4 select-none">
          <div className="font-mono text-[9px] uppercase text-[#0338C0]">{slide?.type}</div>
          <div className="my-auto grid grid-cols-2 gap-2">
            <div className="rounded-md border border-neutral-200 bg-neutral-50 p-2.5">
              <div className="text-[9px] font-semibold text-[#09090B]">Payroll &amp; BPJS</div>
              <div className="mt-1 text-[8px] text-neutral-500">Automated tax &amp; overtime</div>
            </div>
            <div className="rounded-md border border-neutral-200 bg-neutral-50 p-2.5">
              <div className="text-[9px] font-semibold text-[#09090B]">AI Recap</div>
              <div className="mt-1 text-[8px] text-neutral-500">Instant weekly profit summary</div>
            </div>
          </div>
          <div className="font-mono text-[8px] text-neutral-400">Absensia Enterprise Suite</div>
        </div>
      );

    case 'kraton-hero':
    case 'kraton-ia':
    case 'kraton-archive':
    case 'kraton-bilingual':
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#161412] p-4 text-[#F5EFE6] select-none">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-[#C8A45D]">
              kratonjogja.id
            </span>
            <span className="text-[9px] text-neutral-400">ID / EN</span>
          </div>
          <div className="my-2">
            <div className="text-[8px] uppercase tracking-widest text-[#C8A45D]">
              {slide?.type || 'Heritage'}
            </div>
            <div className="font-serif text-base leading-snug text-white">
              Kraton Ngayogyakarta Hadiningrat
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1 text-center text-[8px] text-neutral-300">
            <div className="rounded bg-white/5 py-1">Museum</div>
            <div className="rounded bg-white/5 py-1">Agenda</div>
            <div className="rounded bg-[#C8A45D]/20 py-1 text-[#E5C98B]">Pameran</div>
          </div>
        </div>
      );

    case 'dove-hero':
    case 'dove-pipeline':
    case 'dove-flow':
    case 'dove-system':
      return (
        <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-indigo-50 via-purple-50/60 to-rose-50 p-4 select-none">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-[#09090B]">DOVEHERO.AI</span>
            <span className="rounded-full bg-white px-2 py-0.5 text-[8px] font-medium text-indigo-700">
              WA • Email • SMS
            </span>
          </div>
          <div className="my-2 grid grid-cols-12 gap-2">
            <div className="col-span-7 rounded-md bg-white/95 p-2.5 shadow-2xs">
              <div className="font-mono text-[8px] text-indigo-600">{slide?.type}</div>
              <div className="mt-0.5 text-[10px] font-semibold text-[#09090B]">
                AI Campaign Automation
              </div>
            </div>
            <div className="col-span-5 rounded-md bg-white/95 p-2.5 shadow-2xs">
              <div className="text-[8px] text-neutral-500">Lead Score</div>
              <div className="text-base font-bold text-[#09090B] tabular-nums">92%</div>
            </div>
          </div>
          <div className="rounded bg-white/80 px-2.5 py-1 text-[8px] text-neutral-600">
            Deal Pipeline • Ready to close
          </div>
        </div>
      );

    case 'orca-box':
    case 'orca-hierarchy':
    case 'orca-collateral':
    case 'orca-pattern':
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0B1120] p-4 text-white select-none">
          <div className="flex items-center justify-between font-mono text-[8px] text-neutral-400">
            <span>LOT / REF</span>
            <span className="text-[#00C3D0]">ORCA BIOTECH</span>
          </div>
          <div className="my-auto py-2">
            <span className="inline-block bg-[#0338C0] px-1.5 py-0.5 font-mono text-[8px] uppercase">
              Real-Time PCR Kit
            </span>
            <div className="mt-1 text-xl font-bold tracking-tight">M-Gene</div>
            <div className="font-mono text-[10px] text-neutral-300">TB-XDR Assay</div>
          </div>
          <div className="border-t border-white/15 pt-2 font-mono text-[8px] text-neutral-400">
            IVD DIAGNOSTIC • {String(slide?.type || '').toUpperCase()}
          </div>
        </div>
      );

    case 'anggun-box':
    case 'anggun-collage':
    case 'anggun-bottle':
    case 'anggun-apps':
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#F6EFE8] p-4 text-[#2D2420] select-none">
          <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-widest text-[#8C6D62]">
            <span>{slide?.type || 'Fragrance'}</span>
            <span>30ML</span>
          </div>
          <div className="my-auto border-y border-[#2D2420]/15 py-3 text-center">
            <div className="font-serif text-xl italic text-[#2D2420]">Anggun Deary</div>
            <div className="mt-1 text-[8px] uppercase tracking-[0.2em] text-[#8C6D62]">
              Extrait de Parfum
            </div>
          </div>
          <div className="flex justify-between text-[8px] text-[#8C6D62]">
            <span>Botanical Collage</span>
            <span className="font-mono">Packaging</span>
          </div>
        </div>
      );

    case 'decathlon-poster':
    case 'decathlon-table':
    case 'decathlon-icons':
    case 'decathlon-series':
      return (
        <div className="flex h-full w-full flex-col justify-between bg-[#0055A4] p-4 text-white select-none">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider">QUECHUA</span>
            <span className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[8px]">MH500</span>
          </div>
          <div className="my-auto space-y-2">
            <div className="text-sm font-bold leading-snug">
              Pelindung UV untuk Hiking Cuaca Panas
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div className="rounded bg-white/10 p-1.5">
                <div className="font-mono text-[10px] font-bold">&gt;95%</div>
                <div className="text-[8px] text-blue-100">UVA/UVB</div>
              </div>
              <div className="rounded bg-white/10 p-1.5">
                <div className="font-mono text-[10px] font-bold">15.000mm</div>
                <div className="text-[8px] text-blue-100">Schmerber</div>
              </div>
            </div>
          </div>
          <div className="border-t border-white/20 pt-1.5 font-mono text-[8px] text-blue-100">
            DECATHLON RETAIL • {String(slide?.type || '').toUpperCase()}
          </div>
        </div>
      );

    default:
      return (
        <div
          className="flex h-full w-full flex-col justify-between p-4 select-none"
          style={{
            background: `linear-gradient(135deg, ${accentColor}15 0%, ${accentColor}30 100%)`,
          }}
        >
          <span className="w-fit rounded bg-white/90 px-2 py-0.5 font-mono text-[9px] font-medium text-neutral-700">
            {slide?.type || 'Visual'}
          </span>
          <div className="my-auto text-center">
            <ImageIcon className="mx-auto h-6 w-6 opacity-40" style={{ color: accentColor }} />
            <p className="mt-1.5 text-[11px] font-medium text-neutral-700">
              {slide?.caption || 'Visual Slide'}
            </p>
          </div>
          <div className="font-mono text-[8px] text-neutral-500">Custom Portfolio Visual</div>
        </div>
      );
  }
}
