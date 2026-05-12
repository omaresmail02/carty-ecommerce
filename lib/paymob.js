import crypto from "crypto";

export const getPaymobAuthToken = async () => {
  const res = await fetch("https://accept.paymob.com/api/auth/tokens", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ api_key: process.env.PAYMOB_API_KEY }),
  });
  const data = await res.json();
  return data.token;
};

export const verifyPaymobHmac = (transaction, hmacReceived) => {
  const hmacKeys = [
    "amount_cents",
    "created_at",
    "currency",
    "error_occured",
    "has_parent_transaction",
    "id",
    "integration_id",
    "is_3d_secure",
    "is_auth",
    "is_capture",
    "is_refunded",
    "is_standalone_payment",
    "is_voided",
    "order.id",
    "owner",
    "pending",
    "source_data.pan",
    "source_data.sub_type",
    "source_data.type",
    "success",
  ];

  const hmacString = hmacKeys
    .map((key) => {
      const value = key.split(".").reduce((o, i) => o?.[i], transaction);
      return String(value ?? "");
    })
    .join("");

  const hmacCalculated = crypto
    .createHmac("sha512", process.env.PAYMOB_HMAC_SECRET)
    .update(hmacString)
    .digest("hex");

  return hmacCalculated === hmacReceived;
};
