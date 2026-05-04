import { createHmac } from "crypto";
import { readJsonFile } from "@/server/json-db";
import { writeJsonAtomic } from "@/server/json-db";
import { dataPath } from "@/server/paths";
import type { DailyAttendanceEntry } from "@/lib/schemas/attendance";

const WEBHOOKS_FILE = dataPath("webhooks.json");
const DELIVERIES_FILE = dataPath("webhook-deliveries.json");

type WebhookConfig = {
  id: string;
  url: string;
  secret: string;
  events: string[];
  enabled: boolean;
};

type WebhooksFile = { webhooks: WebhookConfig[] };

type DeliveryLog = {
  deliveries: Array<{
    at: string;
    event: string;
    webhookId: string;
    ok: boolean;
    status?: number;
    error?: string;
  }>;
};

function taskStats(entry: DailyAttendanceEntry) {
  const byCategory: Record<string, { total: number; done: number }> = {};
  for (const t of entry.tasks) {
    const c = t.category;
    if (!byCategory[c]) byCategory[c] = { total: 0, done: 0 };
    byCategory[c].total += 1;
    if (t.done) byCategory[c].done += 1;
  }
  return {
    total: entry.tasks.length,
    done: entry.tasks.filter((t) => t.done).length,
    byCategory,
  };
}

async function loadWebhooks(): Promise<WebhookConfig[]> {
  const raw = await readJsonFile<WebhooksFile>(WEBHOOKS_FILE, { webhooks: [] });
  return (raw.webhooks ?? []).filter((w) => w.enabled);
}

async function appendDelivery(row: DeliveryLog["deliveries"][0]) {
  const prev = await readJsonFile<DeliveryLog>(DELIVERIES_FILE, { deliveries: [] });
  const deliveries = [...(prev.deliveries ?? []).slice(-200), row];
  await writeJsonAtomic(DELIVERIES_FILE, { deliveries });
}

export async function fireWebhooks(
  event: string,
  entry: DailyAttendanceEntry
): Promise<void> {
  const hooks = await loadWebhooks();
  const payload = {
    event,
    id: entry.id,
    employeeId: entry.employeeId,
    date: entry.date,
    taskStats: taskStats(entry),
    occurredAt: new Date().toISOString(),
  };
  const body = JSON.stringify(payload);
  for (const hook of hooks) {
    if (!hook.events.includes(event) && !hook.events.includes("*")) continue;
    const sig = createHmac("sha256", hook.secret).update(body).digest("hex");
    try {
      const res = await fetch(hook.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Signature": `sha256=${sig}`,
        },
        body,
      });
      await appendDelivery({
        at: new Date().toISOString(),
        event,
        webhookId: hook.id,
        ok: res.ok,
        status: res.status,
      });
    } catch (e) {
      await appendDelivery({
        at: new Date().toISOString(),
        event,
        webhookId: hook.id,
        ok: false,
        error: e instanceof Error ? e.message : "unknown",
      });
    }
  }
}
