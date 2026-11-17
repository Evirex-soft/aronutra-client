"use client"

import { useState, useEffect } from "react"
import {
  MapPin,
  CreditCard,
  Building,
  Banknote,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  Minus,
  Plus
} from "lucide-react"
import { openRazorpay } from "@/utils/razorpay"
import { toast } from "react-toastify"
import { z } from "zod"
import { useRouter } from "next/navigation"
import { SavedCheckout } from "@/types/checkout"
import { STORAGE_KEYS } from "@/constants/storage";
import { useCart } from "@/app/contexts/CartContext";
import { useSession } from "next-auth/react";
import { addressSchema } from "@/utils/validations";
import SafeImage from "@/components/SafeImage";
import { getLocalProductFallback } from "@/utils/productImage";
import { trackEvent, itemsPayload } from "@/lib/metaPixel";

type PaymentMethod = "upi" | "card" | "netbanking" | "cod" | "razorpay"

type Errors = Partial<Record<keyof typeof addressSchema.shape, string>>

export default function CheckoutAddressPage() {
  const { data: session } = useSession();
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>("razorpay")
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    streetAddress: "",
    city: "",
    state: "",
    pincode: ""
  })
  const [errors, setErrors] = useState<Errors>({})
  const [isLoading, setIsLoading] = useState(false);
  const { clearCart, updateQuantity } = useCart();
  const [checkoutData, setCheckoutData] = useState<SavedCheckout | null>(null)
  const router = useRouter()

  useEffect(() => {
    const savedItem = localStorage.getItem(STORAGE_KEYS.CHECKOUT)
    if (savedItem) {
      const parsed = JSON.parse(savedItem);
      setCheckoutData(parsed);
      // Meta Pixel: InitiateCheckout when the checkout page opens with items
      if (parsed?.cart?.length) {
        trackEvent("InitiateCheckout", itemsPayload(parsed.cart, parsed.totals?.finalTotal));
      }
    }
  }, []);

  useEffect(() => {
    const savedAddress = localStorage.getItem(STORAGE_KEYS.SHIPPING_ADDRESS);
    const lastUsedAddress = localStorage.getItem(STORAGE_KEYS.LAST_USED_ADDRESS);

    if (savedAddress) {
      setFormData(JSON.parse(savedAddress))
      localStorage.removeItem(STORAGE_KEYS.SHIPPING_ADDRESS)
    } else if (lastUsedAddress) {
      setFormData(JSON.parse(lastUsedAddress))
    }
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: "" }))
  }

  const handleCheckoutQtyChange = (
    targetId: string | undefined,
    targetVariantId: string | undefined,
    delta: number
  ) => {
    if (!checkoutData || !targetId) return;

    const updatedCart = checkoutData.cart.map((item) => {
      const isMatch = targetVariantId
        ? item._id === targetId && item.selectedVariantId === targetVariantId
        : item._id === targetId;
      if (!isMatch) return item;

      const maxStock = item.stockQuantity > 0 ? item.stockQuantity : Infinity;
      const nextQty = Math.min(maxStock, Math.max(1, item.quantity + delta));

      if (delta > 0 && item.stockQuantity > 0 && item.quantity >= item.stockQuantity) {
        toast.error(`Only ${item.stockQuantity} units available.`);
      }

      return { ...item, quantity: nextQty };
    });

    const originalTotal = updatedCart.reduce((sum, item) => sum + item.mrp * item.quantity, 0);
    const cartTotal = updatedCart.reduce((sum, item) => sum + item.sellingPrice * item.quantity, 0);
    const discount = originalTotal - cartTotal;

    const coupon = checkoutData.appliedCoupon as {
      type?: string;
      value?: number;
      minOrder?: number;
      maxDiscount?: number;
      discount?: number;
    } | null;

    let couponDiscount = 0;
    if (coupon) {
      const minOrder = coupon.minOrder ?? 0;
      if (cartTotal >= minOrder) {
        if (coupon.type === "FIXED_AMOUNT" && typeof coupon.value === "number") {
          couponDiscount = coupon.value;
        } else if (coupon.type === "PERCENTAGE" && typeof coupon.value === "number") {
          const raw = (cartTotal * coupon.value) / 100;
          couponDiscount = coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
        } else if (typeof coupon.discount === "number") {
          couponDiscount = coupon.discount;
        }
      }
    }

    const netTotal = cartTotal - couponDiscount;
    const shippingFee = updatedCart.length === 0 ? 0 : netTotal < 500 ? 50 : 0;
    const finalTotal = Math.max(0, netTotal + shippingFee);

    const updatedCheckout: SavedCheckout = {
      ...checkoutData,
      cart: updatedCart,
      totals: {
        originalTotal,
        cartTotal,
        discount,
        couponDiscount,
        shippingFee,
        finalTotal,
      },
    };

    setCheckoutData(updatedCheckout);
    localStorage.setItem(STORAGE_KEYS.CHECKOUT, JSON.stringify(updatedCheckout));

    const updatedItem = updatedCart.find((item) =>
      targetVariantId
        ? item._id === targetId && item.selectedVariantId === targetVariantId
        : item._id === targetId
    );
    if (updatedItem) {
      updateQuantity(targetId, updatedItem.quantity);
    }
  };

  const handleProceed = async () => {
    const validation = addressSchema.safeParse(formData)
    if (!validation.success) {
      const newErrors: Errors = {}
      validation.error.issues.forEach((err) => {
        const field = err.path[0] as keyof typeof addressSchema.shape
        newErrors[field] = err.message
      })
      setErrors(newErrors)
      return
    }

    const user = session?.user as { id?: string; email?: string } | undefined

    if (!user?.id || !user?.email) {
      toast.info("Please sign in to complete your purchase")

      // Save their progress so they don't have to re-type the address
      localStorage.setItem(STORAGE_KEYS.SHIPPING_ADDRESS, JSON.stringify(formData))

      const returnPath = encodeURIComponent("/cart-checkout-address");
      // Redirect to login with a callback return to this page
      router.push(`/login?callbackUrl=${returnPath}`)
      return
    }

    if (!checkoutData) return;

    setIsLoading(true);

    try {
      // if (selectedPayment === "cod") {

      //   const response = await fetch("/api/orders", {
      //     method: "POST",
      //     headers: { "Content-Type": "application/json" },
      //     body: JSON.stringify({
      //       items: checkoutData.cart,
      //       shippingAddress: formData,
      //       totals: checkoutData.totals,
      //       appliedCoupon: checkoutData.appliedCoupon,
      //       paymentMethod: "COD",
      //       paymentStatus: "PENDING",
      //       orderStatus: "PLACED",
      //       userId: user.id,
      //       userEmail: user.email,
      //     }),
      //   });

      //   const result = await response.json();

      //   if (response.ok) {
      //     toast.success("Order placed successfully!");
      //     clearCart(); 


      //     localStorage.removeItem(STORAGE_KEYS.CHECKOUT);
      //     localStorage.removeItem(STORAGE_KEYS.SHIPPING_ADDRESS);

      //     router.push(`/order-confirmation/${result.orderId}`); 
      //   } else {
      //     throw new Error(result.message || "Failed to place order");
      //   }
      // } 

      if (selectedPayment === "razorpay") {

        await openRazorpay(
          checkoutData!,
          formData,
          session?.user,
          router,
          clearCart
        );
        setIsLoading(false);
      }
    } catch (error: any) {
      toast.error(error.message || "An error occurred while processing your order. Please try again.");
    } finally {
      setIsLoading(false);
    };
  };

  const paymentMethods = [
    {
      id: "razorpay" as PaymentMethod,
      name: "Razorpay Secure",
      icon: Building,
      description: "Cards, UPI, Netbanking"
    },
    // {
    //   id: "cod" as PaymentMethod,
    //   name: "Cash on Delivery",
    //   icon: Banknote,
    //   description: "Pay at your doorstep"
    // }
  ]

  return (
    <div className="min-h-screen bg-[#052c22] pt-32 pb-24 px-6 lg:px-20 selection:bg-[#d4af37] selection:text-[#052c22]">
      <div className="max-w-[1400px] mx-auto">

        {/* Header */}
        <header className="mb-16">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-[1px] bg-[#d4af37]"></div>
            <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#d4af37]">
              Checkout Process
            </span>
          </div>
          <h1 className="text-5xl font-medium text-[#FDFCF8]">Shipping & Payment</h1>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">

          {/* Left: Shipping Form */}
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white/5 rounded-[32px] border border-white/10 p-8 backdrop-blur-sm">
              <div className="flex items-center gap-4 mb-10">
                <MapPin className="text-[#d4af37]" size={24} />
                <h2 className="text-xl font-serif text-[#FDFCF8]">Delivery Details</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                {[
                  { label: "Full Name", field: "fullName", autoComplete: "name", placeholder: "e.g. John Doe", col: "md:col-span-2" },
                  { label: "Phone Number", field: "phone", autoComplete: "tel", placeholder: "10-digit mobile number" },
                  { label: "Email Address", field: "email", autoComplete: "email", placeholder: "john.doe@example.com" },
                  { label: "Street Address", field: "streetAddress", autoComplete: "street-address", placeholder: "House no, Building, Area", col: "md:col-span-2" },
                  { label: "City", field: "city", autoComplete: "address-level2", placeholder: "City" },
                  { label: "State", field: "state", autoComplete: "address-level1", placeholder: "State" },
                  { label: "Pincode", field: "pincode", autoComplete: "postal-code", placeholder: "6-digit code", col: "md:col-span-2" },
                ].map((input) => (
                  <div key={input.field} className={input.col || ""}>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-2">
                      {input.label}
                    </label>
                    <input
                      autoComplete={input.autoComplete}
                      type="text"
                      placeholder={input.placeholder}
                      value={(formData as any)[input.field]}
                      onChange={(e) => handleInputChange(input.field, e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-[#FDFCF8] placeholder:text-white/20 focus:border-[#d4af37]/50 focus:outline-none transition-all"
                    />
                    {(errors as any)[input.field] && (
                      <p className="text-red-400 text-[10px] mt-2 font-bold uppercase tracking-tighter italic">
                        {(errors as any)[input.field]}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-6 px-4">
              <div className="flex items-center gap-2 text-white/30 text-[10px] font-bold uppercase tracking-[0.2em]">
                <ShieldCheck size={14} className="text-[#d4af37]" /> SSL Encrypted
              </div>
              <div className="flex items-center gap-2 text-white/30 text-[10px] font-bold uppercase tracking-[0.2em]">
                <ShieldCheck size={14} className="text-[#d4af37]" /> Secure Gateway
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary & Payment */}
          <div className="lg:col-span-4 space-y-8">

            {/* Order Items Summary */}
            <div className="bg-white rounded-[32px] p-8 shadow-2xl text-[#052c22]">
              <div className="flex items-center gap-2 mb-8">
                <ShoppingBag size={18} className="text-stone-400" />
                <h2 className="text-xs font-black uppercase tracking-[0.3em] text-stone-400">
                  Your Selection
                </h2>
              </div>

              {checkoutData ? (
                <div className="space-y-6">
                  {/* Product List */}
                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {checkoutData.cart.map((product) => (
                      <div key={`${product._id}-${product.selectedVariantId || "default"}`} className="flex gap-4 items-start py-2">
                        <div className="relative w-16 h-16 bg-white rounded-xl p-2 border border-stone-100 flex-shrink-0 shadow-sm overflow-hidden">
                          <SafeImage
                            src={product.images?.[0]}
                            fallbackSrc={getLocalProductFallback(product)}
                            alt={product.name}
                            fill
                            sizes="64px"
                            className="object-contain p-1.5"
                          />
                        </div>
                        <div className="flex-grow min-w-0">
                          <h3 className="text-[13px] font-medium text-[#052c22] leading-tight truncate">
                            {product.name}
                          </h3>
                          <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
                            <div className="inline-flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-full px-2 py-0.5">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() => handleCheckoutQtyChange(product._id, product.selectedVariantId, -1)}
                                disabled={product.quantity <= 1}
                                className="w-5 h-5 flex items-center justify-center text-stone-500 hover:text-[#052c22] disabled:opacity-30 cursor-pointer"
                              >
                                <Minus size={11} />
                              </button>
                              <span className="text-[11px] font-bold text-[#052c22] min-w-[14px] text-center">
                                {product.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() => handleCheckoutQtyChange(product._id, product.selectedVariantId, 1)}
                                className="w-5 h-5 flex items-center justify-center text-stone-500 hover:text-[#052c22] cursor-pointer"
                              >
                                <Plus size={11} />
                              </button>
                            </div>

                            {product.selectedWeight && (
                              <span className="text-[9px] font-black text-[#d4af37] uppercase tracking-widest bg-[#d4af37]/5 px-1.5 py-0.5 rounded">
                                {product.selectedWeight}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-[#052c22] mt-1.5">
                            ₹{(product.sellingPrice * product.quantity).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pricing Breakdown */}
                  <div className="pt-6 border-t border-stone-100 space-y-3">
                    {/* MRP Row */}
                    <div className="flex justify-between text-[11px] uppercase tracking-wider text-stone-400 font-medium">
                      <span>Total MRP</span>
                      <span className="line-through">₹{checkoutData.totals.originalTotal.toLocaleString()}</span>
                    </div>

                    {/* Product Discount Row */}
                    <div className="flex justify-between text-[11px] uppercase tracking-wider font-bold text-green-600">
                      <span>Instant Savings</span>
                      <span>-₹{checkoutData.totals.discount.toLocaleString()}</span>
                    </div>

                    {/* Coupon Row */}
                    {checkoutData.appliedCoupon && (
                      <div className="flex justify-between text-[11px] uppercase tracking-wider font-bold text-green-700 bg-green-50 p-2 rounded-lg border border-green-100">
                        <span>Code: {checkoutData.appliedCoupon.code}</span>
                        <span>-₹{checkoutData.totals.couponDiscount.toLocaleString()}</span>
                      </div>
                    )}

                    {/* Delivery Row */}
                    <div className="flex justify-between text-[11px] uppercase tracking-wider font-medium text-stone-500 pt-1">
                      <span>Delivery Charge</span>
                      <span className={checkoutData.totals.shippingFee === 0 ? "text-green-600 font-bold" : "text-[#052c22] font-bold"}>
                        {checkoutData.totals.shippingFee === 0 ? "FREE" : `+ ₹${checkoutData.totals.shippingFee}`}
                      </span>
                    </div>

                    {/* Grand Total */}
                    <div className="pt-4 mt-2 border-t border-[#052c22]/5">
                      <div className="flex justify-between items-end">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400 block mb-1">
                            Total Payable
                          </span>
                          <span className="text-3xl font-medium text-[#052c22]">
                            ₹{checkoutData.totals.finalTotal.toLocaleString()}
                          </span>
                        </div>

                        {/* Tiny savings tag */}
                        <div className="text-right pb-1">
                          <span className="text-[8px] font-black uppercase tracking-widest bg-green-600 text-white px-2 py-1 rounded-full">
                            Saving ₹{(checkoutData.totals.discount + (checkoutData.totals.couponDiscount || 0)).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Small trust note */}
                    <p className="text-[9px] text-center text-stone-400 font-medium uppercase tracking-widest pt-4">
                      Prices include all applicable taxes
                    </p>
                  </div>
                </div>
              ) : (
                <div className="py-20 text-center">
                  <div className="w-12 h-12 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingBag className="text-stone-300" size={20} />
                  </div>
                  <p className="text-stone-400 text-xs uppercase tracking-widest font-bold">Your bag is empty.</p>
                </div>
              )}

              {/* Action Button */}
              <button
                onClick={handleProceed}
                disabled={!checkoutData || isLoading}
                className="w-full mt-10 bg-[#052c22] text-white py-5 rounded-2xl font-bold uppercase tracking-[0.2em] text-[11px] hover:bg-[#0a3d30] transition-all flex items-center justify-center gap-3 shadow-xl active:scale-95 disabled:opacity-50"
              >
                {isLoading ? "Processing..." : "Complete Order"}
                {!isLoading && <ArrowRight size={14} />}
              </button>

              {/* Payment Methods */}
              {/* <div className="pt-8 border-t border-stone-100">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] mb-6 text-stone-400">Payment Method</h3>
                <div className="space-y-3">
                  {paymentMethods.map((method) => {
                    const isSelected = selectedPayment === method.id
                    return (
                      <div
                        key={method.id}
                        onClick={() => setSelectedPayment(method.id)}
                        className={`group relative p-4 rounded-2xl border transition-all cursor-pointer ${isSelected
                          ? "bg-[#f6faf8] border-[#b7d8cb]"
                          : "bg-white border-stone-200 hover:border-[#d4af37]/60 hover:bg-stone-50"
                          }`}
                      >
                        <div className="flex items-center gap-4">
                          <method.icon size={20} className={isSelected ? "text-[#d4af37]" : "text-stone-400"} />
                          <div>
                            <p className={`text-xs font-bold uppercase tracking-widest ${isSelected ? "text-[#0b5d46]" : "text-[#052c22]"}`}>
                              {method.name}
                            </p>
                            <p className={`text-[9px] ${isSelected ? "text-[#0b5d46]/60" : "text-stone-400"}`}>
                              {method.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div> */}

              <p className="text-[9px] text-center text-stone-400 uppercase tracking-[0.2em] mt-6 leading-relaxed">
                By completing this order, you agree to our <br /> Terms of Service and Quality Promise.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}