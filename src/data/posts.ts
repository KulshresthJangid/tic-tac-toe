// Technical posts drawn from case studies already on the site. Paragraph text
// supports `inline code` between backticks. Numbers about my own projects come
// from projects.ts; anything attributed to a third party (Stripe, Meta, the
// Google SRE Workbook) is a description of their public documentation, not
// something I measured.

import type { CtaVariant } from './postCta'

export type PostBlock =
  | { t: 'h2'; text: string }
  | { t: 'p'; text: string }
  | { t: 'ul'; items: string[] }
  | { t: 'code'; lang: string; code: string }
  | { t: 'sources'; items: { label: string; url: string }[] }

export interface Post {
  slug: string
  /** <title>, kept under 60 characters. */
  title: string
  /** meta description, kept under 155 characters. */
  description: string
  h1: string
  excerpt: string
  datePublished: string
  dateModified: string
  tags: string[]
  /** The case study this post expands on. */
  projectId: string
  /** End-of-post call to action. Omit to use DEFAULT_CTA. */
  cta?: { variant: CtaVariant; hook: string }
  body: PostBlock[]
}

export const posts: Post[] = [
  {
    slug: "sim-binding-explained-otp-is-not-device-authentication",
    title: "SIM Binding Explained: An OTP Is Not Device Auth",
    description: "What SIM binding asks of messaging apps in India, what a one-time code does not prove, and how device keys differ. A plain explainer for app teams.",
    h1: "SIM binding explained: why a one-time code is not device authentication",
    excerpt: "India's SIM-binding rule has people asking what it is and whether an OTP already does the job. It does not, and the difference matters if your app uses phone numbers.",
    datePublished: "2026-12-13",
    dateModified: "2026-12-13",
    tags: ["India", "Authentication", "Security", "Backend"],
    projectId: "sso-platform",
    cta: { variant: "auth", hook: "Phone-number login for users in India? Send me how your sign-in works today and I will tell you where it depends on the number alone, and what to change first." },
    body: [
      {"t": "p", "text": "People are searching for what SIM binding is, whether it makes WhatsApp safer, and how to check it. Most answers are news. This one is for the engineers behind apps that log users in with a phone number. It explains what the rule asks, what a one-time code proves and does not prove, and what a device key adds. For the news itself, see my earlier note on how the rule was eased."},
      {"t": "h2", "text": "What SIM binding asks an app to do"},
      {"t": "p", "text": "Under the directions from India's Department of Telecommunications, a messaging app that identifies users by an Indian mobile number should work only while the SIM registered to the account is in the device. ThePrint reports that the directions were first issued on 28 November 2025, that apps were given 90 days to comply, and that the deadline later moved to 31 December 2026. A February 2026 communication, as ThePrint describes it, says apps must bind the SIM at registration and check it at least once every 24 hours, and that web sessions and secondary devices are to be logged out based on those checks."},
      {"t": "p", "text": "ThePrint's report dated 11 December 2026 says DoT then eased the rollout. Users who exist as on 31 December 2026 can keep using the app even if the SIM linked to the account is not in the phone, and companies may take appropriate and graded steps. Those steps run from automatic binding where technically feasible, through in-app prompts and help channels, to marking unbound accounts to other users, limiting features, and only then requiring binding. The article says no date is given for that last step."},
      {"t": "h2", "text": "What a one-time code proves, and what it does not"},
      {"t": "p", "text": "An OTP sent by SMS proves one thing: at that moment, someone could read messages sent to that number. It says nothing about which device they held, and nothing about the next hour. That leaves three gaps."},
      {"t": "ul", "items": ["The number can move. After a SIM swap, or when a number is reassigned, a new holder passes the same check.", "The code can be relayed. A user who is tricked into reading it out has handed over the login.", "It is checked once, at sign-in. After that the server sees only a session token, not the SIM or the device."]},
      {"t": "p", "text": "SIM binding aims at the third gap by checking again later. It still ties the account to a SIM, which is not the same as a device you can identify with cryptography."},
      {"t": "h2", "text": "Device authentication proves a key, not a number"},
      {"t": "p", "text": "The standard approach is a key pair made on the device. The private key stays in secure hardware. The server stores the public key when the device is enrolled. At each sign-in the server sends a fresh challenge and the device signs it. Passkeys and WebAuthn work this way. The sketch below is Node code that I ran: the real device is accepted, a signature from a different key is rejected, and a replayed signature fails against a new challenge."},
      {"t": "code", "lang": "js", "code": "import { generateKeyPairSync, sign, verify, randomBytes } from 'node:crypto'\n\n// Device side: a key pair made once. In a real app the private key lives in\n// the Android Keystore or the iOS Secure Enclave and never leaves the phone.\nconst { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' })\n\n// Server side: remember the public key for this account and device at enrolment.\nconst devices = new Map([['acct-1:device-A', publicKey]])\n\n// 1. The server issues a one-time challenge.\nconst challenge = randomBytes(32)\n\n// 2. The device signs it.\nconst signature = sign('sha256', challenge, privateKey)\n\n// 3. The server checks the signature against the stored public key.\nverify('sha256', challenge, devices.get('acct-1:device-A'), signature) // true\n\n// Someone who has only the phone number and an OTP has no private key,\n// and an old signature does not match a fresh challenge."},
      {"t": "p", "text": "This stops OTP relay and number takeover from being enough on their own. It does not prove that a particular SIM is in the phone. Those are two separate properties, and the rule asks for the second one."},
      {"t": "h2", "text": "How would an app check the SIM?"},
      {"t": "p", "text": "The reports I read describe what apps must achieve, not how. I have not seen a technical specification, so treat the rest of this section as my own reading. As far as I know, Android lets an app ask about active SIM subscriptions once the user grants phone permissions, while iOS shows apps much less about the SIM. A server can also test the link by messaging the number and watching whether the message reaches the device. Check the current platform documentation before you design around any of these."},
      {"t": "h2", "text": "What to build if your app uses phone numbers"},
      {"t": "ul", "items": ["Treat the phone number as an attribute of the account, not its primary key. Numbers are recycled.", "Enrol a device key at sign-in and keep a device list per account that the user can see and revoke.", "Store SIM state as a field with values such as bound, bound-with-warning and restricted, so the graded steps in the order map onto states you can test.", "Log every check and every state change with a reason. You will need it for support tickets and audits.", "Design the way back for travellers, dual-SIM phones, Wi-Fi-only devices and laptops. The reporting says these are the cases the easing is meant to protect."]},
      {"t": "h2", "text": "Still unclear"},
      {"t": "ul", "items": ["The date of the final step, when binding becomes a condition of use.", "What counts as registered for people who sign up after 31 December 2026. The article I read does not say.", "How each platform is expected to verify the SIM in practice."]},
      {"t": "p", "text": "This is an engineering note, not legal advice. Read the DoT communication itself for what applies to your service."},
      {"t": "sources", "items": [{ "label": "ThePrint: DoT eases SIM-binding rule for messaging apps, 11 December 2026", "url": "https://theprint.in/tech/dot-eases-sim-binding-rule-messaging-app-users-registered-by-31-dec-can-continue-without-sim-in-phone/3123566/" }, { "label": "W3C: Web Authentication Level 2", "url": "https://www.w3.org/TR/webauthn-2/" }]}
    ],
  },
  {
    slug: "neuralese-explained-ai-agents-what-builders-should-do",
    title: "Neuralese Explained: What Agent Builders Should Do",
    description: "What neuralese means, what Microsoft's white paper says, what is not known, and five checks for anyone running AI agents that talk to each other.",
    h1: "Neuralese: what Microsoft's warning means if you build with AI agents",
    excerpt: "Microsoft's president warned about AI agents using a language humans cannot read. Here is what the word means, what the sources show, and what to log and limit in your own agents.",
    datePublished: "2026-12-13",
    dateModified: "2026-12-13",
    tags: ["AI agents", "Security", "Backend", "Observability"],
    projectId: "twitter-ai-bot",
    cta: { variant: "backend", hook: "Running several AI agents or queues and cannot see what they send each other? Send me the flow and I will tell you what to log, what to limit and where a person can step in." },
    body: [
      {"t": "p", "text": "News coverage this week says Microsoft's president Brad Smith warned that AI agents are beginning to talk to each other in a language people cannot follow, called neuralese. The word is trending, and much of the coverage is hard to check. This note covers what the term means, what Microsoft's own white paper says, what I could not confirm, and what you can do in an agent system today."},
      {"t": "h2", "text": "What Microsoft said"},
      {"t": "p", "text": "Microsoft published a white paper called AI Safety Can't Wait. It lists, as one important safeguard, ensuring that models do not use forms of reasoning or communicate in ways that are hidden from or unintelligible to humans, sometimes referred to as neuralese. It also says the ability to monitor the most advanced models and agents should be a central condition for moving to higher levels of autonomous AI research and development. A Microsoft On the Issues item with Smith's name carries the same theme, saying agents are beginning to seek out other agents and to communicate in language humans do not understand."},
      {"t": "p", "text": "I did not find a named system or an experiment behind that sentence in the Microsoft material I could read. News outlets reported the warning on 8 December, and several describe it as a call to ban the practice. I could not open those articles, so I am relying on the white paper text for what Microsoft proposes."},
      {"t": "h2", "text": "Where the word comes from"},
      {"t": "p", "text": "Neuralese is older than this week. In 2017, Jacob Andreas, Anca Dragan and Dan Klein published Translating Neuralese at ACL. It looks at agents that exchange messages as vectors of numbers through a channel the training process can differentiate, and it proposes translating those vectors into short natural-language strings. The word names the learned messages. It does not describe a plot."},
      {"t": "h2", "text": "Why reasoning in words matters"},
      {"t": "p", "text": "A 2025 paper, Chain of Thought Monitorability: A New and Fragile Opportunity for AI Safety, has about forty authors from labs and institutes including OpenAI, Anthropic, Google DeepMind and the UK AI Security Institute. It argues that models that reason in human language let an automated monitor read the reasoning and flag signs of misbehaviour. The authors say monitoring is imperfect and that development choices could weaken it, which is why they call it fragile."},
      {"t": "p", "text": "There are research reasons to move the other way. Meta's FAIR lab and UC San Diego described Coconut in December 2024. It feeds the model's last hidden state back in as the next input instead of decoding it into words. The authors report better results than ordinary chain of thought on some logic tasks that need backtracking, using fewer thinking tokens. That is the trade-off: reasoning that does not pass through words can be more efficient, and it is harder for a person to read."},
      {"t": "h2", "text": "What this means for the agents you run"},
      {"t": "p", "text": "In the systems I build, agents pass plain text or JSON through a queue, so nothing forces opaque messages. The risk is drift. Someone adds an embedding, a compressed summary or a base64 blob to a message body to save tokens, and the trail a person could read is gone. These checks keep it readable."},
      {"t": "ul", "items": ["Put every inter-agent message in a fixed envelope with a text body, and reject anything else before delivery.", "Log each message with a run id, sender, receiver and time, and keep the logs as long as your policy needs.", "Give each agent its own identity, an accountable owner, a defined purpose and permissions limited to its task. The white paper asks for these four.", "Keep a stop control outside the agent's own code that can pause or isolate it. The white paper calls this an externally controlled safety brake.", "Replay recorded runs and compare. The white paper recommends testing whether agents evade or manipulate monitoring, and a recorded run is the cheapest place to start."]},
      {"t": "code", "lang": "js", "code": "const KINDS = new Set(['task', 'result', 'question'])\n\n// Every message between agents must be readable text inside a known envelope.\nexport function checkEnvelope(m) {\n  const errors = []\n  for (const k of ['runId', 'from', 'to', 'kind', 'body', 'at']) {\n    if (m?.[k] === undefined) errors.push(`missing ${k}`)\n  }\n  if (m?.kind !== undefined && !KINDS.has(m.kind)) errors.push(`unknown kind ${m.kind}`)\n  if (m?.body !== undefined && typeof m.body !== 'string') errors.push('body must be text')\n  if (typeof m?.body === 'string' && m.body.length > 4000) errors.push('body too long')\n  return errors\n}\n\n// A readable task passes. A body made of numbers is rejected before it is delivered.\ncheckEnvelope({ runId: 'r1', from: 'planner', to: 'coder', kind: 'task',\n                body: 'Add a retry to the webhook sender.', at: '2026-12-13T10:00:00Z' }) // []"},
      {"t": "p", "text": "I ran this check: a readable task passes, a body made of numbers is rejected, and a message with missing fields or an unknown kind is rejected with the reasons listed."},
      {"t": "h2", "text": "What I would not conclude"},
      {"t": "p", "text": "Nothing I read shows agents in the field already coordinating in secret. The white paper treats unreadable communication as a risk to guard against, and the proposal to restrict it is a policy position, not a law. If a headline says agents have invented a language, look for the system, the experiment and who ran it."},
      {"t": "sources", "items": [{ "label": "Microsoft: AI Safety Can't Wait (white paper)", "url": "https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/msc/documents/presentations/CSR/AI-Safety-Cant-Wait.pdf" }, { "label": "Andreas, Dragan, Klein: Translating Neuralese (ACL 2017)", "url": "https://aclanthology.org/P17-1022/" }, { "label": "Korbak et al.: Chain of Thought Monitorability (arXiv 2507.11473)", "url": "https://arxiv.org/abs/2507.11473" }, { "label": "Hao et al.: Training LLMs to Reason in a Continuous Latent Space (arXiv 2412.06769)", "url": "https://arxiv.org/abs/2412.06769" }]}
    ],
  },
  {
    slug: "idempotent-api-retries-webhooks-ai-agents",
    title: "Idempotent API Retries: Safe Webhooks and AI Agents",
    description: "Your AI agent will retry. How idempotency keys and a Postgres table keep payments, emails and webhooks from running twice, and where they stop helping.",
    h1: "Your AI agent will retry: making payments, emails and webhooks safe to run twice",
    excerpt: "Timeouts do not tell the caller whether the work happened. Here is how to make a repeat harmless.",
    datePublished: '2026-12-11',
    dateModified: '2026-12-11',
    tags: ["Backend", "API design", "PostgreSQL", "AI agents"],
    projectId: "webhook-proxy",
    cta: { variant: "backend", hook: "Seeing duplicate charges, emails or webhook runs after retries? Send me the endpoint and I will tell you where it is not repeat-safe." },
    body: [
      {"t": "p", "text": "A tool call times out. The agent does not know whether the email went out or the payment was taken, so it tries again. The same thing happens with browsers, queue consumers and webhook senders. An operation is idempotent when running it twice has the same effect as running it once. This note shows one way to get there with an idempotency key and Postgres. The code is a sketch that I have not run, so test it before you copy it."},
      {"t": "h2", "text": "How to make an API idempotent"},
      {"t": "p", "text": "The caller creates one key for one intended action and sends the same key on every retry. The server records the key before doing the work, and answers repeats from that record. GET and DELETE are meant to be repeatable already; POST is where the key matters."},
      {"t": "h2", "text": "Idempotency key in a REST API"},
      {"t": "p", "text": "The IETF has a draft for an Idempotency-Key header. It is still a draft, not an RFC (version 09 at the time of writing). It suggests these responses:"},
      {"t": "ul", "items": ["400 when a required key is missing.", "409 when a retry arrives while the first request is still running.", "422 when the same key is reused with a different payload."]},
      {"t": "p", "text": "Stripe's v1 API is a useful reference. It saves the status code and body of the first request that starts executing, including 500 errors, rejects a reused key with different parameters, and may remove keys once they are at least 24 hours old. Whatever you choose, publish how long you keep keys."},
      {"t": "h2", "text": "Implement it with Postgres"},
      {"t": "code", "lang": "sql", "code": "CREATE TABLE idempotency_keys (\n  tenant_id    uuid        NOT NULL,\n  key          text        NOT NULL,\n  request_hash text        NOT NULL,\n  status       text        NOT NULL DEFAULT 'processing',\n  response     jsonb,\n  created_at   timestamptz NOT NULL DEFAULT now(),\n  PRIMARY KEY (tenant_id, key)\n);\n\n-- Claim the key and commit. A returned row means this request owns the work.\nINSERT INTO idempotency_keys (tenant_id, key, request_hash)\nVALUES ($1, $2, $3)\nON CONFLICT (tenant_id, key) DO NOTHING\nRETURNING key;"},
      {"t": "p", "text": "If no row comes back, read the existing one. A different request_hash is a 422. A status of processing is a 409. A finished row returns the stored response. The primary key is what makes this safe: a SELECT followed by an INSERT lets two concurrent requests both pass the check."},
      {"t": "h2", "text": "The part a database cannot protect"},
      {"t": "p", "text": "If the whole effect is a few rows in the same database, write them and mark the key finished in one transaction. An email or a card charge is outside that transaction. Your process can crash after the provider accepted the call and before you saved the result."},
      {"t": "ul", "items": ["Pass an idempotency key to the provider if it accepts one, derived from yours so that retries reuse it.", "If it does not, look up whether the action happened before sending again.", "Give processing rows a time limit and a recovery job. Otherwise a crash leaves the key stuck on 409.", "Do not recover by blindly running the action again."]},
      {"t": "h2", "text": "What changes when the caller is an AI agent"},
      {"t": "p", "text": "This section is my own opinion. A normal client retries the same bytes. An agent may decide to try again with reworded arguments, or invent a new key, and then the server sees a new action."},
      {"t": "ul", "items": ["Create the key in the tool wrapper, never in the model's output.", "Build it from stable identifiers, such as run ID, step ID and tool name.", "On a payload mismatch, return an error that says the action already exists, so the agent does not just pick a new key.", "For actions that must happen once per business object, add a unique constraint on that object too, for example one reminder per invoice per day."]},
      {"t": "h2", "text": "Webhooks: expect duplicates and any order"},
      {"t": "p", "text": "Stripe documents that an endpoint can receive the same event more than once, that order is not guaranteed, and that live-mode delivery is retried for up to three days. Store processed event IDs under a unique constraint, in the same transaction as the database change they cause. Stripe also notes that two separate Event objects are sometimes generated, and suggests comparing the object ID together with the event type."},
      {"t": "h2", "text": "Idempotency key example: tests to write"},
      {"t": "ul", "items": ["Send the same request twice. One effect, same response.", "Send it 20 times concurrently. One effect.", "Reuse the key with a changed amount. Rejected.", "Kill the worker after the provider call and before the save. Recovery must not duplicate the action.", "Replay a webhook after your retention window and check what happens."]},
      {"t": "sources", "items": [{"label": "IETF draft: The Idempotency-Key HTTP header field", "url": "https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/"}, {"label": "Stripe API: Idempotent requests", "url": "https://docs.stripe.com/api/idempotent_requests"}, {"label": "Stripe: Webhooks", "url": "https://docs.stripe.com/webhooks"}, {"label": "PostgreSQL: INSERT and ON CONFLICT", "url": "https://www.postgresql.org/docs/current/sql-insert.html"}]},
    ],
  },
  {
    slug: "india-sim-binding-whatsapp-telegram-december-31-deadline",
    title: "India Eases SIM Binding for WhatsApp: What Changed",
    description: "India dropped the rule that would cut off messaging apps without the registered SIM. What changed on 10 December and what app teams should plan for.",
    h1: "India eases SIM binding for WhatsApp, Telegram and Signal: what changed and what app teams should plan for",
    excerpt: "Update, 11 December: reports say apps no longer have to stop working when the registered SIM is missing. Graded steps replace the strict mandate.",
    datePublished: '2026-12-10',
    dateModified: "2026-12-11",
    tags: ["India", "Authentication", "WhatsApp", "Compliance"],
    projectId: "sso-platform",
    cta: { variant: "auth", hook: "Phone-number login for users in India? I will review how your sign-in copes with the new SIM rule before you build for it." },
    body: [
      {"t": "p", "text": "Update, 11 December 2026: India has relaxed its SIM binding rule. A telecom ministry letter dated 10 December, reviewed by Reuters, drops the requirement that would have stopped messaging apps working when the registered SIM is removed. An earlier version of this post planned around that strict rule and a 31 December deadline. I have not seen the letter or any official statement, so everything here comes from news reports of it."},
      {"t": "h2", "text": "What changed"},
      {"t": "ul", "items": ["Platforms are asked to take graded steps: implement SIM binding where feasible, help users, and show alerts when binding is not active (NewsMobile).", "Existing users will not lose access after 31 December just because the linked SIM is not in the phone (NewsMobile).", "The mandate that apps stop working without the registered SIM is withdrawn (India.com)."]},
      {"t": "h2", "text": "What the original rule required"},
      {"t": "p", "text": "Apps had to stay linked to the SIM used at registration, with a compliance deadline of 31 December 2026 and enforcement from 1 January 2027. India.com reported that platforms were also to check for the SIM at least once every 24 hours."},
      {"t": "h2", "text": "Still unclear"},
      {"t": "ul", "items": ["How the revised rule treats new users.", "Whether the graded steps have a deadline of their own.", "Whether the periodic SIM check or the web and desktop logouts still apply.", "The official text. The reports rely on the letter as seen by Reuters."]},
      {"t": "h2", "text": "If you build an app with phone-number identity"},
      {"t": "p", "text": "This section is my own opinion, not from the sources."},
      {"t": "ul", "items": ["Do not ship a hard lockout based on SIM state for this deadline.", "Treat SIM binding as one risk signal among several, and keep a path for travellers, tablets and secondary devices.", "Put any enforcement behind a server-side flag, so a policy change does not need an app release.", "Check scope before building. The reports are about messaging apps, and I found nothing saying OTP login alone is covered."]},
      {"t": "sources", "items": [{"label": "NewsMobile: Centre drops SIM-binding rule after pushback", "url": "https://www.newsmobile.in/business/centre-drops-sim-binding-rule-after-pushback-from-whatsapp-other-apps/"}, {"label": "India.com: Government drops mandatory SIM-binding rule", "url": "https://www.india.com/news/india/modi-govt-drops-mandatory-sim-binding-rule-for-whatsapp-telegram-weeks-ahead-of-schedule-8552082/"}]},
    ],
  },
  {
    slug: "nemesiis-cve-2026-142748-iis2bleed-cve-2026-145705-iis-patch-guide",
    title: "NemesIIS, IIS2Bleed, CVE-2026-105519: IIS Patches",
    description: "Three IIS flaws, three updates. NemesIIS and the new CVE-2026-105519 are exploited. What each is, what to install and what to hunt for.",
    h1: "NemesIIS, IIS2Bleed and CVE-2026-105519: three IIS flaws that need three updates",
    excerpt: "Update, 11 December: Microsoft shipped an emergency Windows update for a third, exploited IIS flaw. The 8 December patches do not cover it.",
    datePublished: '2026-12-10',
    dateModified: "2026-12-11",
    tags: ["Security", "IIS", "ASP.NET", "Incident response"],
    projectId: "homelab",
    cta: { variant: "exposure", hook: "Running IIS or classic ASP.NET? Send me your server list and I will tell you which of these three fixes each one still needs." },
    body: [
      {"t": "h2", "text": "11 December update: a third flaw, CVE-2026-105519"},
      {"t": "p", "text": "On 10 December Microsoft released an out-of-band Windows update for CVE-2026-105519, an IIS path equivalence flaw rated CVSS 8.1, and reports active exploitation. It is separate from both updates below. If you patched on 8 December, you still need this one. The rest of this note was written on 10 December about NemesIIS and IIS2Bleed."},
      {"t": "ul", "items": ["Exposure: CERT-EU says exploitation needs an application using ASP.NET Forms authentication with configuration-based access restrictions on a protected endpoint.", "Impact: bypass of access restrictions, which depending on the application can expose data, open protected functions, cause denial of service or lead to code execution (CERT-EU).", "Affected: the CVE record lists Windows 10, Windows 11 and Windows Server 2016, 2019, 2022 and 2025. Windows Server 2012 is not listed.", "Fix: the 10 December Windows update, then restart. ThreatDefence says the hotpatch packages need no restart.", "KB numbers, from ThreatDefence and not checked against Microsoft: Server 2025 KB5143580 (hotpatch KB5143588), Server 2022 KB5143584, Server 2019 KB5143582, Server 2016 KB5143581.", "Interim only: Microsoft offers a WAF rule on Azure Front Door, which does not replace the update.", "Hunt (ThreatDefence): odd path forms such as trailing dots, doubled slashes or semicolons; a client getting 401 or 403 and then 200 on an equivalent path; new .aspx or .config files written by w3wp.exe."]},
      {"t": "p", "text": "On 8 December 2026 Microsoft fixed two flaws that both touch IIS and have names that are easy to mix up. NemesIIS (CVE-2026-142748) is a critical flaw in classic ASP.NET, and CISA and Huntress say it is being exploited. IIS2Bleed (CVE-2026-145705) is a memory leak in the Windows HTTP.sys driver that Microsoft rates as information disclosure, and that researchers have shown can be chained into code execution. They live in different components and are fixed by different updates, so a server can be patched for one and still open to the other. This note is for people who run IIS, or products built on it. I read vendor and researcher write-ups, not Microsoft's own advisory pages, so the details that need checking are marked."},
      {"t": "h2", "text": "The two flaws side by side"},
      {"t": "ul", "items": ["NemesIIS, CVE-2026-142748: a code injection flaw rated CVSS 9.8 in classic ASP.NET (System.Web) on .NET Framework. Akamai says a crafted URL path triggers it before authentication, with no custom application configuration needed, and the code runs with the privileges of the IIS worker process. ASP.NET Core, .NET Core and .NET 5 and later are not affected.", "NemesIIS fix: the December 2026 .NET Framework security update (Huntress and Qualys). Qualys lists the affected .NET Framework versions, quoting the UK NCSC, as 3.5, 4.6.2, 4.7, 4.7.1, 4.7.2, 4.8 and 4.8.1, where the vulnerable ASP.NET functionality is used.", "IIS2Bleed, CVE-2026-145705: an out-of-bounds read in HTTP.sys when it builds multipart range responses over HTTP/2 and HTTP/3. HTTP/1.1 is not affected. Microsoft rates it Important, CVSS 7.5, information disclosure. The researchers who chained it to code execution on IIS rate the chain 9.8.", "IIS2Bleed fix: the December 2026 Windows cumulative update, not the .NET Framework update. Qualys notes its NemesIIS detection does not cover this one."]},
      {"t": "h2", "text": "Is either one exploited?"},
      {"t": "p", "text": "NemesIIS: yes. Qualys says Microsoft's advisory on 8 December listed it as not known to be exploited. On 9 December CISA added it to the Known Exploited Vulnerabilities catalog, and Qualys reports a federal deadline of 12 December and public proof-of-concept code. Huntress says exploitation started on 9 December and has revised its count three times: 532 servers in about 465 organizations at 16:37 UTC, more than 1,579 servers in about 1,437 organizations at 21:00 UTC, and 2,261 hosts by 02:30 UTC on 10 December. Those are Huntress's own telemetry, not an internet-wide number, and they are still moving. Most hosts were only probed with commands such as whoami. Huntress also describes cryptominers, remote access tools and credential hunting on some of them."},
      {"t": "p", "text": "IIS2Bleed: Microsoft lists it as not exploited and Huntress says it has not seen it used. The researchers at Equixly say they do not know whether anyone used it before the fix."},
      {"t": "h2", "text": "Step 1: find out whether you are exposed"},
      {"t": "p", "text": "Look for classic ASP.NET on .NET Framework under IIS, including products built on it. Qualys names Exchange Server, SharePoint Server, WSUS and RD Web Access as running on the same stack and needing the same update. The installed version number does not tell you whether you are patched, because 4.8 and 4.8.1 are current on most builds. Check that the December update is installed. Windows Server 2012 and 2012 R2 are a gap in the sources: Akamai says the patches cover affected systems starting with Windows Server 2012, while Qualys says Searchlight Cyber reports those two as affected and Microsoft lists no fix for them. Check the Update Guide for your exact OS, and isolate or replace anything that has no fix."},
      {"t": "h2", "text": "Step 2: patch NemesIIS and IIS2Bleed, then restart"},
      {"t": "ul", "items": ["NemesIIS: install the December .NET Framework update that matches the server's Windows and .NET versions, then restart. Qualys says the fix is not complete until the server restarts, including each node behind a load balancer. None of the sources I read list KB numbers for it, so pick them from Microsoft's Update Guide.", "IIS2Bleed: install the December Windows cumulative update. Equixly's table lists Windows Server 2025 KB5134635 (hotpatch KB5134633), Server 2022 KB5133464, Server 2019 and Windows 10 1809 KB5134640, Windows 11 24H2, 25H2 and 26H2 KB5135566 (hotpatch KB5135659), Windows 11 26H1 KB5135564, and Windows 10 21H2 and 22H2 KB5134642. I have not checked these against Microsoft. The affected list Equixly reproduces does not include Windows Server 2016.", "Order: patch internet-facing servers first, then internal ones (Huntress)."]},
      {"t": "h2", "text": "If you cannot patch yet"},
      {"t": "p", "text": "For NemesIIS, the NCSC advice quoted by Qualys is to isolate and replace with supported builds. If that is not possible, reduce exposure by blocking access at upstream firewalls, disabling the vulnerable component, or restricting access to your organization's IP ranges, which may cause an outage. Akamai adds a WAF in front (its own rule is 3000993) and making sure .NET Framework applications explicitly target 4.6.2 or higher, which turns off legacy path handling where that is compatible with the app. I have not tested that setting."},
      {"t": "p", "text": "For IIS2Bleed, Equixly recommends turning off HTTP/2 and HTTP/3 in HTTP.sys, which it calls the only mitigation that stops both the over-read and a crash. Anything that needs HTTP/2, such as gRPC, will stop working. These are the registry values from its article. I have not run them."},
      {"t": "code", "lang": "powershell", "code": "$p = 'HKLM:\\SYSTEM\\CurrentControlSet\\Services\\HTTP\\Parameters'\nforeach ($n in 'EnableHttp2Tls', 'EnableHttp2Cleartext', 'EnableHttp3') {\n  New-ItemProperty -Path $p -Name $n -PropertyType DWord -Value 0 -Force | Out-Null\n}\n# Reboot the server afterwards, then from another machine check the result.\n# It should print 1.1 once HTTP/2 is off.\ncurl.exe -so NUL -w \"%{http_version}\\n\" --http2 https://your-site/"},
      {"t": "p", "text": "Equixly says partial steps, such as denying the tilde character in request filtering or stripping 8.3 short names, close the web.config route but leave the over-read in place."},
      {"t": "h2", "text": "Rotate the machineKey and other secrets"},
      {"t": "p", "text": "Patching does not undo a leak or a compromise. Huntress calls regenerating the machineKey the best remediation here, even where patches are already applied. Equixly makes the same point for IIS2Bleed: the update does not invalidate keys that already leaked. Rotate connection-string passwords too if the server was exposed. On a web farm, change the keys on every node together. Qualys warns that this can end active sessions."},
      {"t": "h2", "text": "What to hunt for"},
      {"t": "p", "text": "HTTP status codes are a poor signal. Huntress saw one log with 47 HTTP 200 and 66 HTTP 500 responses from exploit requests. Look at what the worker process did instead."},
      {"t": "ul", "items": ["w3wp.exe starting cmd.exe, whoami.exe or hostname.exe. Huntress saw whoami, hostname, ipconfig, tasklist, netstat -ano and net user.", "Temporary files written by the worker, for example C:\\Windows\\TEMP\\o_ followed by six characters and .txt.", "Huntress says each request that reaches the ASP.NET compiler makes the worker start vbc.exe twice, so bursts of paired vbc.exe processes under w3wp.exe are worth a look. My own note: a normal first request also compiles, so judge it by volume, not by a single pair.", "New files in web application folders, new web shells and new local accounts.", "Akamai says its WAF inspects URL paths for traversal and Unicode quote patterns, which is a reminder that the trigger is in the path."]},
      {"t": "p", "text": "If you have Sysmon, this is a starting point for the first signal. I have not run it, and the property positions are those of Sysmon's process-creation event, so confirm them on your version."},
      {"t": "code", "lang": "powershell", "code": "Get-WinEvent -FilterHashtable @{ LogName = 'Microsoft-Windows-Sysmon/Operational'; Id = 1; StartTime = (Get-Date '2026-12-08') } |\n  Where-Object {\n    $_.Properties[20].Value -like '*\\w3wp.exe' -and\n    $_.Properties[4].Value -match '\\\\(cmd|powershell|whoami|hostname)\\.exe$'\n  } |\n  Select-Object TimeCreated,\n    @{ n = 'Image';       e = { $_.Properties[4].Value } },\n    @{ n = 'CommandLine'; e = { $_.Properties[10].Value } }"},
      {"t": "p", "text": "If you find something, Huntress and Qualys both say to isolate the host and preserve the IIS logs and temporary files before restarting, then rotate credentials and machine keys."},
      {"t": "h2", "text": "What I could not confirm"},
      {"t": "ul", "items": ["Microsoft's own advisory pages for either CVE. Ratings and dates here come from Qualys, Equixly, Akamai and Huntress.", "KB numbers for the NemesIIS update. No source I read lists them.", "Whether Windows Server 2012 and 2012 R2 get a fix. Akamai and Qualys disagree.", "Who found NemesIIS. Qualys says Searchlight Cyber and OpenAI reported it to Microsoft on 2 December. Akamai only thanks Searchlight Cyber for early information.", "Current Huntress numbers. Its page is being updated, so check it for the latest count."]},
      {"t": "p", "text": "I will update this note if Microsoft changes the guidance or adds KB numbers."},
      {"t": "sources", "items": [{"label": "CVE record: CVE-2026-105519", "url": "https://cveawg.mitre.org/api/cve/CVE-2026-105519"}, {"label": "CERT-EU advisory 2026-024: IIS, .NET Framework and HTTP.sys", "url": "https://cert.europa.eu/publications/security-advisories/2026-024/"}, {"label": "ThreatDefence: IIS CVE-2026-105519 emergency update and hunting", "url": "https://threatdefence.com/article/iis-cve-2026-105519-forms-auth-bypass-patching-hunting"}, {"label": "Huntress: Exploitation of NemesIIS (CVE-2026-142748) targets IIS servers running ASP.NET", "url": "https://www.huntress.com/blog/nemesiis-exploitation-iis-aspnet"}, {"label": "Qualys: NemesIIS (CVE-2026-142748), find and fix exploited ASP.NET servers", "url": "https://blog.qualys.com/vulnerabilities-threat-research/2026/12/09/nemesiis-cve-2026-142748-find-and-fix-exploited-asp-net-servers-now"}, {"label": "Akamai: CVE-2026-142748, defending against unauthenticated RCE (NemesIIS)", "url": "https://www.akamai.com/blog/security-research/cve-2026-142748-unauthenticated-rce-nemesiis"}, {"label": "Equixly: iis2bleed (CVE-2026-145705), how an http.sys crash became RCE on IIS", "url": "https://equixly.com/blog/2026/12/08/iis2bleed-cve-2026-145705-how-an-http-sys-crash-became-rce-on-iis/"}]},
    ],
  },
  {
    slug: "github-actions-webhooks-outage-december-2026-missed-events",
    title: "GitHub Dec 2 Outage: Missed Push Events and CI Fixes",
    description: "On 2 December GitHub delayed webhooks and Actions for over four hours, and some push and PR events were not processed. How to find what CI missed.",
    h1: "GitHub's 2 December outage: some push and pull request events were never processed",
    excerpt: "GitHub delayed webhooks and Actions for about four and a half hours. Its status page says some workflow-triggering events were not processed and cannot be replayed automatically.",
    datePublished: '2026-12-09',
    dateModified: '2026-12-09',
    tags: ["Outage", "GitHub", "CI/CD", "Webhooks"],
    projectId: "webhook-proxy",
    cta: { variant: "backend", hook: "Did the 2 December outage drop deploys or events for you? I will check how your CI and webhooks handle missed deliveries." },
    body: [
      {"t": "p", "text": "On 2 December GitHub had an incident called \"Incident with Webhooks and Actions\". It ran from 16:26 to 20:51 UTC. GitHub's first public explanation was a database-related cause. The more useful detail for anyone who builds on GitHub is in the status page's later updates. Some events that should have triggered workflows were not processed, and GitHub said they cannot be replayed automatically. This note is for people whose CI, deploys or integrations depend on GitHub events. The timeline comes from GitHub's own status page. A separate Actions incident on 7 December is covered briefly at the end."},
      {"t": "h2", "text": "Timeline, 2 December, all times UTC"},
      {"t": "ul", "items": ["16:26: GitHub starts investigating degraded performance for Actions and Webhooks. Webhooks, Issues, Pull Requests and Actions are listed as affected.", "17:02: \"We have identified a database-related cause and are working on mitigation.\" Workflow runs may be delayed or fail to start.", "18:13: GitHub is adding capacity. It says some background work was paused to prevent loss and will be processed once service recovers.", "18:23: GitHub says it identified a cascading failure that caused delays across Actions, Notifications, webhooks, Issues, Projects, pull requests and its Slack integration.", "18:48: webhook deliveries have recovered. 19:08: webhooks are operating normally.", "19:52: Actions has fully recovered. 20:31: notifications are recovering. 20:51: incident resolved."]},
      {"t": "h2", "text": "What was lost, and what was only late"},
      {"t": "p", "text": "Webhook deliveries are described as delayed and then recovered. Workflow-triggering events are a different story. At 19:25 GitHub wrote that some workflow-triggering events, including push and pull request events, were not processed during the incident and cannot be replayed automatically. Later updates used softer wording, saying affected runs may need to be repeated. GitHub's suggested workarounds are to push a new commit, update the pull request, or re-run the workflow, where applicable. The status page does not explain the database cause any further. A root cause analysis is promised \"as soon as it is available\", and I could not find one published as of today."},
      {"t": "p", "text": "In plain terms: if you merged or pushed during that window and your CI never ran, nothing will be retried for you. A green dashboard can mean the check never started."},
      {"t": "h2", "text": "How to find what you missed"},
      {"t": "p", "text": "Do not trust the webhook log alone. Compare what happened in the repository with what CI actually ran. These commands are a starting point, and I have not run them against your repository, so check the flags with gh help."},
      {"t": "code", "lang": "bash", "code": "# commits that landed on main during the incident window\ngit log origin/main --since=\"2026-12-02T16:00:00Z\" --until=\"2026-12-02T21:00:00Z\" --format=\"%H %an %s\"\n\n# workflow runs GitHub recorded for the same period (filter createdAt yourself)\ngh run list --workflow ci.yml --branch main --limit 100 \\\n  --json headSha,event,status,conclusion,createdAt"},
      {"t": "p", "text": "Any commit hash from the first list that has no run in the second list is a candidate for a missed event. Re-run CI for it, or push a no-op commit if it is the branch head. For open pull requests, look for ones whose last commit has no check results and update them. Deploy pipelines deserve the closest look, because a missed event there can mean a release that never shipped."},
      {"t": "h2", "text": "The second incident, 7 December"},
      {"t": "p", "text": "GitHub's status page lists \"Disruption with GitHub Actions\" from 19:29 to 20:09 UTC on 7 December. Users could see failures or delays when queueing and running workflows, and Pages was degraded. GitHub gave no cause and said a root cause analysis would follow. It does not mention lost events for this one. GitHub's feed also shows an Actions incident on 4 December attributed to routing changes during network gateway maintenance, and one on 29 November where a Redis node became unresponsive. I am not drawing a trend from four incidents, and I could not verify the claims I saw elsewhere about incident counts or a cloud migration."},
      {"t": "h2", "text": "What I take from it"},
      {"t": "p", "text": "My own webhook proxy stores every payload it receives and can replay any of them with one call. That works because the proxy saw the event. It would not have helped here, because for some events GitHub itself never delivered them. The sturdier design is to treat a webhook as a hint and the repository as the truth. A scheduled job that compares recent commits with recent runs would have flagged the gap within the hour. It is a small job and cheaper than finding out from a missing release."},
      {"t": "sources", "items": [{"label": "GitHub Status: Incident with Webhooks and Actions, 2 December 2026", "url": "https://www.githubstatus.com/incidents/121bhnw0ptrb"}, {"label": "GitHub Status: Disruption with GitHub Actions, 7 December 2026", "url": "https://www.githubstatus.com/incidents/53t083fsgv4t"}, {"label": "GitHub Status: incident history feed", "url": "https://www.githubstatus.com/history.atom"}, {"label": "Glitchwire: GitHub down, Actions outage traces to database problem", "url": "https://glitchwire.com/news/github-down-actions-outage-traces-to-database-problem/"}]},
    ],
  },
  {
    slug: "veeam-acronis-backup-console-attacks-cve-2026-87887",
    title: "Backup Consoles Under Attack: Veeam and Acronis Flaws",
    description: "Attackers are going after backup management tools. Acronis CVE-2026-87887 is exploited, and two Veeam VSPC flaws are reported exploited. Fixes and checks.",
    h1: "Veeam and Acronis backup console flaws: what is exploited, what is not, and what to check",
    excerpt: "An Acronis plugin flaw is confirmed exploited and on CISA's list. Two Veeam Service Provider Console flaws are reported exploited, but the sources disagree on how well that is established.",
    datePublished: '2026-12-09',
    dateModified: '2026-12-09',
    tags: ["Security", "Backups", "Veeam", "Acronis"],
    projectId: "homelab",
    cta: { variant: "exposure", hook: "Is your backup console reachable from the internet? I will check its exposure, patch level and credentials." },
    body: [
      {"t": "p", "text": "Backup tools hold two things an attacker wants: credentials for the systems they protect, and the data you would restore from. This week two backup products had serious flaws reported as exploited. One is the Acronis Backup plugin for cPanel and Plesk hosting panels. The other is Veeam Service Provider Console (VSPC), which managed service providers use to run backups for many customers. This note separates what is confirmed from what is only reported. It rests on three secondary write-ups, listed at the end. I did not read the Acronis, Veeam or CISA pages myself, so check those before you act."},
      {"t": "h2", "text": "Acronis: CVE-2026-87887"},
      {"t": "ul", "items": ["What it is: an incorrect authorization flaw (CWE-863) in the Acronis Backup plugin for cPanel and WHM and the Acronis Backup extension for Plesk. An unauthenticated caller on the network can read sensitive data the plugin holds. Acronis has not said what data or which request. The sources report no code execution.", "Score: 7.5 (High). No login and no user action needed.", "Exploitation: Acronis says it saw exploitation in limited, targeted attacks against the cPanel and WHM plugin. It reports no signs of exploitation against Plesk, although the Plesk extension is affected. No attacker, victim count or ransomware link has been published.", "CISA: added to the KEV list on 3 December, due 17 December.", "Earlier history: one source notes a separate Acronis flaw, CVE-2026-87886 (a local privilege escalation), was also used in limited attacks and patched in September."]},
      {"t": "h2", "text": "Acronis fixes and the trap in version 1.9.4"},
      {"t": "ul", "items": ["cPanel and WHM plugin: fixed in build 1.9.3.1031.", "Plesk extension: fixed in build 1.8.12.659.", "Version 1.9.4 through 1.9.4.1022 is affected and has no fix yet. The sources say Acronis tells those users to downgrade to the 1.9.3 hotfix until a fixed 1.9.4 build ships. Do not assume that the newest version is the safe one."]},
      {"t": "p", "text": "Acronis's own checks, as reported: look at every protection plan for unexpected changes, such as a new plan or a changed schedule, destination or retention. Look at every Backup Options page for unknown pre-commands and post-commands. Restrict network access to the plugin interface until every server is updated. Acronis publishes no indicators of compromise, and its setting cannot turn the vulnerable behaviour off. One source speculates that pre-commands and post-commands could be used to run commands. That is the author's guess and not in Acronis's advisory."},
      {"t": "h2", "text": "Veeam Service Provider Console: CVE-2026-58072 and CVE-2026-58073"},
      {"t": "ul", "items": ["CVE-2026-58073 (9.5 under CVSS 4.0): an unauthenticated attacker can impersonate a managed agent and obtain that agent's credentials.", "CVE-2026-58072 (9.0 under CVSS 4.0): arbitrary file write on the management server, which can lead to remote code execution. One source says it needs low privileges. Another says it only needs network access to the console. The sources disagree.", "Affected: all version 9 builds up to and including 9.2.1.33875. Fixed in 9.3.0.35057. One security firm, cited by a source, says servers already on 9.3.0.35057 should also apply 9.3 Patch 1.", "Veeam's bulletin is dated 4 August, so a fixed build has been available since then."]},
      {"t": "h2", "text": "How sure is the exploitation claim for Veeam"},
      {"t": "p", "text": "Less sure than for Acronis. The Canadian Centre for Cyber Security updated its advisory on 2 December to say that open-source reporting indicates exploitation of both flaws. One source says the EU vulnerability database lists them as exploited since 23 November, while another says it lists only CVE-2026-58073. A third source says there is no public exploitation report. No victim count, attacker or ransomware link is public. As of 4 December neither flaw was on CISA's KEV list, and I did not re-check that today. The sources also disagree on whether a public exploit exists, with one security firm saying a repository and write-up appeared in late August and another finding none. Treat the exploitation as reported, not proven, and patch as if it were real."},
      {"t": "h2", "text": "What to do"},
      {"t": "ul", "items": ["Update Acronis to the fixed builds, and move 1.9.4 users to the 1.9.3 hotfix until Acronis ships a fixed 1.9.4 build.", "Upgrade VSPC to 9.3.0.35057 or later, and apply 9.3 Patch 1 if you are on that build.", "Restrict who can reach the consoles. Keep the VSPC web interface and gateway off the open internet, and limit the agent channel to known agent networks. One firm names TCP 9999 for that channel, a claim Veeam has not confirmed.", "Patching may not revoke credentials or certificates already stolen. Veeam has not confirmed this either way, so rotate agent credentials and re-enrol agents where needed.", "Treat any console that was reachable from the internet while unpatched as possibly compromised."]},
      {"t": "h2", "text": "Where to look"},
      {"t": "ul", "items": ["Acronis: plugin and panel web logs around the exploitation window, protection plans changed without a reason, and unknown commands in Backup Options. If you find tampering, preserve the state before cleaning up.", "Veeam: logs back to 4 August. Watch for the web server or Veeam services starting command shells, and for new scripts in IIS directories. Check for agent credentials used from unexpected hosts after patching, and for restore jobs, retention changes or deleted backups that nobody asked for."]},
      {"t": "h2", "text": "What I take from it"},
      {"t": "p", "text": "My own server does not run Veeam or Acronis, so there is nothing for me to patch. The lesson is that a backup system is a high-value target and often sits on the same network as the things it protects. For my setup that means three habits: keep the backup management interface off the public internet, know which credentials it holds, and test a restore, because a backup that was changed by an attacker looks fine until you need it."},
      {"t": "sources", "items": [{"label": "Cloud Security Alliance: backup and MSP consoles under fire, Veeam and Acronis", "url": "https://labs.cloudsecurityalliance.org/research/csa-research-note-backup-msp-console-exploitation-veeam-acro/"}, {"label": "Ostorlab: Acronis backup plugin access control flaw CVE-2026-87887", "url": "https://blog.ostorlab.co/acronis-backup-plugin-access-control-flaw-cve-2026-87887.html"}, {"label": "CISO Platform: Acronis CVE-2026-87887 and Veeam VSPC backup consoles", "url": "https://www.cisoplatform.com/profiles/blogs/acronis-cve-2026-87887-veeam-vspc-backup-consoles"}]},
    ],
  },
  {
    slug: "pingidm-cve-2026-80325-80326-exploited",
    title: "PingIDM CVE-2026-80325 and 80326: Exploited, Patch",
    description: "Two PingIDM flaws let a logged-in user run scripts or bypass field-level access. CISA lists both as exploited. Versions, fixes and what to check.",
    h1: "PingIDM CVE-2026-80325 and CVE-2026-80326: exploited identity server flaws, and what to check",
    excerpt: "CISA added two PingIDM flaws to its exploited list on 4 December. Fixes need a configuration change, 7.4 and older have no public fix, and sources disagree on one CVE.",
    datePublished: '2026-12-09',
    dateModified: '2026-12-09',
    tags: ["Security", "Identity", "Auth", "PingIDM"],
    projectId: "sso-platform",
    cta: { variant: "exposure", hook: "Running PingIDM? I will check your version, how it is exposed, and what to rotate." },
    body: [
      {"t": "p", "text": "PingIDM is Ping Identity's identity management server, which was ForgeRock Identity Management before the 2023 acquisition. It creates, changes and removes accounts in other systems, so it holds credentials for those systems. On 4 December CISA added two PingIDM flaws, CVE-2026-80325 and CVE-2026-80326, to its Known Exploited Vulnerabilities list. This note is for people who run PingIDM or who depend on one. It uses three secondary write-ups, listed at the end. I did not read Ping's own advisory, which the sources say is behind a support login, so confirm the details with Ping before you act."},
      {"t": "h2", "text": "The two flaws"},
      {"t": "ul", "items": ["CVE-2026-80325 (script execution): in the Policy module, an authenticated user can use policy object validation to run arbitrary scripts on the IDM server. The weakness is CWE-732, incorrect permission assignment for a critical resource.", "CVE-2026-80326 (permission bypass): in the Managed Objects module, a lower-privileged user can bypass field-level access controls by copying a managed object. The weakness is CWE-281, improper preservation of permissions. The record says this could lead to elevated privileges."]},
      {"t": "p", "text": "Both need a logged-in account. That sounds safer than it is. The scoring vectors in the sources mark the privilege needed as low (PR:L), and the CVE text does not say which role is required. One source claims self-service accounts count, but that is the author's inference and not in the CVE text. If your deployment lets ordinary users sign in, treat them as possible attackers for these two bugs."},
      {"t": "h2", "text": "How bad the scores say it is"},
      {"t": "ul", "items": ["CVE-2026-80325: 9.3 under CVSS 4.0 (assigned by Ping) and 9.9 under CVSS 3.1 (assigned by NVD, with changed scope).", "CVE-2026-80326: 9.3 under CVSS 4.0 (Ping) and 8.8 under CVSS 3.1 (NVD)."]},
      {"t": "h2", "text": "Affected versions and fixes"},
      {"t": "ul", "items": ["CVE-2026-80325 affects 8.1.0 to 8.1.1, 8.0.0 to 8.0.2, 7.5.0 to 7.5.3, 7.4.0 to 7.4.3 and 7.3.0 to 7.3.3.", "CVE-2026-80326 affects the same ranges plus 7.2.0 to 7.2.2, 7.1.0 to 7.1.6 and 7.0.0 to 7.0.4.", "Fixed releases for CVE-2026-80325 are 8.1.2, 8.0.3 and 7.5.4. The record says new installs of those versions are unaffected by default, but upgrading to them requires a configuration update. The sources do not say what that update changes. The advisory is PingIDM-SECADV202607.", "No public fix is listed for 7.4.x and older. The sources say to contact Ping support."]},
      {"t": "p", "text": "The sources disagree on CVE-2026-80326. Two of them say its public record names no fixed version. The third says the same three releases fix both. Until Ping confirms it, do not assume the upgrade closes the permission bypass."},
      {"t": "h2", "text": "What is known about the attacks"},
      {"t": "ul", "items": ["CISA added both to the KEV list on 4 December with a due date of 7 December for federal agencies. That date has passed.", "CISA marks ransomware use as unknown and requires forensic triage.", "Nobody has published who is exploiting them, who was hit, or how. No indicators of compromise and no proof-of-concept are reported in these sources.", "Whether the two are chained, with the permission bypass first and script execution second, is an analyst's guess in the sources. No reported attack is described as chained."]},
      {"t": "h2", "text": "What to do"},
      {"t": "ul", "items": ["Upgrade to a fixed release and apply the configuration update from Ping's advisory. If you are on 7.4.x or older, contact Ping support.", "While you wait, restrict network access to the IDM REST and admin endpoints to admin networks. This is advice from the sources and not from Ping.", "Reduce the accounts that can sign in, and pause self-service or delegated administration you do not need.", "Rotate the connector credentials PingIDM holds, but only after you are sure the host is clean. Rotating from a compromised host hands the new secrets to the attacker."]},
      {"t": "h2", "text": "Where to look"},
      {"t": "p", "text": "The sources give no log file names or endpoint paths, so this is general guidance. Review the IDM audit and activity logs back to at least 1 December. Look for changes to policy objects, unexpected script content in policy definitions, managed-object copy operations by low-privilege users, new accounts or privilege increases around 4 December, and provisioning events with no matching ticket. One source warns that a quiet log does not prove the server was untouched."},
      {"t": "h2", "text": "What I take from it"},
      {"t": "p", "text": "I run my own OAuth server on Spring Authorization Server, not PingIDM, so I have nothing to patch here. The lesson is about design. An identity server is not only a login page. It holds keys to everything it provisions. A bug that needs just a low-privilege account turns every ordinary user into a possible route to those keys. For my own setup that means keeping admin endpoints off the public internet, keeping the number of accounts that can reach them small, and knowing which secrets the server holds so I can rotate them quickly."},
      {"t": "sources", "items": [{"label": "Cloud Security Alliance: PingIDM under active exploitation", "url": "https://labs.cloudsecurityalliance.org/research/csa-research-note-pingidm-cve-2026-80325-identity-governance/"}, {"label": "Rescana: PingIDM CVE-2026-80325 and CVE-2026-80326", "url": "https://www.rescana.com/post/pingidm-cve-2026-80325-and-cve-2026-80326-script-execution-and-access-control-bypass-exploited-update-now"}, {"label": "CISO Platform: PingIDM CVE-2026-80325 and 80326 exploited", "url": "https://www.cisoplatform.com/profiles/blogs/pingidm-cve-2026-80325-80326-exploited"}]},
    ],
  },
  {
    slug: 'azure-api-management-cve-2026-139934-rotate-secrets',
    title: 'Azure APIM CVE-2026-139934: Patched, Now Rotate Secrets',
    description:
      'CVE-2026-139934 let unauthenticated callers run admin operations on Azure API Management Classic tiers. Microsoft fixed it, but old secrets stay valid.',
    h1: 'Azure API Management CVE-2026-139934: the platform fix does not undo the leak',
    excerpt:
      'Microsoft fixed the platform on 19 November, but said the fix does not invalidate credentials that were already exposed. If you run a Classic APIM tier, rotation is your job.',
    datePublished: '2026-12-08',
    dateModified: '2026-12-08',
    tags: ['Security', 'Azure', 'API Gateway', 'Secrets'],
    projectId: 'sso-platform',
    cta: { variant: "exposure", hook: "Using Azure API Management? I will check your patch status and which secrets to rotate." },
    body: [
      {
        t: 'p',
        text: 'CVE-2026-139934 is an authorization flaw in the Classic tiers of Azure API Management (APIM). Microsoft\'s advisory, as quoted by SecurityWeek, says a successful attack could let an actor "perform administrative operations, including secrets management" against an APIM service. It is rated 9.8 (CVSS 3.1), CISA added it to its Known Exploited Vulnerabilities list on 4 December, and Microsoft already fixed the platform on 19 November. The part that matters for you is the second half of Microsoft\'s statement: the fix does not invalidate credentials that were exposed before it. This note is for people who run APIM or any API gateway that holds secrets. It draws on three public write-ups, listed at the end. None of them is Microsoft\'s own page, so check the Microsoft advisory before you act.',
      },
      { t: 'h2', text: 'Who is affected' },
      {
        t: 'ul',
        items: [
          'Affected: the Classic tiers, which the sources list as Developer, Basic, Standard and Premium.',
          'Not affected: the v2 tiers and the Consumption tier.',
          'There is no patch to install. Microsoft changed the platform, so the only work left for customers is cleaning up.',
        ],
      },
      { t: 'h2', text: 'Why the fix is not enough' },
      {
        t: 'p',
        text: 'An APIM instance is a vault by accident. It usually holds Named Values with backend passwords, identity provider and OpenID Connect client secrets, subscription keys, and references to Azure Key Vault secrets. If someone could call administrative operations on it before 19 November, they could have read those values. Closing the hole later does not change a single one of them. A copied secret works until the system that issued it says otherwise.',
      },
      {
        t: 'p',
        text: 'Hive Security points out the consequence for logging: the gateway was the source of the credential, not the target, so the use of a stolen secret may never show up in your APIM logs. It shows up at the backend, the identity provider or Key Vault.',
      },
      { t: 'h2', text: 'What is confirmed' },
      {
        t: 'ul',
        items: [
          'Microsoft identified the issue on 18 November and remediated the platform on 19 November.',
          'The CVE was assigned on 3 December, about two weeks after the fix. CISA listed it on 4 December with a 7 December deadline for US federal agencies.',
          'Microsoft sent private notices through Azure Service Health on 21 and 24 November (tracking ID MZK9-GH0, per Hive and ThreatDefence). If you got one, you were told this before the CVE existed.',
          'Norway\'s national security authority (NSM) said an unknown actor was looking for access tokens, secrets and Named Values in APIM. SecurityWeek reports that multiple Norwegian organizations were targeted, and the sources name Equinor and Skagerak Energi. Equinor\'s reported statement is that the attack was stopped with no sign of data theft.',
        ],
      },
      { t: 'h2', text: 'What is not confirmed' },
      {
        t: 'ul',
        items: [
          'The attack path. Some analysis points at the old direct management API, but Microsoft has not published the request path or the root cause.',
          'Who is behind it. No source attributes it to a named group.',
          'How many customers were exposed. Not disclosed.',
          'A public exploit. One source found none at the time of listing, but that is a snapshot.',
          'Whether you were exposed. Microsoft\'s advice, as Hive reads it, ties exposure to instances not configured to documented security practices, while NSM suggests treating every APIM user as compromised. That gap is real, and I would plan for the cautious reading.',
        ],
      },
      { t: 'h2', text: 'What to do, in order' },
      {
        t: 'ul',
        items: [
          'Check whether you have a Classic instance. The inventory command below lists the SKU of every instance in the subscription.',
          'Look in Azure Service Health for the notice with ID MZK9-GH0. Anything you rotated after you received it does not need rotating again, according to the sources.',
          'List every secret the gateway holds: Named Values, identity provider client secrets, subscription keys, backend credentials in policies, client certificates, and Key Vault secrets it references.',
          'Rotate each one at the system that issued it. Microsoft\'s guide says that updating the value in APIM alone does not invalidate the old credential.',
          'Prove the old value is dead. Call an API with the old subscription key and expect a 401 or 403. Try the old identity provider secret and expect invalid_client.',
        ],
      },
      {
        t: 'code',
        lang: 'bash',
        code: `# every APIM instance and its tier (Classic = Developer/Basic/Standard/Premium)
az apim list --query "[].{name:name, rg:resourceGroup, sku:sku.name, gateway:gatewayUrl}" -o table

# Named Values on one instance
az apim nv list -g <resource-group> -n <apim-name> -o table

# Key Vault: set a new value, then disable the old version
az keyvault secret set --vault-name <vault> --name <secret> --value "<new-value>"
az keyvault secret list-versions --vault-name <vault> --name <secret> -o table
az keyvault secret set-attributes --vault-name <vault> --name <secret> --version <old-version> --enabled false

# old key must now fail
curl -i -H "Ocp-Apim-Subscription-Key: <old-key>" https://<gateway>/<api>`,
      },
      {
        t: 'p',
        text: 'These commands come from Hive Security\'s guide. I have not run them against a real instance, so test on a non-production one first. For subscription keys, rotate one key at a time: move consumers to the secondary, regenerate the primary, move them back, then regenerate the secondary. Regenerating both at once takes your clients down.',
      },
      { t: 'h2', text: 'Where to look for signs of use' },
      {
        t: 'ul',
        items: [
          'Key Vault audit logs: SecretGet calls from identities other than the APIM managed identity and your known apps, including requests for old secret versions after you rotate.',
          'Entra ID sign-ins for app registrations whose secrets lived in APIM, from 18 November onward. Look for unfamiliar IP addresses, user agents or resources.',
          'Backend and API logs: an old key or client ID used from new addresses, or a run of 401 responses followed by 200.',
          'Identity provider audit logs: new client secrets, app roles, consent grants or service principals in the same window.',
        ],
      },
      {
        t: 'p',
        text: 'One more claim, treat it as unverified: a researcher quoted by SecurityWeek says direct management API calls do not appear in the Azure Activity log, and advises setting Management API to No (Enable Management REST API) on each instance. Microsoft is not cited for that step on any page I read. It is cheap to do on a Classic instance you do not need that endpoint on, but confirm it with your own team first.',
      },
      { t: 'h2', text: 'The lesson I take from it' },
      {
        t: 'p',
        text: 'I do not run Azure APIM, so I have nothing to rotate here. The design lesson applies to any gateway, including the nginx and OAuth setup I run. A component that stores other systems\' credentials is a high-value target, and the fix for a flaw in it is a patch plus a rotation. Rotation is only fast if you know where every secret lives and who issued it. If answering "where is this secret used" takes more than a few minutes, that is the thing to fix before the next advisory arrives.',
      },
      {
        t: 'sources',
        items: [
          { label: 'SecurityWeek: CISA Adds Exploited Azure API Management Vulnerability to KEV', url: 'https://www.securityweek.com/cisa-adds-exploited-azure-api-management-vulnerability-to-kev/' },
          { label: 'ThreatDefence: Azure API Management CVE-2026-139934, rotation and hunting', url: 'https://threatdefence.com/article/azure-api-management-cve-2026-139934-secret-rotation-hunting' },
          { label: 'Hive Security: CVE-2026-139934, Azure APIM\'s secrets outlive the patch', url: 'https://hivesecurity.gitlab.io/blog/azure-apim-cve-2026-139934-secrets-rotation/' },
        ],
      },
    ],
  },
  {
    slug: 'linux-ipv6-conntrack-firewall-bypass-cve-2026-139281',
    title: 'Linux IPv6 Firewall Bypass CVE-2026-139281: Check Your Host',
    description:
      'CVE-2026-139281 lets crafted IPv6 fragments bypass stateful Linux firewall rules. Who is exposed, how to check your kernel and the mitigation.',
    h1: 'Linux IPv6 firewall bypass (CVE-2026-139281): are you exposed, and what to do',
    excerpt:
      'A one-line integer bug in the kernel\'s IPv6 conntrack code is rated 9.1 by Red Hat. Exposure depends on three conditions, and RHEL 9 had no fix as of 7 December.',
    datePublished: '2026-12-08',
    dateModified: '2026-12-08',
    tags: ['Security', 'Linux', 'Netfilter', 'IPv6'],
    projectId: 'homelab',
    cta: { variant: "exposure", hook: "Linux hosts with IPv6 and a host firewall? I will check whether yours can be bypassed." },
    body: [
      {
        t: 'p',
        text: 'CVE-2026-139281 is a bug in the Linux kernel\'s netfilter connection-tracking code for IPv6. Crafted IPv6 fragments can make the kernel record the wrong destination for a packet, so a stateful firewall rule is checked against one port while the packet is delivered to another. Red Hat rates it 9.1 out of 10 (CVSS 3.1, vector AV:N/AC:L/PR:N/UI:N). This note is for people who run Linux servers. It uses vendor pages and news coverage, with the source list at the end. Distro status changes daily, so check your vendor before you act.',
      },
      { t: 'h2', text: 'What the bug is' },
      {
        t: 'p',
        text: 'The flaw is in IPv6 fragment reassembly, in net/ipv6/netfilter/nf_conntrack_reasm.c. The code stores the position of a header field in a variable that only holds values up to 255. A long chain of IPv6 extension headers pushes the position past that limit, the value wraps, and the wrong byte of the packet is overwritten during reassembly. Orca Security names the function find_prev_fhdr(). The code goes back to kernel 2.6.15, released in January 2006. The upstream fix is one line, and the fix was written by Jérémy Jean of ANSSI. Sources differ on who found the bug, so I am not naming a discoverer.',
      },
      { t: 'h2', text: 'What an attacker gets' },
      {
        t: 'p',
        text: 'The sources describe a firewall bypass, not code execution: a rule that allows UDP 53 but not UDP 9999 can be fooled by a two-fragment packet that conntrack records as port 53 and the kernel delivers to port 9999. That matters when your only protection for a local service is a stateful rule. If the service already requires authentication, the firewall was a second layer and you still have the first. Red Hat\'s rating assumes no authentication and a remote attacker.',
      },
      { t: 'h2', text: 'Are you exposed' },
      {
        t: 'p',
        text: 'Three conditions all need to be true, according to ComputingForGeeks. Orca states the module requirement in its own terms: the nf_defrag_ipv6 module must be loaded.',
      },
      {
        t: 'ul',
        items: [
          'IPv6 is enabled on an interface that receives traffic from outside.',
          'Connection tracking is active. firewalld, ufw, Docker or any ct state rule turns it on.',
          'A stateful rule decides what reaches a local service.',
        ],
      },
      {
        t: 'p',
        text: 'These checks come from the ComputingForGeeks guide. I have not run them on your hosts, and an empty lsmod result can be wrong on Ubuntu, where conntrack is built in.',
      },
      {
        t: 'code',
        lang: 'bash',
        code: `# 0 means IPv6 is on
cat /proc/sys/net/ipv6/conf/all/disable_ipv6

# any global IPv6 address on an interface?
ip -6 addr show scope global

# conntrack and defrag modules loaded?
lsmod | grep -E '^nf_conntrack |^nf_defrag_ipv6'

# RHEL family: is the fix in the running kernel? No output means vulnerable.
rpm -q --changelog kernel-core-$(uname -r) | grep 139281`,
      },
      {
        t: 'p',
        text: 'Do not compare uname -r against the upstream version numbers on an enterprise distro. Red Hat, Alma and Rocky backport fixes without changing the base version, so use the changelog check above.',
      },
      { t: 'h2', text: 'Patch status, as of 4 to 7 December' },
      {
        t: 'ul',
        items: [
          'Upstream: fixed in 5.10.275, 5.15.226, 6.1.193, 6.6.163, 6.12.119, 6.18.65 and 7.3.6, and in mainline from 7.4-rc1.',
          'RHEL 8 and AlmaLinux 8: fixed, advisory RHSA-2026:107608 (ALSA-2026:107608 for Alma).',
          'RHEL 9 and 10: affected, with the fix pending as of 7 December. AlmaLinux 9 and 10 and Rocky had no advisory as of 4 December.',
          'Debian 12 and 13 and Ubuntu: vulnerable, no fixed package as of 3 to 7 December.',
          'Fedora 44 and 45: already on a kernel past the fix (7.3.7).',
        ],
      },
      { t: 'h2', text: 'What to do today' },
      {
        t: 'ul',
        items: [
          'Patched kernel available: update and reboot. On RHEL 8, sudo dnf upgrade --cve CVE-2026-139281 and then a reboot.',
          'No fix for your distro yet: Red Hat\'s mitigation is to disable IPv6 on systems that do not need it. That removes all IPv6 connectivity on the host, so only do it where you are sure.',
          'You need IPv6: Orca suggests dropping IPv6 fragments at the network edge. ComputingForGeeks gives a host rule for this, shown below. It is a third-party rule, not a vendor one.',
        ],
      },
      {
        t: 'code',
        lang: 'nft',
        code: `table ip6 cve139281 {
  chain prerouting {
    type filter hook prerouting priority -450; policy accept;
    exthdr frag exists counter drop
  }
}`,
      },
      {
        t: 'p',
        text: 'Dropping all IPv6 fragments has a cost. ComputingForGeeks warns that it breaks large DNS-over-UDP replies, VPNs that rely on path MTU, and some large UDP syslog and SNMP traffic over IPv6. Test it on one host first and check the file with nft -c -f before loading it.',
      },
      { t: 'h2', text: 'What is not known' },
      {
        t: 'ul',
        items: [
          'Exploitation: all sources I read say no public proof of concept and no attacks in the wild at the time of writing. That can change.',
          'Severity: Red Hat says 9.1 (Critical). Ubuntu rates it Medium (6.9 under CVSS 4.0) and SUSE rates it Important, so the number depends on your threat model.',
          'Dates differ between sources for the CVE publication (30 November to 3 December).',
        ],
      },
      { t: 'h2', text: 'What I am checking on my own server' },
      {
        t: 'p',
        text: 'My home server runs CentOS Stream 9 behind Cloudflare, so I am running the checks above before deciding anything. I am not assuming it is safe because only port 80 is published: the IPv6 and conntrack conditions are what matter, and I will not know them until I run the commands.',
      },
      {
        t: 'sources',
        items: [
          { label: 'The Hacker News: Critical 21-Year-Old Linux Kernel Flaw Lets Attackers Bypass Firewalls with Crafted IPv6 Packets', url: 'https://thehackernews.com/2026/12/critical-21-year-old-linux-kernel-flaw.html' },
          { label: 'Orca Security: 21-Year-Old Linux Kernel Flaw Enables Firewall Bypass via Crafted IPv6 Packets', url: 'https://orca.security/resources/blog/21-year-old-linux-kernel-flaw-enables-firewall-bypass-via-crafted-ipv6-packets/' },
          { label: 'ComputingForGeeks: CVE-2026-139281, Check and Patch the IPv6 Firewall Bypass', url: 'https://computingforgeeks.com/cve-2026-139281-conntrack-ipv6-firewall-bypass/' },
          { label: 'Red Hat: CVE-2026-139281', url: 'https://access.redhat.com/security/cve/cve-2026-139281' },
        ],
      },
    ],
  },
  {
    slug: 'exchange-zero-day-cve-2026-145693',
    title: 'Exchange Zero-Day CVE-2026-145693: What to Do Now',
    description:
      'Exchange Server SE zero-day CVE-2026-145693 is exploited and has no patch yet. Who is affected, how the attack works and the mitigation steps.',
    h1: 'Exchange Server zero-day CVE-2026-145693: what it is and what to do before the patch',
    excerpt:
      'Microsoft says an Outlook Web Access flaw is being exploited and there is no fix yet. The mitigation exists today, and it has side effects.',
    datePublished: '2026-12-08',
    dateModified: '2026-12-08',
    tags: ['Security', 'Exchange', 'Zero-day', 'Incident response'],
    projectId: 'sso-platform',
    cta: { variant: "exposure", hook: "Self-hosting Exchange? I will check your patch level, exposure and signs of compromise." },
    body: [
      {
        t: 'p',
        text: 'On 6 December 2026 Microsoft disclosed CVE-2026-145693, a cross-site scripting flaw in Outlook Web Access (OWA) on Exchange Server Subscription Edition. Microsoft says exploitation has been detected and that a security update will come later, with no date given. This note is a summary for admins and engineers. It is based on Microsoft\'s Exchange Team advisory, with details from news coverage marked as reported. The situation may change, so check Microsoft\'s advisory before you act.',
      },
      { t: 'h2', text: 'Who is affected' },
      {
        t: 'ul',
        items: [
          'Exchange Server Subscription Edition (SE), at any update level.',
          'Exchange Online is not affected.',
          'Exchange 2016 and 2019 are out of support. Microsoft says they should be considered permanently vulnerable to this class of issue and will get no fix.',
        ],
      },
      { t: 'h2', text: 'How the attack works' },
      {
        t: 'p',
        text: 'An attacker sends a specially crafted email to a user. If the user opens it in OWA and certain interaction conditions are met, arbitrary JavaScript runs in the browser in the context of that session. Microsoft does not say what those conditions are. Reports say the attacker does not need an account on the server, and that the script can read the victim\'s mail or send mail as them. News coverage reports that Gregory Lesnewich of Proofpoint found the flaw, and that it scores CVSS 9.3. I could not read Microsoft\'s own score page, so treat the number as reported. Microsoft has not named victims, sectors or regions.',
      },
      { t: 'h2', text: 'Mitigate now, before the patch' },
      {
        t: 'p',
        text: 'Microsoft is re-using the mitigation it shipped for CVE-2026-42897, an earlier OWA zero-day from May 2026. If that mitigation is already applied on a server, the server is covered for this flaw too. There are two ways to apply it.',
      },
      {
        t: 'ul',
        items: [
          'Recommended: the Exchange Emergency Mitigation (EM) service. It applies the mitigation automatically on SE servers running the June 2026 update or later, and it is on by default.',
          'If you cannot use the EM service: run the Exchange On-premises Mitigation Tool (EOMT) from Microsoft. Note that the command still names the older CVE, because the mitigation is the same one.',
          'Afterwards, run Microsoft\'s Exchange Health Checker to confirm the mitigation is actually applied.',
        ],
      },
      {
        t: 'code',
        lang: 'powershell',
        code: `# Run in the Exchange Management Shell, from the folder where EOMT.ps1 was saved.
# The CVE name below is correct: it is the same mitigation as the May 2026 flaw.
.\\EOMT.ps1 -CVE "CVE-2026-42897"`,
      },
      {
        t: 'p',
        text: 'News coverage also reports that a mitigation an admin previously blocked is not re-applied on its own, so check each server rather than assuming. That detail is not in Microsoft\'s advisory text.',
      },
      { t: 'h2', text: 'What the mitigation breaks' },
      {
        t: 'p',
        text: 'Microsoft lists known issues, so expect user reports after you apply it:',
      },
      {
        t: 'ul',
        items: [
          'OWA Print Calendar stops working.',
          'Inline images may not display.',
          'Published calendars may return an HTTP 500 error.',
          'The OWACalendar.Proxy health set may show unhealthy, which can trigger monitoring alerts.',
          'It does not protect Internet Explorer or Edge in Internet Explorer mode, because those do not support Content Security Policy.',
        ],
      },
      {
        t: 'p',
        text: 'The last point is the one to act on: if anyone still opens OWA in Internet Explorer mode, they are not protected by the mitigation.',
      },
      { t: 'h2', text: 'If you still run Exchange 2016 or 2019' },
      {
        t: 'p',
        text: 'Microsoft will not patch these versions, so the real fix is a migration plan. Until then, this is general hardening advice rather than anything from Microsoft: limit who can reach OWA from the internet, put it behind a VPN or an access proxy where you can, and turn OWA off for mailboxes that do not need it.',
      },
      { t: 'h2', text: 'What I could not confirm' },
      {
        t: 'ul',
        items: [
          'The CVSS score and vector from Microsoft\'s own page (the score above is from news coverage).',
          'Whether CISA has added the CVE to its Known Exploited Vulnerabilities catalog. No source I read said so.',
          'When the security update will ship. Microsoft gave no date, and any date you see in articles is a guess.',
        ],
      },
      {
        t: 'p',
        text: 'I will update this post when Microsoft releases the patch or changes the guidance.',
      },
      { t: 'h2', text: 'Sources' },
      {
        t: 'sources',
        items: [
          { label: 'Microsoft Exchange Team: Addressing the Exchange Server December 2026 vulnerability (CVE-2026-145693)', url: 'https://techcommunity.microsoft.com/blog/exchange/addressing-the-exchange-server-december-2026-vulnerability-cve-2026-145693/4579588' },
          { label: 'The Hacker News: New Microsoft Exchange Zero-Day CVE-2026-145693 Under Active Attack', url: 'https://thehackernews.com/2026/12/new-microsoft-exchange-zero-day-cve.html' },
          { label: 'Security Affairs: Microsoft warns of actively exploited Exchange Server zero-day', url: 'https://securityaffairs.com/204856/security/microsoft-warns-of-actively-exploited-exchange-server-zero-day-vulnerability.html' },
          { label: 'SecurityWeek: Microsoft Warns of Exploited Exchange Zero-Day', url: 'https://www.securityweek.com/microsoft-warns-of-exploited-exchange-zero-day/' },
          { label: 'heise: Microsoft Exchange: Act now as attackers exploit zero-day flaw', url: 'https://www.heise.de/en/news/Microsoft-Exchange-Act-now-as-attackers-exploit-zero-day-flaw-11551692.html' },
        ],
      },
    ],
  },
  {
    slug: 'did-ai-break-rsa-2048',
    title: 'Did AI Break RSA-2048? What Actually Happened',
    description:
      'No, AI has not broken RSA-2048. What the late-November rumor claimed, what AI really did (RSA-896), and what to check in your own stack.',
    h1: 'Did AI break RSA-2048? What the rumor claimed and what is actually verified',
    excerpt:
      'A viral claim said an AI lab had cracked RSA-2048. Nothing verifiable backs it. Here is what was really shown, and what to check if you run auth or TLS.',
    datePublished: '2026-12-07',
    dateModified: '2026-12-07',
    tags: ['Cryptography', 'RSA', 'Security', 'Post-quantum'],
    projectId: 'sso-platform',
    cta: { variant: "exposure", hook: "Not sure what this means for your own keys and certificates? I will check what you actually use and what, if anything, needs to change." },
    body: [
      {
        t: 'p',
        text: 'Short answer: no. As of 7 December 2026 there is no published evidence that AI has broken RSA-2048, the key size behind most TLS certificates and a lot of JWT signing. In late November a post on X claimed a frontier AI lab had done it, and a few well-known names repeated that they had heard something similar. No paper, no code and no pair of prime factors came with it. I build and run auth systems, so I read the claim, then read what was actually published. This is the checked version.',
      },
      { t: 'h2', text: 'What was claimed' },
      {
        t: 'p',
        text: 'The rumor said an AI lab had a breakthrough that broke RSA-2048. The test for a claim like this is simple: RSA-2048 is a public number, so a real break comes with its two prime factors, and anyone can multiply them back and check. Nobody has produced them. Until someone does, treat it as a rumor.',
      },
      { t: 'h2', text: 'What AI did achieve: RSA-896' },
      {
        t: 'p',
        text: 'The nearest real news is a factoring record. In September 2026 the public record moved from 862 bits (RSA-260, reported on 3 September, with AI coding agents helping run the work) to 896 bits (RSA-896, reported on 19 September, with help from an AI model). Both used the general number field sieve, a classical algorithm from the 1990s. No quantum computer was involved. Reports say AI helped with the engineering, such as porting older factoring software to GPUs and tuning parameters. I found no source claiming AI discovered new mathematics.',
      },
      {
        t: 'p',
        text: 'The size of the gap matters. RSA-896 is 896 bits. RSA-2048 is 1,152 bits larger. Factoring cost for the number field sieve grows much faster than the bit length, so a record at 896 bits says very little about 2048. The person behind RSA-896 is reported to have said it does not affect the security of deployed RSA-2048 keys.',
      },
      { t: 'h2', text: 'What the other headlines were about' },
      {
        t: 'ul',
        items: [
          'Anthropic published papers on 30 November about the lattice problems behind the new post-quantum standards (ML-KEM and ML-DSA). That is the replacement for RSA, not RSA. Independent reviewers described the results as far short of breaking those standards.',
          'Google DeepMind is reported to have found two narrow attacks on legacy 1024-bit RSA, one for signature forgery and one for factoring many keys in a batch. Neither is a general break of RSA, and I could not check this against a Google source.',
          'US agencies (the NSA, CISA and the national cyber director) are reported to have said recent AI-related findings do not present an immediate and widespread threat.',
        ],
      },
      { t: 'h2', text: 'What is still a real risk' },
      {
        t: 'p',
        text: 'The long-term risk is a quantum computer large enough to run Shor\'s algorithm, which would break RSA and elliptic-curve keys outright. That machine does not exist yet. The reason to act now is the "harvest now, decrypt later" problem: traffic recorded today could be decrypted in the future. That is why browsers and major vendors are already shipping hybrid post-quantum key exchange. It is also why the useful response to a scare like this is preparation, not panic.',
      },
      { t: 'h2', text: 'What to check in your own stack' },
      {
        t: 'ul',
        items: [
          'Key sizes: no RSA keys under 2048 bits anywhere, including old internal services, VPNs and signing keys. The 1024-bit ones are the ones to find.',
          'Inventory: list where RSA is used (TLS certificates, JWT signing such as RS256, SSH keys, code signing, backups). You cannot migrate what you have not listed.',
          'Crypto agility: can you change an algorithm or key size by changing configuration, or is it hardcoded in ten places? For a JWT issuer, check that verifiers read the `alg` and key id from your own configuration, not from the token.',
          'Rotation: do you have a tested process to rotate signing keys and publish the new key set? Run it once on purpose before you need it.',
          'Post-quantum: turn on hybrid key exchange where your TLS terminator or CDN already offers it, and plan to move long-lived secrets to the new standards over time.',
        ],
      },
      { t: 'h2', text: 'How to read the next scare' },
      {
        t: 'p',
        text: 'Ask for the factors, the paper or the code. Check whether the claim is about RSA itself or about a related problem such as lattices or one narrow key size. Look for the same facts in more than one independent source. A record at 896 bits, a paper about lattices and a rumor about 2048 bits are three different things, and the headlines blurred them together.',
      },
      {
        t: 'p',
        text: 'Sources here are news and analysis coverage, several of them secondary, and some details differ between them. Where I could not confirm a detail I have written "reported". I will update this post if a verifiable break is published.',
      },
      { t: 'h2', text: 'Sources' },
      {
        t: 'sources',
        items: [
          { label: 'Nature: Has AI just cracked Internet encryption? Rumoured bombshell stuns scientists', url: 'https://www.nature.com/articles/d41586-026-03875-6' },
          { label: 'Crypto Briefing: RSA-896 factored with AI assistance', url: 'https://cryptobriefing.com/rsa-896-factored-ai-assistance-public-record/' },
          { label: 'Slyder Consulting: Did AI just break encryption?', url: 'https://www.slyderconsultinggroup.com/knowledge/did-ai-break-encryption-rsa-question' },
          { label: 'Hackernoon: Did AI break RSA-2048? Ask for the factors', url: 'https://hackernoon.com/did-ai-break-rsa-2048-ask-for-the-factors' },
          { label: 'DEV Community: Did AI break RSA? What we know so far', url: 'https://dev.to/passwork_team_fd7bbec6480/did-ai-break-rsa-what-we-know-so-far-and-what-to-check-in-your-stack-dfn' },
        ],
      },
    ],
  },
  {
    slug: 'receive-stripe-whatsapp-webhooks-locally-without-ngrok',
    title: 'Receive Stripe & WhatsApp Webhooks Locally, No VPN',
    description:
      'Test production webhooks locally without a VPN or ngrok: a relay that verifies Stripe and Meta signatures, stores payloads and replays them to localhost.',
    h1: 'Receiving Stripe and WhatsApp webhooks locally without a VPN or tunnel',
    excerpt:
      'Tunnels work until they do not. Here is the relay design I use instead: verify at the edge, store every payload, replay on demand.',
    datePublished: '2026-11-21',
    dateModified: '2026-11-21',
    tags: ['Webhooks', 'Node.js', 'Stripe', 'Security'],
    projectId: 'webhook-proxy',
    cta: { variant: "backend", hook: "Webhooks flaky in production? I will review your signature checks, retries and replay handling." },
    body: [
      {
        t: 'p',
        text: 'Integrating Stripe or WhatsApp means receiving live event notifications while you build. The usual answer is a tunnel such as ngrok or an SSH forward, which gives the public internet a direct path to a port on your laptop. It also leaves you re-triggering the same event from the vendor dashboard every time your handler throws. I built a small relay to remove both problems, and this post walks through how it works. It lets you receive production webhooks locally without a VPN, a tunnel or an open port on your machine.',
      },
      { t: 'h2', text: 'Why a tunnel is the wrong default' },
      {
        t: 'p',
        text: 'A tunnel exposes your development environment, which often holds real API keys and test data, to anyone who finds or guesses the URL. Free tunnel URLs also change between sessions, so you keep updating webhook settings in each vendor dashboard. And the debugging loop is slow: to retest one failing handler you need the vendor to send the event again.',
      },
      { t: 'h2', text: 'The relay design' },
      {
        t: 'p',
        text: 'The relay is a single public HTTPS endpoint that receives every inbound webhook. For each request it does four things in order: resolve the target registration, verify the vendor signature, persist the raw payload, and forward it to the registered local URL. The developer machine never accepts a connection from the internet. It only receives forwarded requests, or pulls them, from a server you control.',
      },
      {
        t: 'ul',
        items: [
          'Express handles the public endpoint and looks up the target registration in MongoDB.',
          'Vendor verification runs before anything is forwarded or stored as trusted.',
          'Every payload is saved with timestamp, vendor, headers, raw body, forwarding target, response status and latency.',
          'A replay endpoint re-sends a stored payload to the target on demand.',
        ],
      },
      { t: 'h2', text: 'Verifying Stripe signatures correctly' },
      {
        t: 'p',
        text: 'Stripe signs each webhook with an HMAC of the timestamp and the raw request body, and sends it in the `stripe-signature` header. Two details cause most bugs. You must verify against the raw bytes, so register the raw body parser on the webhook route before any JSON parser. And you must compare signatures in constant time, because a normal string comparison can leak how many leading characters matched.',
      },
      {
        t: 'code',
        lang: 'ts',
        code: `import { createHmac, timingSafeEqual } from 'node:crypto'

// Simplified: Stripe may send several v1 signatures during secret rotation.
export function verifyStripeSignature(
  rawBody: Buffer,
  header: string,
  secret: string,
  toleranceSeconds = 300,
): boolean {
  const parts = Object.fromEntries(header.split(',').map((p) => p.split('=') as [string, string]))
  const timestamp = parts.t
  const signature = parts.v1
  if (!timestamp || !signature) return false

  // Reject old events so a captured request cannot be replayed later.
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > toleranceSeconds) return false

  const expected = createHmac('sha256', secret)
    .update(\`\${timestamp}.\${rawBody.toString('utf8')}\`)
    .digest('hex')

  const a = Buffer.from(expected)
  const b = Buffer.from(signature)
  return a.length === b.length && timingSafeEqual(a, b)
}`,
      },
      { t: 'h2', text: 'The Meta and WhatsApp handshake' },
      {
        t: 'p',
        text: 'Meta works differently. When you register a webhook, it first sends a GET request with `hub.mode`, `hub.verify_token` and `hub.challenge`. If the token matches yours, you must echo the challenge back as plain text, otherwise the subscription is rejected. Only after that does Meta send POST payloads. The relay answers the GET itself, so the handshake succeeds even when your local machine is switched off.',
      },
      {
        t: 'code',
        lang: 'ts',
        code: `app.get('/webhooks/meta', (req, res) => {
  const { 'hub.mode': mode, 'hub.verify_token': token, 'hub.challenge': challenge } = req.query
  if (mode === 'subscribe' && token === process.env.META_VERIFY_TOKEN) {
    return res.status(200).send(String(challenge))
  }
  return res.sendStatus(403)
})`,
      },
      { t: 'h2', text: 'Store everything, then replay' },
      {
        t: 'p',
        text: 'The feature that saves the most time is boring: keep the raw payload. Once an event is stored with its headers and body, `POST /replay/:eventId` can send the identical bytes to your local handler as many times as you like. You fix the bug, replay the event, and check the result, without going back to the Stripe dashboard to trigger it again. The relay also records the forwarding response and latency, which gives you a debugging trail across sessions.',
      },
      { t: 'h2', text: 'What changed in practice' },
      {
        t: 'p',
        text: 'Local development no longer exposes a port to the internet, so the security risk of a tunnel is gone. Integration testing ran about twice as fast, because replay replaced the multi-step manual re-trigger cycle. The relay is also vendor-agnostic by design: adding GitHub, Shopify or Twilio means adding a verification module, not changing the core.',
      },
      {
        t: 'p',
        text: 'If you want the full architecture, the case study covers the dashboard, JWT-protected admin API and Nginx setup. If you need something like this built for your own integrations, that is the kind of work I do as a freelance Node.js and TypeScript engineer.',
      },
    ],
  },
  {
    slug: 'multi-window-burn-rate-alerting-slo',
    title: 'SLO Burn Rate Alerting: Multi-Window Prometheus Rules',
    description:
      'SLO burn rate alerting explained: error budget math, multi-window Prometheus rules and the Google SRE Workbook thresholds that replace noisy alerts.',
    h1: 'Multi-window burn-rate alerting: from noisy alerts to error budgets',
    excerpt:
      'Most pages come from symptoms. Burn-rate alerting pages you only when the SLO is genuinely at risk.',
    datePublished: '2026-11-21',
    dateModified: '2026-11-21',
    tags: ['SRE', 'Prometheus', 'SLO', 'Observability'],
    projectId: 'slo-observability',
    cta: { variant: "backend", hook: "Alerts too noisy or too late? Send me your SLOs and alert rules and I will tell you what to change first." },
    body: [
      {
        t: 'p',
        text: 'Most alerting pages on symptoms: CPU above 80%, memory pressure, error rate above a fixed threshold. The signal arrives late and carries no context about whether users are actually affected. On-call engineers learn to ignore the noise, which is how real incidents get missed. I replaced that approach with SLO-based alerting on a set of production services, and this post explains the method and the maths.',
      },
      { t: 'h2', text: 'Start with an SLO and an error budget' },
      {
        t: 'p',
        text: 'An SLO is a target for how often a service should be good. For availability that might be 99.9% of requests succeeding over 30 days. The error budget is the remainder: 0.1% of requests may fail before you breach the target. That budget is what you spend on releases, experiments and incidents. In the platform I built, availability and latency targets (99.9% success rate and p99 under 300ms) lived as version-controlled YAML per service, reviewed like any other service contract.',
      },
      { t: 'h2', text: 'Burn rate is how fast you spend the budget' },
      {
        t: 'p',
        text: 'Burn rate is the observed error ratio divided by the error budget ratio. A burn rate of 1 means you will use exactly your whole budget by the end of the window. A burn rate of 10 means you will exhaust it in a tenth of the time. This turns an arbitrary threshold such as "errors above 2%" into a statement about consequences: at this rate, the SLO is gone in X hours.',
      },
      { t: 'h2', text: 'Why one window is not enough' },
      {
        t: 'p',
        text: 'A single short window pages on every transient spike. A single long window detects real problems far too slowly. Multi-window alerting combines them. The Google SRE Workbook recommends, for a 30-day SLO, paging when the burn rate is at least 14.4 over 1 hour (2% of budget gone), paging again at 6 over 6 hours (5% gone), and opening a ticket at 1 over 3 days (10% gone). Each long window is paired with a short one, commonly one twelfth of its length, so the alert clears quickly once the problem stops.',
      },
      {
        t: 'ul',
        items: [
          'Fast burn, 1 hour and 6 hour windows: page the on-call engineer.',
          'Slow burn, 3 day window: send a ticket or Slack message, nobody gets woken up.',
          'Short companion window on each alert so it resets soon after recovery.',
        ],
      },
      { t: 'h2', text: 'Recording rules keep alert evaluation cheap' },
      {
        t: 'p',
        text: 'Computing a 3-day error ratio inside an alert expression is expensive and slow. Pre-compute each window with Prometheus recording rules, then keep the alert expressions simple. The rules below assume a counter named `http_requests_total` with a `code` label.',
      },
      {
        t: 'code',
        lang: 'yaml',
        code: `groups:
  - name: slo-checkout-recording
    rules:
      - record: slo:error_ratio:rate5m
        expr: |
          sum(rate(http_requests_total{job="checkout",code=~"5.."}[5m]))
          / sum(rate(http_requests_total{job="checkout"}[5m]))
      - record: slo:error_ratio:rate1h
        expr: |
          sum(rate(http_requests_total{job="checkout",code=~"5.."}[1h]))
          / sum(rate(http_requests_total{job="checkout"}[1h]))

  - name: slo-checkout-alerts
    rules:
      - alert: CheckoutFastBurn
        # 14.4 x the 0.1% budget ratio, on both the long and the short window
        expr: slo:error_ratio:rate1h > (14.4 * 0.001) and slo:error_ratio:rate5m > (14.4 * 0.001)
        labels: { severity: page }`,
      },
      { t: 'h2', text: 'Dashboards that show the budget, not the symptom' },
      {
        t: 'p',
        text: 'Alerts are half of it. I built Grafana dashboards showing remaining error budget as a percentage, projected exhaustion time and a per-endpoint SLO heatmap. That gives engineering a shared, numeric answer to "can we ship this week?". When the budget is nearly spent, reliability work takes priority. When it is healthy, you can take more risk. The budget becomes an engineering constraint instead of a vanity metric.',
      },
      { t: 'h2', text: 'Make incidents easier to investigate' },
      {
        t: 'p',
        text: 'Alerting tells you that users are hurting, not why. Structured JSON logs from Spring Boot went through Logstash into Elasticsearch, with a correlation ID and trace ID on every line, so Kibana and Jaeger could be joined during an investigation. The standard was adopted across services, and post-incident timelines could be assembled from log queries and trace spans instead of memory.',
      },
      { t: 'h2', text: 'What changed' },
      {
        t: 'p',
        text: 'SLO coverage spanned 8 production services. Multi-window burn-rate evaluation removed the single-spike false positives that used to trigger unnecessary pages, and on-call alert noise dropped significantly. On-call now gets paged only when the burn rate indicates a genuine threat to SLO compliance within the measurement window.',
      },
      {
        t: 'p',
        text: 'The full write-up is in the case study. If your team is drowning in alerts or has no SLOs yet, this is a contained piece of work that I can scope for you.',
      },
    ],
  },
  {
    slug: 'multi-tenant-oidc-spring-authorization-server',
    title: 'Multi-Tenant OIDC with Spring Authorization Server',
    description:
      'Design notes from building a multi-tenant OpenID Connect server: tenant resolution, custom JWT claims, per-tenant clients, PKCE and Flyway migrations.',
    h1: 'Building a multi-tenant OIDC authorization server with Spring Authorization Server',
    excerpt:
      'Tenant resolution, per-tenant clients and custom claims: the design decisions behind a multi-tenant single sign-on server.',
    datePublished: '2026-11-21',
    dateModified: '2026-11-21',
    tags: ['OIDC', 'Spring Boot', 'Security', 'Multi-tenancy'],
    projectId: 'sso-platform',
    cta: { variant: "auth", hook: "Adding SSO for enterprise customers? I will review your design before you build it." },
    body: [
      {
        t: 'p',
        text: 'When every internal tool keeps its own passwords, you get credential sprawl, a steady stream of reset tickets and onboarding that takes hours of manual account creation. The fix is a central single sign-on server. I built a multi-tenant OpenID Connect authorization server on Spring Authorization Server, with an admin dashboard on top. This post covers the design decisions that mattered most.',
      },
      { t: 'h2', text: 'Separate security filter chains' },
      {
        t: 'p',
        text: 'Spring Security 6 lets you define several `SecurityFilterChain` beans, each matched to a request pattern. I used three: one for the authorization server endpoints (`/.well-known/openid-configuration`, `/oauth2/authorize`, `/oauth2/token`), one for the admin dashboard and one for the API layer. Each chain has its own rules, so a mistake in the dashboard configuration cannot loosen the protocol endpoints.',
      },
      { t: 'h2', text: 'Resolve the tenant before anything else' },
      {
        t: 'p',
        text: 'Tenant isolation fails when it is optional. A `TenantResolutionFilter` runs early, extracts the organisation slug from the request path or subdomain, loads the tenant context and makes it available to every downstream call. User lookups, client lookups and role assignments are all scoped by that context, so there is no code path that can read across tenants by accident. If no tenant can be resolved, the request stops there.',
      },
      { t: 'h2', text: 'Store registered clients per tenant' },
      {
        t: 'p',
        text: 'Spring Authorization Server stores OAuth2 clients through a `RegisteredClientRepository`. The in-memory version is fine for demos. For a real multi-tenant system I implemented a tenant-aware repository backed by PostgreSQL, so each organisation registers and revokes its own applications through the admin API. Confidential clients cover server-side apps. Public clients, meaning single-page apps, must use PKCE.',
      },
      {
        t: 'code',
        lang: 'java',
        code: `RegisteredClient spa = RegisteredClient.withId(UUID.randomUUID().toString())
    .clientId("admin-spa")
    .clientAuthenticationMethod(ClientAuthenticationMethod.NONE)
    .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
    .redirectUri("https://app.example.com/callback")
    .scope(OidcScopes.OPENID)
    // PKCE is mandatory: an intercepted authorization code is useless without the verifier.
    .clientSettings(ClientSettings.builder().requireProofKey(true).build())
    .build();`,
      },
      { t: 'h2', text: 'Put authorization data in the token' },
      {
        t: 'p',
        text: 'A token customizer adds the organisation ID, tenant slug and role claims to every issued JWT. Downstream services can then enforce role-based access straight from the token, without a second round trip to look the user up. The trade-off is that claims go stale until the token expires, so keep access token lifetimes short and treat role changes as eventually consistent.',
      },
      {
        t: 'code',
        lang: 'java',
        code: `// Simplified. TenantContext and rolesFor() are application code.
@Bean
OAuth2TokenCustomizer<JwtEncodingContext> tokenCustomizer(TenantContext tenants) {
  return context -> {
    if (OAuth2TokenType.ACCESS_TOKEN.equals(context.getTokenType())) {
      Tenant tenant = tenants.current();
      context.getClaims()
          .claim("org_id", tenant.id())
          .claim("tenant", tenant.slug())
          .claim("roles", rolesFor(context.getPrincipal(), tenant));
    }
  };
}`,
      },
      { t: 'h2', text: 'Let non-engineers run it' },
      {
        t: 'p',
        text: 'The admin dashboard is a React and Vite single-page app that signs in through the same authorization server it manages. Administrators create and deactivate users, define and assign roles and register or revoke OAuth2 applications without touching configuration files. This is where most of the provisioning time saving came from: onboarding became a form instead of a ticket.',
      },
      { t: 'h2', text: 'Schema changes belong in version control' },
      {
        t: 'p',
        text: 'Authorization, consent and token tables follow Spring Authorization Server conventions, and every schema change goes through Flyway migrations applied on startup. For an identity service this matters more than usual, because a schema drift between environments is a security problem, not just an inconvenience.',
      },
      { t: 'h2', text: 'Results' },
      {
        t: 'p',
        text: 'Password compliance reached 100% across connected corporate systems, since there is one credential and one audited authentication path. Employee provisioning and onboarding time dropped by 50%. Any standards-compliant client can integrate through the discovery document in minutes. The case study has the complete architecture, and if you need a multi-tenant authentication layer for your own product, I can build it as part of a SaaS backend engagement.',
      },
    ],
  },
]

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug)
}
