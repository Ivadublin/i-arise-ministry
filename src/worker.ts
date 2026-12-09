/**
 * The small server part of the site: selling the colouring books.
 * Everything else on the site is plain pages, served straight from ./dist.
 * Only addresses starting /api/ come here (see run_worker_first in wrangler.jsonc).
 *
 * How a sale works:
 *  1. The Buy button on the Books page sends the visitor to /api/buy, which asks
 *     Stripe for a checkout page and sends the visitor there to pay.
 *  2. After paying, Stripe sends them to /colouring-books/download/?session_id=...
 *     That page asks /api/order whether the order is paid and shows the download buttons.
 *  3. Each button goes to /api/download, which counts the download and sends the PDF.
 *     Each book can be downloaded 3 times within 7 days of buying. Buyers are not told the
 *     number (Iva's wish, so it isn't shared around); they only see the end date.
 *
 * The PDFs are kept in Cloudflare KV storage (keys file:veronica and file:celebrations),
 * never in the public site or in the code. The Stripe secret key is a Cloudflare secret
 * (STRIPE_SECRET_KEY) that Iva added herself; it is never in the code.
 * Orders are kept in the same KV storage as order:<Stripe session id>, with only the book
 * and the download times: no names, emails or card details (Stripe keeps those).
 * After a paid order, Stripe is asked to email the buyer a receipt (see sendReceipt).
 * Each press of a Buy button is counted per day and per book, as presses:<YYYY-MM-DD>
 * (for example {"veronica":2,"both":1}), with nothing about the person (see countPress).
 */

/** The parts of Cloudflare's KV storage used here. */
interface KV {
  get<T>(key: string, type: 'json'): Promise<T | null>;
  get(key: string, type: 'stream'): Promise<ReadableStream | null>;
  put(key: string, value: string): Promise<void>;
}

interface Env {
  ASSETS: { fetch: (req: Request) => Promise<Response> };
  SHOP: KV;
  STRIPE_SECRET_KEY?: string;
  /** Only ever set in .dev.vars on a computer, to try the shop without Stripe. Never in Cloudflare. */
  DEMO?: string;
}

type BookId = 'veronica' | 'celebrations';

const BOOKS: Record<BookId, { title: string; file: string }> = {
  veronica: { title: "Veronica's Bookstore: Colouring Book", file: "Veronica's Bookstore - Colouring Book - Iva Beranek.pdf" },
  celebrations: { title: 'The Year of Celebrations: Colouring Book', file: 'The Year of Celebrations - Colouring Book - Iva Beranek.pdf' },
};

const ITEMS: Record<string, { name: string; cents: number; books: BookId[] }> = {
  veronica: { name: "Veronica's Bookstore: Colouring Book (PDF)", cents: 499, books: ['veronica'] },
  celebrations: { name: 'The Year of Celebrations: Colouring Book (PDF)', cents: 499, books: ['celebrations'] },
  both: { name: "Both colouring books: Veronica's Bookstore and The Year of Celebrations (PDF)", cents: 799, books: ['veronica', 'celebrations'] },
};

const MAX_DOWNLOADS = 3;
const DAYS = 7;

interface Order {
  item: string;
  created: number; // seconds, when the order was paid for (Stripe's time)
  downloads: Partial<Record<BookId, string[]>>; // ISO times of each download
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    try {
      if (url.pathname === '/api/buy') return await buy(request, env, url);
      if (url.pathname === '/api/order') return await orderInfo(env, url);
      if (url.pathname === '/api/download') return await download(env, url);
    } catch (err) {
      console.error(err);
      return json({ status: 'error' }, 500);
    }
    return env.ASSETS.fetch(request);
  },
};

async function buy(request: Request, env: Env, url: URL): Promise<Response> {
  if (request.method !== 'POST') return Response.redirect(`${url.origin}/books/`, 303);
  const form = await request.formData();
  const id = String(form.get('item') ?? '');
  const item = ITEMS[id];
  if (!item) return Response.redirect(`${url.origin}/books/`, 303);
  await countPress(env, id);

  if (env.DEMO === '1') return Response.redirect(`${url.origin}/colouring-books/download/?session_id=demo_${id}`, 303);
  if (!env.STRIPE_SECRET_KEY) return Response.redirect(`${url.origin}/colouring-books/download/?soon=1`, 303);

  const p = new URLSearchParams({
    mode: 'payment',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'eur',
    'line_items[0][price_data][unit_amount]': String(item.cents),
    'line_items[0][price_data][product_data][name]': item.name,
    'line_items[0][price_data][product_data][description]': 'A printable PDF to download. For personal and family use only. Please don’t share it with others. No reproduction allowed.',
    allow_promotion_codes: 'true',
    'metadata[item]': id,
    'payment_intent_data[description]': item.name,
    'custom_text[submit][message]': 'For personal and family use only. Please don’t share it with others. No reproduction allowed. Straight after paying, you will be taken to your download page.',
    success_url: `${url.origin}/colouring-books/download/?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${url.origin}/books/#colouring-${item.books[0]}`,
  });
  const res = await stripe(env, 'POST', '/v1/checkout/sessions', p);
  if (!res.url) throw new Error('Stripe did not return a checkout page: ' + JSON.stringify(res.error ?? res));
  return Response.redirect(res.url, 303);
}

/**
 * Counts a press of a Buy button, so Iva can see how many people started to buy
 * compared with how many paid. Only the day and the book are kept. A counting
 * problem never stops the sale.
 */
async function countPress(env: Env, id: string): Promise<void> {
  try {
    const key = `presses:${new Date().toISOString().slice(0, 10)}`;
    const counts = (await env.SHOP.get<Record<string, number>>(key, 'json')) ?? {};
    counts[id] = (counts[id] ?? 0) + 1;
    await env.SHOP.put(key, JSON.stringify(counts));
  } catch (err) {
    console.error('Press not counted:', err);
  }
}

/** Finds the order for a Stripe session, creating our record the first time a paid order is seen. */
async function loadOrder(env: Env, sessionId: string): Promise<Order | 'unpaid' | null> {
  if (env.DEMO === '1' && /^demo_(veronica|celebrations|both)$/.test(sessionId)) {
    const saved = await env.SHOP.get<Order>(`order:${sessionId}`, 'json');
    if (saved) return saved;
    const order: Order = { item: sessionId.slice(5), created: Math.floor(Date.now() / 1000), downloads: {} };
    await env.SHOP.put(`order:${sessionId}`, JSON.stringify(order));
    return order;
  }
  if (!/^cs_(live|test)_[A-Za-z0-9]{10,200}$/.test(sessionId) || !env.STRIPE_SECRET_KEY) return null;
  const saved = await env.SHOP.get<Order>(`order:${sessionId}`, 'json');
  if (saved) return saved;
  const s = await stripe(env, 'GET', `/v1/checkout/sessions/${sessionId}?expand[]=payment_intent`);
  if (!s.id) return null;
  if (s.status !== 'complete' || !['paid', 'no_payment_required'].includes(s.payment_status)) return 'unpaid';
  const item = s.metadata?.item;
  if (!ITEMS[item]) return null;
  const order: Order = { item, created: s.created, downloads: {} };
  await env.SHOP.put(`order:${sessionId}`, JSON.stringify(order));
  await sendReceipt(env, s);
  return order;
}

/**
 * Asks Stripe to email the buyer a receipt, for colouring book payments only.
 * Stripe's account-wide "Successful payments" emails stay off, so Ticket Tailor buyers
 * get no extra email (Iva's wish). Free orders (100%-off codes) have no payment, so no receipt.
 * Runs once, the first time a paid order is seen. Needs Charges: Write on the Stripe key.
 */
async function sendReceipt(env: Env, s: any): Promise<void> {
  const email = s.customer_details?.email;
  const charge = s.payment_intent?.latest_charge;
  if (!email || typeof charge !== 'string' || !(s.amount_total > 0)) return;
  try {
    const res = await stripe(env, 'POST', `/v1/charges/${charge}`, new URLSearchParams({ receipt_email: email }));
    if (res.error) console.error('Receipt not sent:', res.error.message);
  } catch (err) {
    console.error('Receipt not sent:', err);
  }
}

function summary(order: Order) {
  const expires = (order.created + DAYS * 86400) * 1000;
  return {
    status: Date.now() > expires ? 'expired' : 'ok',
    expires: new Date(expires).toISOString(),
    books: ITEMS[order.item].books.map((b) => ({
      id: b,
      title: BOOKS[b].title,
      left: Math.max(0, MAX_DOWNLOADS - (order.downloads[b]?.length ?? 0)),
    })),
  };
}

async function orderInfo(env: Env, url: URL): Promise<Response> {
  const order = await loadOrder(env, url.searchParams.get('session_id') ?? '');
  if (order === 'unpaid') return json({ status: 'unpaid' });
  if (!order) return json({ status: 'notfound' });
  return json(summary(order));
}

async function download(env: Env, url: URL): Promise<Response> {
  const sessionId = url.searchParams.get('session_id') ?? '';
  const book = url.searchParams.get('book') as BookId;
  const back = `${url.origin}/colouring-books/download/?session_id=${encodeURIComponent(sessionId)}`;
  const order = await loadOrder(env, sessionId);
  if (!order || order === 'unpaid' || !BOOKS[book] || !ITEMS[order.item].books.includes(book)) return Response.redirect(back, 303);
  const info = summary(order);
  const left = info.books.find((b) => b.id === book)?.left ?? 0;
  if (info.status !== 'ok' || left <= 0) return Response.redirect(back, 303);

  const pdf = await env.SHOP.get(`file:${book}`, 'stream');
  if (!pdf) throw new Error(`PDF missing from storage: file:${book}`);
  order.downloads[book] = [...(order.downloads[book] ?? []), new Date().toISOString()];
  await env.SHOP.put(`order:${sessionId}`, JSON.stringify(order));

  return new Response(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${BOOKS[book].file.replace(/'/g, '')}"; filename*=UTF-8''${encodeURIComponent(BOOKS[book].file).replace(/'/g, '%27')}`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}

async function stripe(env: Env, method: 'GET' | 'POST', path: string, body?: URLSearchParams): Promise<any> {
  const res = await fetch(`https://api.stripe.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    body,
  });
  return res.json();
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
  });
}
