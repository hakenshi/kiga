import { expect, test } from "bun:test";
import {
  createWebhookEvent,
  deleteWebhookEvent,
  findWebhookEvent,
  updateWebhookEvent,
} from "@/repositories/billing/webhook-events";

test("o mesmo evento não pode ser registrado duas vezes", async () => {
  const event = {
    _id: crypto.randomUUID(),
    event: "subscription.completed",
    proccesedAt: new Date("2030-01-01"),
  };
  await createWebhookEvent(event);
  await expect(createWebhookEvent(event)).rejects.toMatchObject({
    code: 11000,
  });

  const proccesedAt = new Date("2030-01-02");
  await updateWebhookEvent({ ...event, proccesedAt });
  expect((await findWebhookEvent(event._id))?.proccesedAt).toEqual(proccesedAt);
  await deleteWebhookEvent(event._id);
  expect(await findWebhookEvent(event._id)).toBeNull();
});
