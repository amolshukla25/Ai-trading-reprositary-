/**
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Sliders, Check, Grid, Shield, LayoutGrid, Eye, HelpCircle } from "lucide-react";

export type AccentColor = "amber" | "emerald" | "cyan" | "violet" | "rose" | "slate";
export type BorderStyle = "double" | "minimal" | "rounded";
export type GridOverlay = "off" | "blueprint" | "scanlines" | "dots";
export type LayoutDensity = "standard" | "compact" | "spacious";

export interface UIThemeConfig {
  accentColor: AccentColor;
  borderStyle: BorderStyle;
  gridOverlay: GridOverlay;
  density: LayoutDensity;
}

interface UICustomizerProps {
  themeConfig: UIThemeConfig;
  setThemeConfig: React.Dispatch<React.SetStateAction<UIThemeConfig>>;
  isDark: boolean;
}

export default function UICustomizer({ themeConfig, setThemeConfig, isDark }: UICustomizerProps) {
  const accents: { id: AccentColor; label: string; colorClass: string; bgClass: string }[] = [
    { id: "amber", label: "Amber Core", colorClass: "text-amber-500", bgClass: "bg-amber-500" },
    { id: "emerald", label: "Terminal Green", colorClass: "text-emerald-500", bgClass: "bg-emerald-500" },
    { id: "cyan", label: "Turing Cyan", colorClass: "text-sky-400", bgClass: "bg-sky-400" },
    { id: "violet", label: "Quantum Violet", colorClass: "text-violet-500", bgClass: "bg-violet-500" },
    { id: "rose", label: "Capitulation Rose", colorClass: "text-rose-500", bgClass: "bg-rose-500" },
    { id: "slate", label: "Noir Platinum", colorClass: "text-neutral-400", bgClass: "bg-neutral-400" }
  ];

  const borderStyles: { id: BorderStyle; label: string; desc: string }[] = [
    { id: "double", label: "Double Retro Bezel", desc: "Rigid industrial-designed high-contrast outline" },
    { id: "minimal", label: "Razor Minimalist", desc: "Thin razor edges with spacious layout gaps" },
    { id: "rounded", label: "Rounded Glass", desc: "Softer container boundaries of modern web viewports" }
  ];

  const gridOverlays: { id: GridOverlay; label: string; desc: string }[] = [
    { id: "off", label: "Classic Flat", desc: "No background structures" },
    { id: "blueprint", label: "CAD graph grids", desc: "Blueprint grid patterns underlying containers" },
    { id: "scanlines", label: "CRT Cyber Scanlines", desc: "Horizontal monitor scanline sweeps" },
    { id: "dots", label: "Dotted Grid Charting", desc: "Elegant high-density grid dots coordinate structure" }
  ];

  const densities: { id: LayoutDensity; label: string; desc: string }[] = [
    { id: "standard", label: "Standard Workspace", desc: "Optimal balance of padding and line spacing" },
    { id: "compact", label: "Dense Bloomberg Feed", desc: "Maximize telemetry data density and minimize screen scrolls" },
    { id: "spacious", label: "Executive Bento Gallery", desc: "Generous negative space for clean executive monitoring" }
  ];

  return (
    <div 
      className={`p-6 border-2 transition-all duration-300 relative ${
        isDark 
          ? "bg-neutral-950 border-neutral-800 text-neutral-200" 
          : "bg-zinc-50 border-zinc-300 text-zinc-950"
      }`}
      id="custom-ui-palette-builder"
    >
      <div className="flex items-center justify-between border-b pb-4 mb-6 border-neutral-800 dark:border-neutral-200">
        <div>
          <span className="font-mono text-[9px] font-black uppercase tracking-[0.25em] text-neutral-500">COSMETIC CUSTOMIZATION CONSOLE</span>
          <h2 className="text-lg font-mono tracking-tight font-black uppercase flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-500 animate-pulse" />
            Dynamic Workspace UI Customizer
          </h2>
        </div>
        <span className="font-mono text-[9px] border border-current px-2 py-0.5 opacity-60 uppercase font-black">
          UI VER: v1.8 (Interactive)
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 font-mono text-xs">
        {/* Accent Colors Selection */}
        <div className="flex flex-col gap-3">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500 flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5" />
            1. Accent Color Hue
          </span>
          <p className="text-[11px] text-neutral-400 mb-1 leading-relaxed">
            Choose the neon key highlights used for indicators, trigger flashes, buttons and active state metrics.
          </p>
          <div className="grid grid-cols-2 gap-2">
            {accents.map((accent) => {
              const isSelected = themeConfig.accentColor === accent.id;
              return (
                <button
                  key={accent.id}
                  onClick={() => setThemeConfig(prev => ({ ...prev, accentColor: accent.id }))}
                  className={`p-2 border text-[10px] text-left font-black uppercase tracking-wide flex items-center justify-between cursor-pointer transition ${
                    isSelected 
                      ? "border-current bg-amber-500/10 opacity-100" 
                      : "opacity-60 hover:opacity-100 border-neutral-800/40"
                  }`}
                  style={{ borderColor: isSelected ? "var(--color-accent)" : "" }}
                >
                  <span className="flex items-center gap-2">
                    <span className={`w-2 h-2 ${accent.bgClass}`}></span>
                    {accent.label}
                  </span>
                  {isSelected && <span className="text-[8px] font-black text-amber-500">★</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Border styling selector */}
        <div className="flex flex-col gap-3">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" />
            2. Container Bezels
          </span>
          <p className="text-[11px] text-neutral-400 mb-1 leading-relaxed">
            Alter the outer frame borders of all terminal dashboards and chart boxes.
          </p>
          <div className="flex flex-col gap-2">
            {borderStyles.map((style) => {
              const isSelected = themeConfig.borderStyle === style.id;
              return (
                <button
                  key={style.id}
                  onClick={() => setThemeConfig(prev => ({ ...prev, borderStyle: style.id }))}
                  className={`p-2 border text-left cursor-pointer transition ${
                    isSelected 
                      ? "border-amber-500 bg-amber-500/10 opacity-100" 
                      : "opacity-65 hover:opacity-100 border-neutral-800/40"
                  }`}
                >
                  <div className="font-black uppercase tracking-wider text-[10px]">{style.label}</div>
                  <div className="text-[9.5px] text-neutral-500 leading-snug font-normal mt-0.5">{style.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid overlays matrix choices */}
        <div className="flex flex-col gap-3">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500 flex items-center gap-1.5">
            <Grid className="w-3.5 h-3.5" />
            3. Blueprint Overlays
          </span>
          <p className="text-[11px] text-neutral-400 mb-1 leading-relaxed">
            Embed realistic horizontal sweeps, blueprint CAD matrices, or grids behind the terminal workspace.
          </p>
          <div className="flex flex-col gap-2">
            {gridOverlays.map((grid) => {
              const isSelected = themeConfig.gridOverlay === grid.id;
              return (
                <button
                  key={grid.id}
                  onClick={() => setThemeConfig(prev => ({ ...prev, gridOverlay: grid.id }))}
                  className={`p-2 border text-left cursor-pointer transition ${
                    isSelected 
                      ? "border-amber-500 bg-amber-500/10 opacity-100" 
                      : "opacity-65 hover:opacity-100 border-neutral-800/40"
                  }`}
                >
                  <div className="font-black uppercase tracking-wider text-[10px]">{grid.label}</div>
                  <div className="text-[9.5px] text-neutral-500 leading-snug font-normal mt-0.5">{grid.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sizing & Density Layout presets */}
        <div className="flex flex-col gap-3">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500 flex items-center gap-1.5">
            <LayoutGrid className="w-3.5 h-3.5" />
            4. Layout Spacer Blocks
          </span>
          <p className="text-[11px] text-neutral-400 mb-1 leading-relaxed">
            Modify spacing ratios, paddings, and bounds of data widgets across the viewport.
          </p>
          <div className="flex flex-col gap-2">
            {densities.map((dens) => {
              const isSelected = themeConfig.density === dens.id;
              return (
                <button
                  key={dens.id}
                  onClick={() => setThemeConfig(prev => ({ ...prev, density: dens.id }))}
                  className={`p-2 border text-left cursor-pointer transition ${
                    isSelected 
                      ? "border-amber-500 bg-amber-500/10 opacity-100" 
                      : "opacity-65 hover:opacity-100 border-neutral-800/40"
                  }`}
                >
                  <div className="font-black uppercase tracking-wider text-[10px]">{dens.label}</div>
                  <div className="text-[9.5px] text-neutral-500 leading-snug font-normal mt-0.5">{dens.desc}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className={`mt-5 pt-4 text-[10px] font-mono border-t border-dashed flex justify-between items-center text-neutral-400 ${
        isDark ? "border-neutral-800" : "border-zinc-300"
      }`}>
        <span className="uppercase tracking-wide">
          All settings persist locally in real-time. Feel free to toggle modes at will!
        </span>
        <span className="animate-pulse flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          PLATFORM RENDER ENGINE OK
        </span>
      </div>
    </div>
  );
}
