import { useState, useEffect } from "react";
import { saveGrowthRecord } from "./lib/marketingApi";
const sheets = [
  [
    "\ud83c\udfeb",
    "Elementary schools and PTOs",
    "school",
    "PTO president, fundraising chair or school secretary",
    "Who collects sizes and payments when you run a spirit wear sale?",
    "Families can order youth and adult sizes directly from a school store. Volunteers can spend less time sorting forms and money.",
    "Offer mascot tees, family hoodies and staff quarter-zips in several designs.",
    "Suggest field day shirts, fun run water bottles or fifth-grade keepsakes.",
    "Ask about teacher gifts, auction items and school fundraising.",
    "What happens when a student joins after the sale closes?",
    "Would it help to see a store with a few designs in school colors?",
  ],
  [
    "\ud83c\udf92",
    "Middle schools",
    "school",
    "ASB adviser, activities coordinator or athletic director",
    "How do smaller clubs get gear when only a few students want it?",
    "Many products work in small quantities. A club can start with one design and offer reorders.",
    "Group school hoodies, PE shirts and staff polos in a school store.",
    "Offer shirts for robotics, drama, band, choir or leadership groups.",
    "Consider eighth-grade promotion shirts, awards and personalized bottles.",
    "Which clubs have trouble meeting minimums?",
    "Who approves club designs and ASB fundraising?",
  ],
  [
    "\ud83c\udf93",
    "High schools and athletics",
    "school",
    "Athletic director, booster president, coach or activities adviser",
    "Do teams and clubs arrange their own gear or work through the school?",
    "We can work with one program or organize a school store with separate team and club choices.",
    "Offer practice shirts, warmups, coach polos and fan gear with player numbers.",
    "Ask about senior night gifts, banquet plaques and playoff apparel.",
    "Include band, theater, graduation committees, staff and alumni.",
    "Which program needs help with small orders or late additions?",
    "Is there a booster fundraiser or recognition event coming up?",
  ],
  [
    "\u26be",
    "Little League baseball",
    "team",
    "League president, fundraising chair or team parent coordinator",
    "Can families buy gear for their own team after registration closes?",
    "A league store can give families team choices without volunteers buying stock for a merchandise table.",
    "Suggest raglan tees, patch hats, player-number hoodies and car decals.",
    "Offer bag tags, dugout banners and coach or sponsor gifts.",
    "Ask about opening day, All-Stars, tournaments and closing ceremonies.",
    "How do you handle late registrations and replacements?",
    "Would league fundraising or a team travel fundraiser be more useful?",
  ],
  [
    "\u26bd",
    "Youth soccer",
    "club",
    "Club director, team manager or fundraising coordinator",
    "What do families ask for that your uniform supplier doesn\u2019t cover?",
    "We can start with fan gear, travel items or coach gifts within your supplier agreement.",
    "Offer training tops, warmups, team travel hoodies and coach quarter-zips.",
    "Suggest personalized bottles, bag tags, beanies and vehicle magnets.",
    "Discuss camp shirts, tournament fundraising and referee appreciation.",
    "Which products can teams source independently?",
    "Is a team raising money for travel or planning a banquet?",
  ],
  [
    "\ud83c\udfc0",
    "Youth basketball",
    "team",
    "Program director, board member or coach",
    "How do families order a shirt with their player\u2019s number?",
    "A family can order personalized gear directly. Coaches can arrange a separate group order for practice gear.",
    "Offer shooting shirts, warmups, hoodies and coaches\u2019 apparel.",
    "Suggest gym bag tags, bottles, decals and tournament banners.",
    "Explore clinic shirts, championship gear and end-of-season gifts.",
    "When do rosters settle and how do you handle late additions?",
    "Would fan gear sales help with program expenses?",
  ],
  [
    "\u26ea",
    "Churches and ministries",
    "nonprofit",
    "Church administrator, ministry leader or volunteer coordinator",
    "Which upcoming event has the most volunteers to organize?",
    "Matching shirts or badges help guests find the right person. Each ministry can order for its own group.",
    "Offer welcome team polos, children\u2019s ministry badges and outreach shirts.",
    "Suggest youth hoodies, VBS shirts, retreat tumblers and camp gear.",
    "Explore mission trip fundraising, welcome gifts and engraved volunteer awards.",
    "Do ministries order separately or through the church office?",
    "Would a one-time group order or a congregation store work better?",
  ],
  [
    "\ud83e\udd1d",
    "Professional associations",
    "other",
    "Local president, membership lead or conference organizer",
    "How do members or local chapters order branded items today?",
    "Members could order directly, while a chapter could place one group order for a conference.",
    "Offer chapter shirts, campaign apparel, polos and quarter-zips.",
    "Suggest conference totes, name badges, tumblers and new member kits.",
    "Explore leadership plaques, retirement gifts and educator appreciation.",
    "Do you require union-made items, union printing or approved vendors?",
    "Who approves logo use and local chapter designs?",
  ],
];
const style = `
.outreach{max-width:850px;margin:auto;padding:20px;color:#183644;background:white;border-radius:16px;font:17px/1.5 system-ui}
.outreach button,.outreach input,.outreach textarea,.outreach select{font:inherit;padding:12px;border-radius:10px;border:1px solid #92acb2;color:#183644;background:white;min-height:48px}
.outreach button{cursor:pointer;margin:4px 5px 4px 0}
.outreach button:hover{background:#e4f7f5}
.outreach button.primary{background:#06655e;color:white}
.outreach :disabled{opacity:.6}
.outreach label{display:block;font-weight:600;margin:14px 0}
.outreach input,.outreach textarea,.outreach select{display:block;width:100%;box-sizing:border-box;font-weight:400}
.outreach .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:8px}
.outreach .cards button{text-align:left;display:flex;gap:16px;align-items:center;font-weight:600}
.outreach .cards span{font-size:32px}
.outreach article{white-space:pre-wrap;overflow-wrap:anywhere;background:#eff8f6;padding:18px;margin:12px 0}
.outreach h2{font-size:24px}
@media print{
body:has(.outreach) *:not(:has(.outreach)):not(.outreach,.outreach *){display:none!important}
body:has(.outreach),body *:has(.outreach),.outreach{display:block!important;overflow:visible!important;position:static!important;height:auto!important;max-height:none!important;padding:0!important;margin:0!important;width:auto!important}
.outreach>:not(.paper){display:none!important}
.outreach .paper article{background:white;color:black;font:12pt/1.4 sans-serif;padding:0}
}`;
const norm = (s) => s.trim().replace(/\s+/g, " ").toLowerCase();
export default function Outreach({ data, canWrite, advanced, reload, open }) {
  const [index, pick] = useState(null),
    [step, go] = useState(1),
    [draft, edit] = useState(null),
    [busy, lock] = useState(false),
    [error, warn] = useState(""),
    [info, set] = useState({
      org: "",
      contact: "",
      notes: "",
      owner: "Diana",
      date: "",
      action: "",
    }),
    [done, finish] = useState(null),
    [created, remember] = useState(null),
    [overrides, update] = useState({});
  const [, title, segment, who, ask, why, x, y, z, q, r] = sheets[index] || [];
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step, draft !== null]);
  const key = "Outreach guide • " + title;
  const record =
    overrides[key] ||
    data.materials.find(
      (m) =>
        m.title === key &&
        m.kind === "other" &&
        !m.archived_at &&
        m.status !== "retired",
    );
  const body =
    record?.body ||
    `Ask for the ${who}.

1   Open the conversation
“${ask}”
${why}

2   Pick one idea
• ${x}
• ${y}
• ${z}

3   Listen for a need
• ${q}
• ${r}

4   Offer an introduction
“Would you like Matt to follow up with some options? What’s the best way to reach you?”

Many products have no minimum. Discuss a group order or an online store. Leave quotes, timing, fundraising terms and supplier commitments to Matt.`;
  const match =
    created ||
    data.accounts.find((a) => norm(a.organization) === norm(info.org));
  const write = async (...args) => {
    const v = await saveGrowthRecord(...args);
    if (v.simulated) throw Error("Training mode. Nothing was saved.");
    return v;
  };
  async function run(fn) {
    if (busy) return;
    lock(true);
    warn("");
    try {
      await fn();
    } catch (e) {
      warn(e.message);
    } finally {
      lock(false);
    }
  }
  function field(k, label, type = "text") {
    const props = {
      required: true,
      disabled: busy,
      value: info[k],
      onChange: (e) => set({ ...info, [k]: e.target.value }),
    };
    return (
      <label>
        {label}
        {type === "notes" ? (
          <textarea rows={4} {...props} />
        ) : (
          <input
            {...props}
            type={type}
            list={k === "org" ? "organizations" : undefined}
            maxLength={200}
            readOnly={k === "org" && !!created}
          />
        )}
      </label>
    );
  }
  function save(e) {
    e.preventDefault();
    run(async () => {
      if (
        ![info.org, info.contact, info.notes, info.action].every((v) =>
          v.trim(),
        )
      )
        throw Error("Complete each field first.");
      if (match?.archived_at)
        throw Error(
          "This organization is archived. Restore it in the full workspace first.",
        );
      const a =
        match ||
        (await write("accounts", {
          organization: info.org.trim(),
          segment,
          source: "Outreach",
        }));
      remember(a);
      const o = await write("opportunities", {
        account_id: a.id,
        title: title + " inquiry",
        stage: "contacted",
        owner_name: info.owner,
        brief: info.contact.trim() + "\n" + info.notes.trim(),
        next_action: info.action.trim(),
        next_action_date: info.date,
        source: "Outreach",
      });
      finish(o);
      go(4);
      await reload();
    });
  }
  return (
    <main className="outreach">
      <style>{style}</style>
      {step === 1 ? (
        <>
          <small>MARKETING · STEP 1 OF 3</small>
          <h1>Who are you calling?</h1>
          <p>Choose a client type to see the call sheet.</p>
          <div className="cards">
            {sheets.map(([icon, name], i) => (
              <button
                key={name}
                onClick={() => {
                  pick(i);
                  go(2);
                }}
              >
                <span aria-hidden="true">{icon}</span>
                {name}
              </button>
            ))}
          </div>
          <details>
            <summary>Follow-ups and handoffs</summary>
            {data.opportunities
              .filter(
                (o) =>
                  !o.archived_at &&
                  o.source === "Outreach" &&
                  !["lost", "won", "live"].includes(o.stage),
              )
              .sort((a, b) =>
                String(a.next_action_date).localeCompare(
                  String(b.next_action_date),
                ),
              )
              .map((o) => (
                <div key={o.id}>
                  <button onClick={() => open(o.id)}>
                    {o.next_action_date} · {o.owner_name} ·{" "}
                    {
                      data.accounts.find((a) => a.id === o.account_id)
                        ?.organization
                    }{" "}
                    — {o.next_action}
                  </button>
                </div>
              ))}
          </details>
          <button onClick={advanced}>Full marketing workspace</button>
        </>
      ) : step === 4 ? (
        <>
          <h1>Inquiry saved</h1>
          <p>
            {info.org} · {done.owner_name} · {done.next_action_date}
          </p>
          <p>{done.next_action}</p>
          <p>Recorded in Marketing. No message was sent.</p>
          <button className="primary" onClick={() => open(done.id)}>
            View record
          </button>
          <button
            onClick={() => {
              set({
                org: "",
                contact: "",
                notes: "",
                owner: "Diana",
                date: "",
                action: "",
              });
              remember(null);
              finish(null);
              go(1);
            }}
          >
            New call
          </button>
        </>
      ) : (
        <>
          <small>MARKETING · STEP {step} OF 3</small>
          {step === 2 && draft === null && (
            <>
              <button
                onClick={() => {
                  if (
                    info.org ||
                    info.contact ||
                    info.notes ||
                    info.action ||
                    info.date
                  ) {
                    if (
                      !window.confirm(
                        "Discard unsaved inquiry notes and return to client types?",
                      )
                    )
                      return;
                    set({
                      org: "",
                      contact: "",
                      notes: "",
                      action: "",
                      date: "",
                      owner: "Diana",
                    });
                    remember(null);
                  }
                  warn("");
                  go(1);
                }}
              >
                ← Client types
              </button>
              <button onClick={() => window.print()}>Print call sheet</button>
              {canWrite && (
                <button onClick={() => edit(body)}>Edit guide</button>
              )}
            </>
          )}
          {step === 2 && draft !== null ? (
            <>
              <label>
                Edit shared guide for {title}
                <textarea
                  disabled={busy}
                  rows={20}
                  value={draft}
                  onChange={(e) => edit(e.target.value)}
                />
              </label>
              <button
                className="primary"
                disabled={busy || !draft.trim()}
                onClick={() =>
                  run(async () => {
                    const v = await write(
                      "materials",
                      {
                        title: key,
                        kind: "other",
                        segment,
                        status: "draft",
                        body: draft,
                      },
                      record?.status === "draft" ? record : undefined,
                    );
                    update({ ...overrides, [key]: v });
                    edit(null);
                    await reload();
                  })
                }
              >
                Save guide
              </button>
              <button
                disabled={busy}
                onClick={() => {
                  edit(null);
                  warn("");
                }}
              >
                Cancel
              </button>
            </>
          ) : step === 2 ? (
            <>
              <div className="paper">
                <h2>{title}</h2>
                <article>{body}</article>
              </div>
              {canWrite && (
                <button className="primary" onClick={() => go(3)}>
                  Add client and notes →
                </button>
              )}
            </>
          ) : (
            <>
              <button disabled={busy} onClick={() => go(2)}>
                ← Call sheet
              </button>
              <h2>{title} inquiry</h2>
              <form onSubmit={save}>
                {field(
                  "org",
                  "Organization — choose an existing name or enter a new one",
                )}
                <datalist id="organizations">
                  {data.accounts
                    .filter((a) => !a.archived_at)
                    .map((a) => (
                      <option key={a.id} value={a.organization} />
                    ))}
                </datalist>
                {match && (
                  <p>Using existing organization · {match.organization}</p>
                )}
                {field("contact", "Contact name and preferred email or phone")}
                {field(
                  "notes",
                  "What do they need? Include quantity, event date and permission to follow up.",
                  "notes",
                )}
                <label>
                  Who follows up?
                  <select
                    disabled={busy}
                    value={info.owner}
                    onChange={(e) => set({ ...info, owner: e.target.value })}
                  >
                    <option value="Diana">Diana — follow up</option>
                    <option value="Matt">Matt — prepare handoff</option>
                  </select>
                </label>
                {field("action", "Next action")}
                {field("date", "Follow-up date", "date")}
                <p>This saves an internal record. No email is sent.</p>
                <button disabled={busy} className="primary">
                  {busy
                    ? "Saving…"
                    : info.owner === "Matt"
                      ? "Save handoff for Matt"
                      : "Save follow-up"}
                </button>
              </form>
            </>
          )}
        </>
      )}
      {error && (
        <p role="alert">
          {created && !done
            ? "Organization saved. Inquiry still needs saving. "
            : ""}
          {error}
        </p>
      )}
    </main>
  );
}
