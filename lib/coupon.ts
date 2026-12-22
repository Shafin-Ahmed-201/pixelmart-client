// Coupon validation shared by /cart and /checkout — both must show the same
// message and toast for the same code, so the call lives in one place.
import toast from "react-hot-toast";
import { apiPost, errorMessage } from "@/lib/api";

export interface CouponResult {
  valid: boolean;
  message: string;
  discount: number;
}

// Never throws: a failed request comes back as an invalid result, exactly like
// the API answering `valid: false`.
export async function validateCoupon(code: string, subtotal: number): Promise<CouponResult> {
  try {
    const res = await apiPost<CouponResult>("/api/coupons/validate", { code: code.trim(), subtotal });
    if (res.valid) toast.success(`Coupon applied — you save $${res.discount.toFixed(2)}`);
    else toast.error(res.message || "Invalid coupon");
    return res;
  } catch (err) {
    toast.error(errorMessage(err));
    return { valid: false, message: (err as Error).message, discount: 0 };
  }
}
