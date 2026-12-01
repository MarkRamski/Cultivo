// Componente de ícone sóbrio (traço fino, estilo Lucide) para o App Cultivo.
// Os paths são os mesmos do protótipo navegável (prototipo/app-mobile.js → ICONS),
// convertidos de <svg> web para react-native-svg para manter o visual idêntico.
//
// Uso:
//   <Icon name="eye" size={17} color="#fff" />
//   <Icon name={balanceHidden ? "eyeOff" : "eye"} size={17} color="#fff" />
//
// Nomes disponíveis: home, market, wallet, community, orders, eye, eyeOff,
// bell, cart, truck, plus, swap, info, arrowDown, arrowUp, basket, pen.

import React from "react";
import Svg, { Path, Circle, Line } from "react-native-svg";

type Shape =
  | { type: "path"; d: string; strokeWidth?: number }
  | { type: "circle"; cx: number; cy: number; r: number; strokeWidth?: number }
  | { type: "line"; x1: number; y1: number; x2: number; y2: number; strokeWidth?: number };

type IconDef = {
  /** Tamanho padrão (px) — igual ao width/height do SVG original do protótipo */
  size: number;
  /** stroke-width padrão — alguns ícones do protótipo usam 2.2 ou 2.5 */
  strokeWidth?: number;
  shapes: Shape[];
};

const ICONS: Record<string, IconDef> = {
  home: {
    size: 18,
    shapes: [{ type: "path", d: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" }],
  },
  market: {
    size: 18,
    shapes: [
      { type: "path", d: "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" },
      { type: "path", d: "M3 6h18" },
      { type: "path", d: "M16 10a4 4 0 0 1-8 0" },
    ],
  },
  wallet: {
    size: 18,
    shapes: [
      { type: "path", d: "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" },
      { type: "path", d: "M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" },
    ],
  },
  community: {
    size: 18,
    shapes: [{ type: "path", d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" }],
  },
  orders: {
    size: 18,
    shapes: [
      { type: "path", d: "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" },
      { type: "path", d: "m3.3 7 8.7 5 8.7-5" },
      { type: "path", d: "M12 22V12" },
    ],
  },
  eye: {
    size: 17,
    shapes: [
      { type: "path", d: "M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" },
      { type: "circle", cx: 12, cy: 12, r: 3 },
    ],
  },
  eyeOff: {
    size: 17,
    shapes: [
      { type: "path", d: "M9.88 9.88a3 3 0 1 0 4.24 4.24" },
      { type: "path", d: "M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" },
      { type: "path", d: "M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" },
      { type: "line", x1: 2, y1: 2, x2: 22, y2: 22 },
    ],
  },
  bell: {
    size: 17,
    shapes: [
      { type: "path", d: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" },
      { type: "path", d: "M10.3 21a1.94 1.94 0 0 0 3.4 0" },
    ],
  },
  cart: {
    size: 17,
    shapes: [
      { type: "circle", cx: 8, cy: 21, r: 1 },
      { type: "circle", cx: 19, cy: 21, r: 1 },
      { type: "path", d: "M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" },
    ],
  },
  truck: {
    size: 18,
    shapes: [
      { type: "path", d: "M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" },
      { type: "path", d: "M15 18H9" },
      { type: "path", d: "M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" },
      { type: "circle", cx: 17, cy: 18, r: 2 },
      { type: "circle", cx: 7, cy: 18, r: 2 },
    ],
  },
  plus: {
    size: 15,
    strokeWidth: 2.5,
    shapes: [
      { type: "path", d: "M5 12h14" },
      { type: "path", d: "M12 5v14" },
    ],
  },
  swap: {
    size: 16,
    shapes: [
      { type: "path", d: "m17 2 4 4-4 4" },
      { type: "path", d: "M3 11v-1a4 4 0 0 1 4-4h14" },
      { type: "path", d: "m7 22-4-4 4-4" },
      { type: "path", d: "M21 13v1a4 4 0 0 1-4 4H3" },
    ],
  },
  info: {
    size: 16,
    shapes: [
      { type: "circle", cx: 12, cy: 12, r: 10 },
      { type: "path", d: "M12 16v-4" },
      { type: "path", d: "M12 8h.01" },
    ],
  },
  arrowDown: {
    size: 15,
    strokeWidth: 2.2,
    shapes: [
      { type: "path", d: "M12 5v14" },
      { type: "path", d: "m19 12-7 7-7-7" },
    ],
  },
  arrowUp: {
    size: 15,
    strokeWidth: 2.2,
    shapes: [
      { type: "path", d: "m5 12 7-7 7 7" },
      { type: "path", d: "M12 19V5" },
    ],
  },
  basket: {
    size: 18,
    shapes: [
      { type: "path", d: "m15 11-1 9" },
      { type: "path", d: "m19 11-4-7" },
      { type: "path", d: "M2 11h20" },
      { type: "path", d: "m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4" },
      { type: "path", d: "m9 11 1 9" },
      { type: "path", d: "m5 11 4-7" },
    ],
  },
  pen: {
    size: 15,
    shapes: [
      { type: "path", d: "M12 20h9" },
      { type: "path", d: "M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" },
    ],
  },
  // Folha — marca do Cultivo (mesma forma do ícone gerado em assets/)
  leaf: {
    size: 20,
    shapes: [
      { type: "path", d: "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" },
      { type: "path", d: "M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" },
    ],
  },
};

export type IconName = keyof typeof ICONS;

export const ICON_NAMES = Object.keys(ICONS) as IconName[];

type IconProps = {
  name: IconName;
  /** Sobrescreve o tamanho padrão do ícone (px) */
  size?: number;
  /** Cor do traço — use Colors.* do tema para manter consistência */
  color?: string;
  /** Sobrescreve o stroke-width padrão */
  strokeWidth?: number;
};

export function Icon({ name, size, color = "#141f18", strokeWidth }: IconProps) {
  const def = ICONS[name] as IconDef | undefined;
  if (!def) return null;

  const w = size ?? def.size;
  const sw = strokeWidth ?? def.strokeWidth ?? 2;

  const shared = {
    stroke: color,
    strokeWidth: sw,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none" as const,
  };

  return (
    <Svg width={w} height={w} viewBox="0 0 24 24" {...shared}>
      {def.shapes.map((s, i) => {
        if (s.type === "path") {
          return <Path key={i} d={s.d} {...shared} strokeWidth={s.strokeWidth ?? sw} />;
        }
        if (s.type === "circle") {
          return <Circle key={i} cx={s.cx} cy={s.cy} r={s.r} {...shared} strokeWidth={s.strokeWidth ?? sw} />;
        }
        return <Line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} {...shared} strokeWidth={s.strokeWidth ?? sw} />;
      })}
    </Svg>
  );
}

export default Icon;
