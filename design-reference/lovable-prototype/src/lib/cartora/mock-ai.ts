/** SIMULATED ASSISTANT — deterministic intent matching over local data. No LLM or RAG pipeline. */
import type { Block, ChatMessage, ListItem, Merchant, Product, Receipt, ShoppingList } from "./types";
import { datePreset, productStats, restockSuggestions, sumSpend, total, byMerchant, type ProductStat } from "./analytics";
import { money, norm, round2, uid, fmtDate } from "./format";

export interface AiData { receipts: Receipt[]; products: Product[]; merchants: Merchant[]; dietary: string[] }

const isDairy = (p: Product) => p.tags?.includes("dairy") || (p.category === "Dairy" && !p.tags?.includes("protein")) || ["p_milk", "p_cheddar", "p_butter", "p_yogurt", "p_paneer", "p_ghee"].includes(p.id);

export interface ListOpts { budget?: number; noDairy?: boolean; protein?: boolean; merchantId?: string; lastMonth?: boolean; groceryOnly?: boolean }

export function generateList(d: AiData, o: ListOpts, name?: string): ShoppingList {
  const range = o.lastMonth ? datePreset("last_month") ?? undefined : undefined;
  let stats: ProductStat[] = productStats(d.receipts, d.products, range, o.merchantId ? { merchantId: o.merchantId } : {});
  const food = ["Groceries", "Produce", "Dairy", "Meat", "Beverages", "Household", "Personal care"];
  stats = stats.filter((s) => food.includes(s.product.category) || o.merchantId);
  if (o.groceryOnly) stats = stats.filter((s) => ["Groceries", "Produce", "Dairy", "Meat", "Beverages"].includes(s.product.category));
  if (o.noDairy) stats = stats.filter((s) => !isDairy(s.product));
  if (o.protein) stats = [...stats].sort((a, b) => Number(!!b.product.tags?.includes("protein")) - Number(!!a.product.tags?.includes("protein")) || b.occasions - a.occasions);
  const items: ListItem[] = [];
  let sum = 0;
  for (const s of stats) {
    if (items.length >= 12) break;
    if (o.budget && sum + s.last > o.budget) continue;
    sum += s.last;
    const m = d.merchants.find((x) => x.id === s.preferredMerchantId);
    items.push({ id: uid("i"), productId: s.product.id, name: s.product.name, qty: 1, price: s.last, merchant: m?.name, category: s.product.category, checked: false });
  }
  const mName = o.merchantId ? d.merchants.find((m) => m.id === o.merchantId)?.name : undefined;
  return { id: uid("l"), name: name ?? (mName ? `${mName} list` : o.protein ? "High-protein groceries" : "My usual list"), source: "ai", status: "active", items, createdAt: new Date().toISOString(), ...(o.budget ? { budget: o.budget } : {}) };
}

export const listTotal = (l: ShoppingList) => round2(l.items.reduce((s, i) => s + i.qty * i.price, 0));

function fitBudget(l: ShoppingList, budget: number): ShoppingList {
  const items = [...l.items];
  while (items.length && items.reduce((s, i) => s + i.qty * i.price, 0) > budget) {
    // drop most expensive line first
    let mx = 0; items.forEach((it, i) => { if (it.qty * it.price > items[mx]!.qty * items[mx]!.price) mx = i; });
    items.splice(mx, 1);
  }
  return { ...l, items, budget };
}

const findMerchant = (text: string, d: AiData) => d.merchants.find((m) => norm(text).includes(norm(m.name)) || (norm(m.name).split(" ")[0]!.length > 3 && norm(text).includes(norm(m.name).split(" ")[0]!)));
const findProduct = (word: string, d: AiData) => { const w = norm(word).replace(/s$/, ""); return w ? d.products.find((p) => norm(p.name).includes(w)) : undefined; };

const listSummary = (l: ShoppingList) => `Estimated subtotal ${money(listTotal(l))}${l.budget ? `, leaving ${money(l.budget - listTotal(l))} before tax` : ""}. Prices are historical, from your receipts — not current store prices.`;

export function respond(text: string, d: AiData, lastList?: ShoppingList): ChatMessage {
  const t = text.toLowerCase();
  const msg = (text: string, blocks?: Block[], followUps?: string[]): ChatMessage => ({ id: uid("c"), role: "assistant", text, ...(blocks ? { blocks } : {}), ...(followUps ? { followUps } : {}) });
  const budgetMatch = t.match(/\$\s?(\d+(?:\.\d+)?)/) ?? t.match(/(?:under|to|budget of)\s+(\d+)/);
  const budget = budgetMatch ? Number(budgetMatch[1]) : undefined;
  const stats = productStats(d.receipts, d.products);

  // --- modify existing list ---
  if (lastList && /(remove|add|reduce|without|exclude|swap|drop|cheaper|budget)/.test(t) && !/create|make|generate|new list/.test(t)) {
    let l: ShoppingList = { ...lastList, id: uid("l"), items: lastList.items.map((i) => ({ ...i })) };
    const notes: string[] = [];
    if (/dairy/.test(t) && /(remove|without|no |exclude|drop)/.test(t)) {
      const before = l.items.length;
      l.items = l.items.filter((i) => { const p = d.products.find((x) => x.id === i.productId); return !(p && isDairy(p)); });
      notes.push(`removed ${before - l.items.length} dairy item${before - l.items.length === 1 ? "" : "s"}`);
    }
    for (const m of t.matchAll(/remove ([a-z ,]+?)(?: and | from|,|$|\.)/g)) {
      const w = m[1]!.trim(); if (/dairy/.test(w)) continue;
      const before = l.items.length;
      l.items = l.items.filter((i) => !norm(i.name).includes(w.replace(/s$/, "")));
      if (before !== l.items.length) notes.push(`removed ${w}`);
    }
    for (const m of t.matchAll(/add ([a-z ]+?)(?: and | to|,|$|\.)/g)) {
      const w = m[1]!.trim();
      const p = findProduct(w, d);
      const st = p ? stats.find((s) => s.product.id === p.id) : undefined;
      l.items.push({ id: uid("i"), productId: p?.id, name: p?.name ?? w.replace(/^\w/, (c) => c.toUpperCase()), qty: 1, price: st?.last ?? 0, merchant: st ? d.merchants.find((x) => x.id === st.preferredMerchantId)?.name : undefined, category: p?.category ?? "Other", checked: false });
      notes.push(`added ${p?.name ?? w}${st ? "" : " (no price history)"}`);
    }
    if (budget) { l = fitBudget(l, budget); notes.push(`fit it to ${money(budget)}`); }
    if (!notes.length) return msg("I couldn't tell what to change. Try “remove bread”, “add bananas”, or “reduce to $50”. This prototype uses simulated, rule-based responses.", undefined, ["Remove dairy", "Reduce this shopping list to $50", "Add bananas and remove bread"]);
    return msg(`Done — I ${notes.join(", ")}. ${listSummary(l)}`, [{ type: "list", list: l }], ["Save this list", "Reduce this shopping list to $50"]);
  }

  if (/^save/.test(t) && lastList) return msg("__SAVE__");

  // --- create list ---
  if (/(list|shopping)/.test(t) && /(create|make|generate|build|usual|new)/.test(t)) {
    const m = findMerchant(t, d);
    const local = /local grocery/.test(t) ? d.merchants.find((x) => x.id === "m_green") ?? d.merchants.find((x) => x.kind === "Grocery") : undefined;
    const o: ListOpts = { ...(budget ? { budget } : {}), noDairy: /(no|without|exclud\w*|free).{0,12}dairy|dairy[- ]free/.test(t) || d.dietary.includes("Dairy-free"), protein: /protein/.test(t), lastMonth: /last month/.test(t), groceryOnly: /grocer/.test(t), ...((m ?? local) ? { merchantId: (m ?? local)!.id } : {}) };
    const l = generateList(d, o);
    if (!l.items.length) return msg("I couldn't find enough purchase history to build that list yet. Scan a few receipts first.");
    const bits = [o.merchantId && `from your ${d.merchants.find((x) => x.id === o.merchantId)?.name} history`, o.noDairy && "without dairy", o.protein && "prioritising protein", o.lastMonth && "using last month's purchases", budget && `under ${money(budget)}`].filter(Boolean);
    return msg(`Here's a list based on your usual purchases${bits.length ? " " + bits.join(", ") : ""}. ${listSummary(l)}`, [{ type: "list", list: l }], ["Remove dairy and reduce the budget to $75", "Add bananas and remove bread", "Save this list"]);
  }

  // --- spending ---
  if (/(spend|spent|spending)/.test(t) && !/compare/.test(t)) {
    const key = /last month/.test(t) ? "last_month" : /last week/.test(t) ? "last_week" : /this week/.test(t) ? "this_week" : /year/.test(t) ? "this_year" : "this_month";
    const r = datePreset(key)!;
    const label = key.replace("_", " ");
    const s = sumSpend(d.receipts, r);
    const count = d.receipts.filter((x) => new Date(x.date).getTime() >= r.start && new Date(x.date).getTime() < r.end).length;
    const top = byMerchant(d.receipts, d.merchants, r).slice(0, 5);
    return msg(`You spent ${money(s)} ${label} across ${count} receipts.`, [
      { type: "stats", items: [{ label: "Total", value: money(s) }, { label: "Receipts", value: String(count) }, { label: "Top merchant", value: top[0]?.name ?? "—", sub: top[0] ? money(top[0].value) : undefined }] },
      { type: "bars", title: "By merchant", data: top.map((x) => ({ label: x.name, value: x.value })) },
    ], ["Compare spending across my two most frequently visited merchants", "What are my most frequently purchased products?"]);
  }

  if (/(frequent|most often|buy the most|top products)/.test(t)) {
    const top = stats.slice(0, 6);
    return msg(`Your most frequently purchased products, by distinct purchase occasions:`, [{ type: "products", ids: top.map((s) => s.product.id) }], ["Create my usual shopping list", "What should I consider restocking?"]);
  }

  if (/receipt/.test(t) && /(show|find|list)/.test(t)) {
    const key = /yesterday/.test(t) ? "yesterday" : /last month/.test(t) ? "last_month" : /this week/.test(t) ? "this_week" : "last_week";
    const r = datePreset(key)!;
    const m = findMerchant(t, d);
    const rs = d.receipts.filter((x) => new Date(x.date).getTime() >= r.start && new Date(x.date).getTime() < r.end && (!m || x.merchantId === m.id));
    return msg(rs.length ? `Found ${rs.length} receipt${rs.length === 1 ? "" : "s"} from ${key.replace("_", " ")}${m ? ` at ${m.name}` : ""}, totalling ${money(rs.reduce((s, x) => s + total(x), 0))}.` : "No receipts in that period.", rs.length ? [{ type: "receipts", ids: rs.slice(0, 8).map((x) => x.id) }] : undefined, ["How much did I spend last month?"]);
  }

  if (/compare/.test(t)) {
    const r = datePreset("last_90")!;
    const top = byMerchant(d.receipts, d.merchants, r).sort((a, b) => b.visits - a.visits).slice(0, 2);
    if (top.length < 2) return msg("Not enough merchants to compare yet.");
    const [a, b] = [top[0]!, top[1]!];
    return msg(`Over the last 90 days, your two most visited merchants were ${a.name} and ${b.name}.`, [
      { type: "stats", items: [{ label: a.name, value: money(a.value), sub: `${a.visits} visits · avg ${money(a.avg)}` }, { label: b.name, value: money(b.value), sub: `${b.visits} visits · avg ${money(b.avg)}` }] },
      { type: "bars", title: "Total spending (90 days)", data: [{ label: a.name, value: a.value }, { label: b.name, value: b.value }] },
    ], [`Create a shopping list for ${a.name}`]);
  }

  const lastBuy = t.match(/last (?:buy|bought|purchase[d]?) (.+?)\??$/);
  if (lastBuy) {
    const p = findProduct(lastBuy[1]!, d);
    const s = p && stats.find((x) => x.product.id === p.id);
    if (!s) return msg(`I don't see "${lastBuy[1]}" in your receipts.`);
    const rec = s.history[s.history.length - 1]!;
    return msg(`You last bought ${s.product.name} on ${fmtDate(s.lastDate, { weekday: "long", month: "long", day: "numeric" })} at ${d.merchants.find((m) => m.id === rec.merchantId)?.name} for ${money(s.last)} (historical price). You usually buy it every ~${s.interval ?? "?"} days.`, [{ type: "receipts", ids: [rec.receiptId] }, { type: "products", ids: [s.product.id] }], ["What should I consider restocking?"]);
  }

  if (/restock|running low|run out/.test(t)) {
    const rs = restockSuggestions(stats).slice(0, 6);
    if (!rs.length) return msg("Nothing looks overdue right now based on your purchase intervals.");
    return msg(`Based on how often you buy them, these look due:\n` + rs.map((x) => `• ${x.s.product.name} — usually every ${x.s.interval} days, last bought ${x.since} days ago`).join("\n"), [{ type: "products", ids: rs.map((x) => x.s.product.id) }], ["Create my usual shopping list"]);
  }

  if (/price/.test(t)) {
    const up = [...stats].filter((s) => s.occasions >= 3).sort((a, b) => b.change - a.change).slice(0, 3);
    return msg(`Historical prices that rose the most in your receipts: ${up.map((s) => `${s.product.name} (${(s.change * 100).toFixed(0)}%)`).join(", ")}. These are past prices you paid, not current store prices.`, [{ type: "products", ids: up.map((s) => s.product.id) }]);
  }

  return msg("I'm a simulated assistant in this prototype, so I can only answer certain kinds of questions. Try one of these:", [{ type: "notice", text: "No real AI model is connected. Responses are generated by local rules over your saved receipts." }], ["Create my usual shopping list", "How much did I spend this month?", "When did I last buy eggs?"]);
}

export const PROMPT_GROUPS: { title: string; prompts: string[] }[] = [
  { title: "Shopping lists", prompts: ["Create my usual shopping list", "Create a grocery shopping list under $75 excluding dairy", "Make a high-protein grocery list", "Create a shopping list for my local grocery store", "Create a list from products I bought last month"] },
  { title: "Spending insights", prompts: ["How much did I spend this month?", "How much did I spend last month?"] },
  { title: "Purchase history", prompts: ["Show my receipts from last week", "When did I last buy eggs?", "What should I consider restocking?"] },
  { title: "Product prices", prompts: ["Which product prices went up?", "What are my most frequently purchased products?"] },
  { title: "Merchant comparisons", prompts: ["Compare spending across my two most frequently visited merchants"] },
];
