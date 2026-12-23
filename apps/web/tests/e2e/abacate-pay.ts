interface Subscription {
  id: string;
  checkoutId: string;
  status: string;
}

async function request<T>(route: string, init: RequestInit = {}) {
  const response = await fetch(
    `https://api.abacatepay.com/v2/subscriptions/${route}`,
    {
      ...init,
      headers: {
        authorization: `Bearer ${process.env.ABACATEPAY_API_KEY}`,
        "content-type": "application/json",
      },
    },
  );
  const { data, error } = (await response.json()) as {
    data: T;
    error: string | null;
  };
  if (error) throw new Error(`AbacatePay: ${error}`);
  return data;
}

export async function findSubscription(checkoutId: string) {
  const subscriptions = await request<Subscription[]>("list?limit=20");
  return subscriptions.find(
    (subscription) => subscription.checkoutId === checkoutId,
  );
}

export function cancelSubscription(id: string) {
  return request("cancel", { method: "POST", body: JSON.stringify({ id }) });
}
