import crypto from "node:crypto";

export interface RazorpayOrderCreateResult {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  mode: "live" | "sandbox";
  keyId: string;
}

export function getRazorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
  const isConfigured = Boolean(keyId && keySecret && !keyId.includes("your_key"));
  return {
    keyId: isConfigured ? keyId : "rzp_test_shraart_sandbox",
    keySecret: isConfigured ? keySecret : "shra_art_sandbox_secret",
    isConfigured,
  };
}

export async function createRazorpayOrder(
  amountInINR: number,
  receipt: string
): Promise<RazorpayOrderCreateResult> {
  const amountPaise = Math.max(100, Math.round(amountInINR * 100));
  const config = getRazorpayConfig();

  if (config.isConfigured) {
    const auth = Buffer.from(`${config.keyId}:${config.keySecret}`).toString("base64");
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt,
        payment_capture: 1,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Razorpay API error (${response.status}): ${errText}`);
    }

    const data = (await response.json()) as {
      id: string;
      amount: number;
      currency: string;
      receipt: string;
    };

    return {
      id: data.id,
      amount: data.amount,
      currency: data.currency,
      receipt: data.receipt,
      mode: "live",
      keyId: config.keyId,
    };
  }

  // Local test/sandbox Razorpay order when production keys are not yet supplied
  const sandboxId = `order_shra_${crypto.randomBytes(6).toString("hex")}`;
  return {
    id: sandboxId,
    amount: amountPaise,
    currency: "INR",
    receipt,
    mode: "sandbox",
    keyId: config.keyId,
  };
}

export function signRazorpayPayload(orderId: string, paymentId: string): string {
  const config = getRazorpayConfig();
  return crypto.createHmac("sha256", config.keySecret).update(`${orderId}|${paymentId}`).digest("hex");
}

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const expected = signRazorpayPayload(orderId, paymentId);
  try {
    return crypto.timingSafeEqual(Buffer.from(expected, "utf8"), Buffer.from(signature, "utf8"));
  } catch {
    return false;
  }
}
