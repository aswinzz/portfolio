"use client";

import { useEffect, useState, type CSSProperties } from "react";
import {
  SNAPSHOT_DATE,
  bests,
  hyroxStations,
  races,
  sessions,
  targets,
  type Race,
} from "../lib/athlete-data";
import StretchWord from "./stretch-word";

const DAY_MS = 86_400_000;

const formatDate = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }).format(new Date(iso));

const toSeconds = (time: string) =>
  time.split(":").reduce((total, part) => total * 60 + Number(part), 0);

/** The visitor's local date as YYYY-MM-DD, or null until the page has loaded. */
function useToday() {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    setToday(`${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`);
  }, []);
  return today;
}

function Countdown({ next, today }: { next?: Race; today: string | null }) {
  if (!next) {
    return <p className="lead">The season is done. The next start line is being picked.</p>;
  }
  const days = today ? Math.round((Date.parse(next.date) - Date.parse(today)) / DAY_MS) : null;
  const date = formatDate(next.date, { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="countdown">
      <p className="countdown-days">{days === null ? "" : days === 0 ? "Today" : days}</p>
      <p className="lead">
        {days ? `${days === 1 ? "day" : "days"} until the ` : ""}
        {next.name}
        <span className="quiet">
          {next.detail}, {date}
        </span>
      </p>
    </div>
  );
}

const slowestStation = Math.max(...hyroxStations.map((s) => toSeconds(s.solo)));
const barWidth = (time: string) =>
  ({ "--bar": toSeconds(time) / slowestStation }) as CSSProperties;

export default function AthletePanel() {
  const today = useToday();
  const reference = today ?? SNAPSHOT_DATE;
  const next = races.find((race) => !race.result && race.date >= reference);

  return (
    <>
      <section className="hero">
        <StretchWord text="ATHLETE" />
        <div className="stage" data-stage />
        <div className="hero-foot">
          <Countdown next={next} today={today} />
          <div className="actions">
            <a className="button" href="https://instagram.com/aswin_vb" target="_blank" rel="noreferrer">
              Follow on Instagram
            </a>
          </div>
        </div>
      </section>

      <section className="block">
        <h2>Personal bests</h2>
        <p className="intro">
          My half marathon went from 2:15 in February to 1:44 in October. The course drawn above is
          the one I ran it on.
        </p>
        <ul className="bests">
          {bests.map((best) => (
            <li key={best.distance}>
              <h3>{best.distance}</h3>
              <p className="best-time">{best.time}</p>
              <p className="best-note">
                {best.pace}
                <span className="quiet">{best.where}</span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="block">
        <h2>The road to Da Nang</h2>
        <p className="intro">Every start line since February, and the ones still to come.</p>
        <ol className="races">
          {races.map((race) => {
            const state = race.result ? "done" : race === next ? "next" : "ahead";
            return (
              <li key={race.date} data-state={state}>
                <time dateTime={race.date}>
                  {formatDate(race.date, { day: "numeric", month: "short" })}
                  <span>{race.date.slice(0, 4)}</span>
                </time>
                <div>
                  <h3>{race.name}</h3>
                  <p className="quiet">{race.detail}</p>
                </div>
                <p className="race-result">
                  {race.result ?? (state === "next" ? "Next" : race.date < reference ? "Result soon" : "")}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="block">
        <h2>HYROX, station by station</h2>
        <p className="intro">
          Solo in Delhi against doubles in Mumbai, where a partner shares the work. Shorter is
          faster.
        </p>
        <p className="key">
          <span className="key-solo">Solo, 1:32:09</span>
          <span className="key-doubles">Doubles, 1:26:29</span>
        </p>
        <ul className="stations">
          {hyroxStations.map((s) => (
            <li key={s.station}>
              <h3>{s.station}</h3>
              <div className="bars">
                <p className="bar bar-solo" style={barWidth(s.solo)}>
                  <span className="sr-only">Solo </span>
                  {s.solo}
                </p>
                <p className="bar bar-doubles" style={barWidth(s.doubles)}>
                  <span className="sr-only">Doubles </span>
                  {s.doubles}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="block">
        <h2>
          {sessions.total} sessions in {sessions.year}
        </h2>
        <p className="intro">One mark for every workout I logged on Strava that year.</p>
        <ul className="sessions">
          {sessions.bySport.map((group) => (
            <li key={group.sport}>
              <div className="session-head">
                <h3>{group.sport}</h3>
                <p>{group.count}</p>
                {group.longest && <p className="quiet">{group.longest}</p>}
              </div>
              <div className="marks" aria-hidden="true">
                {Array.from({ length: group.count }, (_, i) => (
                  <i key={i} />
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="block">
        <h2>Still chasing</h2>
        <ul className="targets">
          {targets.map((target) => (
            <li key={target}>{target}</li>
          ))}
        </ul>
      </section>

      <footer className="block foot">
        <h2>Come train along</h2>
        <nav aria-label="Athlete links">
          <a className="text-link" href="https://instagram.com/aswin_vb" target="_blank" rel="noreferrer">Instagram</a>
          <a className="text-link" href="https://twitter.com/aswinvb1" target="_blank" rel="noreferrer">Twitter</a>
          <a className="text-link" href="mailto:aswinvb.aswin6@gmail.com">Email</a>
        </nav>
        <p className="quiet">
          Stats updated {formatDate(SNAPSHOT_DATE, { day: "numeric", month: "long", year: "numeric" })}
        </p>
      </footer>
    </>
  );
}
