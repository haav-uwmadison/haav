import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ADVISORS, GROUPS, TEAM } from "@/lib/team";
import { CONTACT_EMAIL, SITE_DESCRIPTION, pageMetadata } from "@/lib/site";
import { PROGRESS, type ProgressPhoto } from "@/lib/progress";
import { SPONSORS, type Sponsor } from "@/lib/sponsors";
import { TIMELINE } from "@/lib/timeline";
import { InquiryForm } from "./inquiry-form";

export const metadata: Metadata = pageMetadata({ description: SITE_DESCRIPTION, path: "/" });

const h2 ="text-2xl font-semibold tracking-tight";
const section = "scroll-mt-20 border-t border-zinc-200 pt-12 dark:border-zinc-800";
const cta = "inline-flex min-h-11 items-center justify-center rounded-lg px-5 text-sm font-medium transition-colors sm:w-auto";
const prose = "mt-4 text-pretty text-lg leading-relaxed text-zinc-700 dark:text-zinc-300";

export default function Page() {
  return (
    <div className="space-y-12">
      <section className="pt-8">
        <h1 className="tagline text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300">
          <span className="sr-only">Haav: </span>Highly Amphibious / Autonomous Vessel
        </h1>
        <figure className="mt-6">
        <div className="overflow-hidden rounded-card border border-zinc-200 bg-white dark:border-zinc-700">
          <Image
            src="/haav-hull-photo.webp"
            alt="Two team members standing behind the untrimmed fiberglass Haav hull on a work table"
            width={1600}
            height={1200}
            priority
            sizes="(min-width: 672px) 624px, calc(100vw - 3rem)"
            className="h-auto w-full"
          />
        </div>
        <figcaption className="mt-2 text-sm text-zinc-500">Our fiberglass hull, fresh out of the mold.</figcaption>
        </figure>
        <p className="mt-10 text-xl leading-relaxed">
          We are a student team building an autonomous boat from the ground up at UW-Madison.
        </p>
        <Image
          src="/uw-logo-horizontal.png"
          alt="University of Wisconsin–Madison"
          width={1542}
          height={527}
          className="mt-4 h-auto w-48 max-w-full rounded bg-white p-2 sm:w-64"
        />
        <p className={prose}>
          We are participating in the{" "}
          <a href="https://pepworkforce.com" className="text-emerald-700 underline underline-offset-4 hover:text-emerald-600 dark:text-emerald-400">
            PEP2027 Autonomous Uncrewed Division
          </a>
          , a 2 mile point to point time challenge.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/join" className={`${cta} bg-zinc-900 text-white hover:bg-emerald-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-emerald-400`}>
            Join the team
          </Link>
          <Link href="/#contact" className={`${cta} border border-zinc-300 hover:border-emerald-600 hover:text-emerald-700 dark:border-zinc-700 dark:hover:text-emerald-400`}>
            Sponsor the build
          </Link>
        </div>
      </section>

      <section id="strategy" className={section}>
        <h2 className={h2}>Our strategy</h2>
        <p className={prose}>
          We treated this project as a systems engineering problem from day one. The three primary components are the hull
          shape and build, the motors and the batteries. The hull sets the power it takes to get on plane. On the other end,
          the motor sets the power we can deliver. The battery sets how much power we can deliver at any given instant and
          for how long, and it drives the weight. This system is very, very dynamic! :)
        </p>
        <p className={prose}>
          Our main constraint quickly became our batteries, since we had no budget to buy any: three 30 Ah LFP batteries
          donated by{" "}
          <a href="https://www.bigjoeforklifts.com" className="text-emerald-700 underline underline-offset-4 hover:text-emerald-600 dark:text-emerald-400">
            Big Joe Forklifts
          </a>
          ! We then designed the hull and motor around those limits, finding the optimum by
          minimizing the time to run 2 miles on plane.
        </p>
        <p className={prose}>
          As we fabricate, we can adjust our target speed and completion time, and refine the second iteration of parts,
          mainly the propellers, shafts, trim tabs and weight placement, to improve within our original bounds.
        </p>
        <p className={prose}>
          This balance of finding optimizations early through simulation while iterating at each level is key to our
          team&apos;s success. As Blake Scholl says:
        </p>
        <blockquote className="mt-4 text-lg leading-relaxed text-zinc-700 italic dark:text-zinc-300">
          &ldquo;Don&apos;t design the hardware, design the algorithm for designing the hardware.&rdquo;
        </blockquote>
      </section>

      <section id="sponsors" className={section}>
        <h2 className={h2}>Our sponsors</h2>
        <SponsorList sponsors={SPONSORS} />
      </section>

      <section id="progress" className={section}>
        <h2 className={h2}>Progress</h2>
        <p className={prose}>
          In December we 3D printed a mold, laid up our fiberglass hull in three layers of chopped strand mat and one of
          woven glass, and vacuum bagged it.
        </p>
        <ProgressGallery photos={PROGRESS} />
      </section>

      <section id="cfd" className={section}>
        <h2 className={h2}>Hull simulation</h2>
        <p className={prose}>
          We test the hull in OpenFOAM, an open-source fluid dynamics solver. Here it accelerates to 30 mph: watch how it
          settles into its trim and what it does to the water around it.
        </p>
        <p className="mt-5 rounded-lg border border-emerald-600/40 bg-emerald-50 p-4 leading-relaxed text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">
          <strong className="font-semibold">Watch for porpoising:</strong>{" "}
          as the speed builds, the bow starts bobbing up
          and down. It&apos;s a far easier problem to solve on a screen than on the water.
        </p>
        <figure className="mt-6">
          <video
            controls
            muted
            loop
            playsInline
            preload="metadata"
            poster="/cfd/hull-speed-ramp-poster.jpg"
            width={1280}
            height={720}
            className="h-auto w-full rounded-lg border border-zinc-200 bg-white dark:border-zinc-700"
          >
            <source src="/cfd/hull-speed-ramp.mp4" type="video/mp4" />
            Your browser can&rsquo;t play this video. <a href="/cfd/hull-speed-ramp.mp4">Download it</a>.
          </video>
          <figcaption className="mt-2 text-sm text-zinc-500">
            OpenFOAM simulation of the hull as its speed ramps up, showing porpoising. Color on the water is surface height (mm); color on the hull is
            pressure (kPa).
          </figcaption>
        </figure>
      </section>

      <section id="groups" className={section}>
        <h2 className={h2}>Primary groups</h2>
        <ol className="mt-8 grid gap-3 sm:grid-cols-2">
          {GROUPS.map((g, i) => (
            <li key={g} className="flex items-baseline gap-x-4 rounded-card border border-zinc-200 px-4 py-3 transition-colors hover:border-emerald-600/60 dark:border-zinc-800">
              <span className="shrink-0 font-mono text-sm tabular-nums text-emerald-700 dark:text-emerald-400">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-lg leading-snug">{g}</span>
            </li>
          ))}
        </ol>
        <p className={prose}>
          Want to work on one of these?{" "}
          <Link href="/join" className="text-emerald-700 underline underline-offset-4 hover:text-emerald-600 dark:text-emerald-400">
            Join the team
          </Link>
          .
        </p>
      </section>

      <section id="timeline" className={section}>
        <h2 className={h2}>Timeline</h2>
        <p className="tagline mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-zinc-500">
          <span className="inline-flex items-center gap-2"><span aria-hidden className="size-3 rounded-full border-2 border-emerald-600 bg-emerald-600" />Milestone</span>
          <span className="inline-flex items-center gap-2"><span aria-hidden className="size-3 rounded-full border-2 border-emerald-600" />Phase</span>
        </p>
        {/* A rail with a marker per entry: a filled dot for a milestone (a single day), a hollow ring for a phase (a stretch of work). */}
        <ol className="relative ml-3 mt-8 border-l-2 sm:ml-32 border-zinc-200 dark:border-zinc-700">
          {TIMELINE.map((m) => {
            const stretch = /–|^From |^Until /.test(m.when);
            return (
              <li key={m.label} className="relative pb-8 pl-6 last:pb-0">
                <span
                  aria-hidden
                  className={`absolute -left-[8px] top-[7px] size-3.5 rounded-full border-2 border-emerald-600 ring-4 ring-white dark:ring-zinc-950 ${
                    stretch ? "bg-white dark:bg-zinc-950" : "bg-emerald-600"
                  }`}
                />
                <time dateTime={m.date} className="block text-sm text-zinc-500 sm:absolute sm:right-full sm:top-1 sm:mr-5 sm:w-28 sm:text-right">
                  {m.when}
                </time>
                <div className="text-lg font-semibold leading-snug">{m.label}</div>
                {m.detail && <p className="mt-1 leading-relaxed text-zinc-600 dark:text-zinc-400">{m.detail}</p>}
              </li>
            );
          })}
        </ol>
      </section>

      <section id="team" className={section}>
        <h2 className={h2}>Team</h2>
        <People people={TEAM} />
      </section>

      <section id="advisors" className={section}>
        <h2 className={h2}>Advisors</h2>
        <People people={ADVISORS} />
      </section>

      <section id="contact" className={section}>
        <h2 className={h2}>Sponsor the build</h2>
        <p className={prose}>
          We are looking for funds, parts and skills. If your company or lab would like to help, or would like to learn more, please fill out the form below! 
        </p>
        <div className="mt-8">
          <InquiryForm />
        </div>
        <p className="mt-6 text-sm text-zinc-500">
          Prefer email?{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-emerald-700 underline underline-offset-4 hover:text-emerald-600 dark:text-emerald-400">
            {CONTACT_EMAIL}
          </a>
        </p>
      </section>
    </div>
  );
}

function People({ people }: { people: readonly { name: string; role: string; bio: string; linkedin?: string }[] }) {
  return (
    <dl className="mt-8 space-y-8">
      {people.map((m) => (
        <div key={m.name} className="flex gap-4">
          <span
            aria-hidden
            className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
          >
            {m.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("")}
          </span>
          <div className="min-w-0">
          <dt className="flex flex-wrap items-baseline gap-x-3">
            <span className="text-lg font-semibold">{m.name}</span>
            <span className="text-zinc-500">{m.role}</span>
          </dt>
          <dd className="mt-2 leading-relaxed text-zinc-700 dark:text-zinc-300">{m.bio}</dd>
          {m.linkedin && (
            <dd className="mt-3 text-sm">
              <a
                href={m.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${m.name} on LinkedIn`}
                className="inline-flex min-h-9 items-center rounded-full border border-emerald-600/40 px-3 text-emerald-700 transition-colors hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950"
              >
                LinkedIn ↗
              </a>
            </dd>
          )}
          </div>
        </div>
      ))}
    </dl>
  );
}

// One row of sponsor logos, each linking to the sponsor's site. The white tile keeps dark logos legible in dark mode.
function SponsorList({ sponsors }: { sponsors: readonly Sponsor[] }) {
  return (
    <ul aria-label="Our sponsors" className="mt-8 space-y-20">
      {sponsors.map((s) => (
        <li key={s.name}>
          <a
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${s.name} (opens in a new tab)`}
            className="flex w-full items-center justify-center rounded-card bg-white py-1 transition-opacity hover:opacity-80"
          >
            <Image
              src={s.logo.src}
              alt={s.name}
              width={s.logo.width}
              height={s.logo.height}
              unoptimized={s.logo.src.endsWith(".svg")}
              className={s.width ? "h-auto" : "h-auto max-h-24 w-auto max-w-72"}
              style={s.width ? { width: `min(100%, ${s.width}px)` } : undefined}
            />
          </a>
        </li>
      ))}
    </ul>
  );
}

// The first photo is shown full width and the rest in two columns, each cropped to 4:3 so the rows line up.
function ProgressGallery({ photos }: { photos: readonly ProgressPhoto[] }) {
  return (
    <ul aria-label="Progress photos" className="mt-8 grid items-start gap-6 sm:grid-cols-2">
      {photos.map((p, i) => (
        <li key={p.src} className={i === 0 ? "sm:col-span-2" : undefined}>
          <figure>
            <div className="overflow-hidden rounded-card border border-zinc-200 bg-white dark:border-zinc-700">
              <Image
                src={p.src}
                alt={p.alt}
                width={p.width}
                height={p.height}
                sizes={i === 0 ? "(min-width: 672px) 624px, calc(100vw - 3rem)" : "(min-width: 672px) 300px, calc(100vw - 3rem)"}
                className={i === 0 ? "h-auto w-full" : "aspect-[4/3] w-full object-cover"}
                style={i === 0 || !p.focus ? undefined : { objectPosition: p.focus }}
              />
            </div>
            <figcaption className="mt-2 text-sm text-zinc-500">{p.caption}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
