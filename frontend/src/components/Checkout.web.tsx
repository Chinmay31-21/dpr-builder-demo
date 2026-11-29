import { useEffect } from "react";

export type CheckoutOptions = Record<string, unknown>;
export type CheckoutResult = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
type Props = { options: CheckoutOptions | null; onSuccess: (r: CheckoutResult) => void; onClose: (error?: string) => void };

const SRC = "https://checkout.razorpay.com/v1/checkout.js";

function loadScript(): Promise<void> {
  const w = window as any;
  if (w.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SRC;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load Razorpay"));
    document.body.appendChild(s);
  });
}

export function Checkout({ options, onSuccess, onClose }: Props) {
  useEffect(() => {
    if (!options) return;
    loadScript()
      .then(() => {
        const rzp = new (window as any).Razorpay({ ...options, handler: onSuccess, modal: { ondismiss: () => onClose() } });
        rzp.on("payment.failed", (r: any) => onClose(r?.error?.description || "Payment failed"));
        rzp.open();
      })
      .catch((e) => onClose(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options]);
  return null;
}
