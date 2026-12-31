import { Anybody, Instrument_Sans } from "next/font/google";

// Anybody has a width axis from 50% to 150%, which is what lets the two
// headline words stretch and squeeze as the divider moves.
export const display = Anybody({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-display",
});

export const body = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-body",
});
