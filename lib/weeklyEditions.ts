// Server-only: reads weekly newspaper editions from data/weekly/<date>.json.
import fs from 'fs';
import path from 'path';

export type WeeklyStory = {
  headline: string;
  summary: string;
  source: string;
  published: string;
  url: string;
};

export type Lang = 'en' | 'hi';

export type SportsBox = {
  results: { match: string; result: string; note?: string }[];
  // `unconfirmed` marks fixtures that weren't checked against a primary listing.
  upcoming: { date: string; match: string; venue: string; unconfirmed?: boolean }[];
};

export type GoldBox = {
  // Date the rates are for, as shown to readers.
  asOf: string;
  rates: { label: string; price: string }[];
  note: string;
  source: string;
  url: string;
};

export type WeatherBox = {
  // Date the forecast was taken.
  asOf: string;
  days: { day: string; date: string; icon: string; summary: string; max: number; min: number; rain: number }[];
};

export type WeeklyEdition = {
  date: string;
  label?: string;
  period: string;
  // `key` is the English section name; Hindi files set it so anchors match.
  sections: { name: string; key?: string; stories: WeeklyStory[] }[];
  sports?: SportsBox;
  gold?: GoldBox;
  weather?: WeatherBox;
  // Stories that couldn't be read: headline and link only.
  also?: { headline: string; source: string; url: string }[];
};

const dir = path.join(process.cwd(), 'data', 'weekly');

// Newest first.
export function listEditionDates(): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .map((f) => f.slice(0, -5))
    .sort()
    .reverse();
}

const fileFor = (date: string, lang: Lang) => path.join(dir, lang === 'hi' ? `${date}.hi.json` : `${date}.json`);

export function hasEdition(date: string, lang: Lang): boolean {
  return fs.existsSync(fileFor(date, lang));
}

export function readEdition(date: string, lang: Lang = 'en'): WeeklyEdition {
  return JSON.parse(fs.readFileSync(fileFor(date, lang), 'utf8'));
}
