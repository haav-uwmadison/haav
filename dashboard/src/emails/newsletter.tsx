// The Haav newsletter email: the layout plus the pieces newsletters/*/newsletter.mdx can use. Email clients ignore most
// modern CSS, so this is table layout with inline styles (the dark-mode block at the top is the one exception).
// Colors and type follow the website: zinc text, emerald links, a monospace tagline.
import { Children, isValidElement, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

const sans = '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';
const mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const ink = "#18181b";
const body = "#3f3f46";
const muted = "#71717a";
const rule = "#e4e4e7";
const emerald = "#047857";
const accent = "#10b981"; // emerald-500, the site's brand green (logo wave, accent-color)

const darkMode = `
  :root { color-scheme: light dark; supported-color-schemes: light dark; }
  a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; font: inherit !important; }
  @media (prefers-color-scheme: dark) {
    .bg { background-color: #0a0a0a !important; }
    .card { background-color: #0a0a0a !important; }
    .ink { color: #ededed !important; }
    .body { color: #d4d4d8 !important; }
    .muted { color: #a1a1aa !important; }
    .rule { border-color: #27272a !important; }
    .link { color: #34d399 !important; }
    .accent { color: #34d399 !important; }
    .button { background-color: #ededed !important; color: #18181b !important; }
  }
`;

export type NewsletterEmailProps = {
  /** Inbox preview text, hidden in the body. */
  preview?: string;
  /** Shown under the wordmark, e.g. "November 2026". */
  dateLabel?: string;
  /** The square logo mark in the header (public/email/haav-mark.png on the right origin). */
  logoUrl: string;
  /** Where the footer's unsubscribe link points. Resend replaces {{{RESEND_UNSUBSCRIBE_URL}}} in a broadcast. */
  unsubscribeUrl: string;
  children: ReactNode;
};

export function NewsletterEmail({ preview, dateLabel, logoUrl, unsubscribeUrl, children }: NewsletterEmailProps) {
  return (
    <html lang="en">
      {/* eslint-disable-next-line @next/next/no-head-element -- email HTML, not a Next page */}
      <head>
        <meta httpEquiv="Content-Type" content="text/html; charset=UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light dark" />
        <meta name="supported-color-schemes" content="light dark" />
        <meta name="format-detection" content="telephone=no, date=no, address=no, email=no" />
        <style dangerouslySetInnerHTML={{ __html: darkMode }} />
      </head>
      <body className="bg" style={{ margin: 0, padding: 0, backgroundColor: "#ffffff", fontFamily: sans }}>
        {preview && (
          <div style={{ display: "none", overflow: "hidden", maxHeight: 0, maxWidth: 0, opacity: 0, lineHeight: "1px", fontSize: "1px" }}>
            {preview}
            {/* Pad with invisible characters so the inbox doesn't pull in body text after the preview. */}
            {"‌ ".repeat(80)}
          </div>
        )}
        <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} className="bg" style={{ backgroundColor: "#ffffff" }}>
          <tbody>
            <tr>
              <td align="center" style={{ padding: "24px 16px" }}>
                <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} className="card" style={{ maxWidth: 600, backgroundColor: "#ffffff" }}>
                  <tbody>
                    <tr>
                      {/* A thin emerald bar across the top, the site's accent colour. */}
                      <td style={{ height: 4, lineHeight: "4px", fontSize: 0, backgroundColor: accent, borderRadius: 2 }}>&nbsp;</td>
                    </tr>
                    <tr>
                      <td className="rule" style={{ padding: "20px 0 18px", borderBottom: `1px solid ${rule}` }}>
                        <table role="presentation" width="100%" cellPadding={0} cellSpacing={0}>
                          <tbody>
                            <tr>
                              <td width={54} valign="middle" style={{ width: 54 }}>
                                <a href={SITE_URL} style={{ textDecoration: "none" }}>
                                  {/* eslint-disable-next-line @next/next/no-img-element -- this renders to email HTML, not a Next page */}
                                  <img src={logoUrl} width={42} height={42} alt="" style={{ display: "block", width: 42, height: 42, border: 0, borderRadius: 10 }} />
                                </a>
                              </td>
                              <td valign="middle">
                                <a href={SITE_URL} className="ink" style={{ color: ink, fontFamily: sans, fontSize: 26, lineHeight: "28px", fontWeight: 700, letterSpacing: "-0.03em", textDecoration: "none" }}>
                                  {SITE_NAME}
                                </a>
                                <div className="muted" style={{ marginTop: 3, color: muted, fontFamily: mono, fontSize: 11, lineHeight: "15px" }}>
                                  Highly Amphibious / Autonomous Vessel
                                </div>
                              </td>
                              <td align="right" valign="middle" style={{ paddingLeft: 12, whiteSpace: "nowrap" }}>
                                <div className="accent" style={{ color: emerald, fontFamily: mono, fontSize: 11, lineHeight: "15px", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase" }}>
                                  Newsletter
                                </div>
                                {dateLabel && (
                                  <div className="ink" style={{ marginTop: 3, color: ink, fontFamily: sans, fontSize: 14, lineHeight: "18px", fontWeight: 500 }}>
                                    {dateLabel}
                                  </div>
                                )}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </td>
                    </tr>
                    <tr>
                      <td style={{ padding: "28px 0 8px" }}>{children}</td>
                    </tr>
                    <tr>
                      <td className="rule muted" style={{ padding: "20px 0 0", borderTop: `1px solid ${rule}`, color: muted, fontSize: 13, lineHeight: "20px" }}>
                        Questions? Reply to this email or write <a href={`mailto:${CONTACT_EMAIL}`} className="link" style={{ color: emerald }}>{CONTACT_EMAIL}</a>.
                        <br />
                        <a href={unsubscribeUrl} className="link" style={{ color: emerald }}>Unsubscribe</a>
                        {" · "}
                        <a href={SITE_URL} className="link" style={{ color: emerald }}>haav.build</a>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
      </body>
    </html>
  );
}

// ---- Building blocks. newsletter.mdx maps plain Markdown onto these, so most newsletters never name them. ----

const block: CSSProperties = { margin: "0 0 16px", fontFamily: sans };

export const H1 = (p: ComponentProps<"h1">) => (
  <h1 {...p} className="ink" style={{ ...block, margin: "0 0 16px", color: ink, fontSize: 28, lineHeight: "34px", fontWeight: 600, letterSpacing: "-0.02em" }} />
);
export const H2 = (p: ComponentProps<"h2">) => (
  <h2 {...p} className="ink" style={{ ...block, margin: "28px 0 12px", color: ink, fontSize: 20, lineHeight: "26px", fontWeight: 600, letterSpacing: "-0.01em" }} />
);
export const H3 = (p: ComponentProps<"h3">) => (
  <h3 {...p} className="ink" style={{ ...block, margin: "24px 0 8px", color: ink, fontSize: 16, lineHeight: "24px", fontWeight: 600 }} />
);
export const P = (p: ComponentProps<"p">) => (
  <p {...p} className="body" style={{ ...block, color: body, fontSize: 16, lineHeight: "26px" }} />
);
export const A = (p: ComponentProps<"a">) => (
  <a {...p} className="link" style={{ color: emerald, textDecoration: "underline" }} />
);
export const UL = (p: ComponentProps<"ul">) => (
  <ul {...p} className="body" style={{ ...block, color: body, fontSize: 16, lineHeight: "26px", paddingLeft: 24 }} />
);
export const OL = (p: ComponentProps<"ol">) => (
  <ol {...p} className="body" style={{ ...block, color: body, fontSize: 16, lineHeight: "26px", paddingLeft: 24 }} />
);
export const LI = (p: ComponentProps<"li">) => <li {...p} style={{ margin: "0 0 6px" }} />;
export const Quote = (p: ComponentProps<"blockquote">) => (
  <blockquote {...p} className="body" style={{ ...block, margin: "0 0 16px", padding: "2px 0 2px 16px", borderLeft: `3px solid ${emerald}`, color: body, fontSize: 16, lineHeight: "26px" }} />
);
export const Code = (p: ComponentProps<"code">) => (
  <code {...p} style={{ fontFamily: mono, fontSize: 14, backgroundColor: "#f4f4f5", color: ink, padding: "1px 5px", borderRadius: 4 }} />
);
export const Hr = () => (
  <hr className="rule" style={{ margin: "28px 0", border: 0, borderTop: `1px solid ${rule}` }} />
);

const imageStyle: CSSProperties = { display: "block", width: "100%", maxWidth: "100%", height: "auto", border: `1px solid ${rule}`, borderRadius: 8 };

export const Img = ({ alt = "", ...p }: ComponentProps<"img">) => (
  // eslint-disable-next-line @next/next/no-img-element -- this renders to email HTML, not a Next page
  <img {...p} alt={alt} style={imageStyle} />
);

/** An image with a caption underneath, like the figures on the website. */
export function Figure({ caption, ...img }: ComponentProps<"img"> & { caption?: string }) {
  return (
    <div style={{ margin: "0 0 20px" }}>
      <Img {...img} />
      {caption && (
        <div className="muted" style={{ marginTop: 8, color: muted, fontSize: 13, lineHeight: "18px", fontFamily: sans }}>{caption}</div>
      )}
    </div>
  );
}

/**
 * Pictures side by side instead of one per row: <Grid><Figure ... /><Figure ... /></Grid>. `columns` is 2 (default) or 3.
 * Email clients can't crop with CSS, so give a grid square (or same-shaped) pictures to keep the rows even.
 */
export function Grid({ columns = 2, children }: { columns?: number | string; children?: ReactNode }) {
  const n = Math.min(Math.max(Number(columns) || 2, 2), 3);
  const items = Children.toArray(children).filter(isValidElement);
  const rows = Array.from({ length: Math.ceil(items.length / n) }, (_, r) => items.slice(r * n, r * n + n));
  const gap = 12;
  return (
    <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} style={{ margin: "0 0 4px", borderCollapse: "collapse", tableLayout: "fixed" }}>
      <tbody>
        {rows.map((row, r) => (
          <tr key={r}>
            {Array.from({ length: n }, (_, c) => (
              <td
                key={c}
                width={`${Math.floor(100 / n)}%`}
                valign="top"
                style={{ paddingLeft: c === 0 ? 0 : gap / 2, paddingRight: c === n - 1 ? 0 : gap / 2 }}
              >
                {row[c] ?? null}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A call-to-action button: <Button href="/join">Become a member</Button>. */
export function Button({ href, children }: { href: string; children: ReactNode }) {
  return (
    <div style={{ margin: "8px 0 20px" }}>
      <a
        href={href}
        className="button"
        style={{ display: "inline-block", backgroundColor: ink, color: "#ffffff", fontFamily: sans, fontSize: 15, fontWeight: 500, lineHeight: "20px", padding: "12px 22px", borderRadius: 6, textDecoration: "none" }}
      >
        {children}
      </a>
    </div>
  );
}

/**
 * A sponsor row: logo on the left, name and what they gave on the right.
 * <Sponsor src="logo.png" alt="Acme logo" name="Acme" href="https://acme.com" width="90">donated epoxy.</Sponsor>
 * `width` (px, default 170) sizes the logo inside its 190 px column; use a smaller one for a square logo.
 * `href` (optional) links the name to their site.
 */
export function Sponsor({ src, alt = "", name, href, width = 170, children }: { src: string; alt?: string; name: string; href?: string; width?: number | string; children?: ReactNode }) {
  return (
    <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} style={{ margin: "0 0 14px", borderCollapse: "collapse" }}>
      <tbody>
        <tr>
          <td width={190} valign="middle" style={{ width: 190, padding: "0 16px 0 0" }}>
            <div style={{ backgroundColor: "#ffffff", border: `1px solid ${rule}`, borderRadius: 8, padding: 10, textAlign: "center" }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- this renders to email HTML, not a Next page */}
              <img src={src} alt={alt} width={Number(width)} style={{ display: "inline-block", width: Number(width), maxWidth: "100%", height: "auto", border: 0 }} />
            </div>
          </td>
          <td valign="middle" className="body" style={{ fontFamily: sans, color: body, fontSize: 15, lineHeight: "23px" }}>
            {href ? (
              <a href={href} className="link" style={{ color: emerald, fontWeight: 700, textDecoration: "underline" }}>{name}</a>
            ) : (
              <strong className="ink" style={{ color: ink }}>{name}</strong>
            )}
            <br />
            {children}
          </td>
        </tr>
      </tbody>
    </table>
  );
}
