export interface ArtSpec { key: string; kind: string; name: string; m: string; optional?: boolean; facing?: string }
export function spec(): ArtSpec[];
export const KIND: Record<string, { w?: number; h?: number; ground?: number; out: number; alpha: boolean; char?: boolean }>;
