"use client";

import { ProductThumb } from "@/components/commerce/ProductThumb";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  createAddressAction,
  placeOrderAction,
  verifyRazorpayPaymentAction,
} from "@/app/commerce/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { formatInr } from "@/lib/format";
import { openRazorpayCheckout } from "@/lib/razorpay";
import type { Address, Cart, SafeUser } from "@/lib/types";

type CheckoutViewProps = {
  user: SafeUser;
  cart: Cart;
  addresses: Address[];
};

export function CheckoutView({ user, cart, addresses }: CheckoutViewProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState(
    addresses.find((address) => address.isDefault)?.id ??
      addresses[0]?.id ??
      "",
  );
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "RAZORPAY">("COD");
  const [showNewAddress, setShowNewAddress] = useState(addresses.length === 0);

  function handlePlaceOrder() {
    setError(null);

    if (!selectedAddressId) {
      setError("Please select or add a shipping address.");
      return;
    }

    startTransition(async () => {
      const result = await placeOrderAction({
        addressId: selectedAddressId,
        paymentMethod,
      });

      if (!result.ok || !result.data) {
        setError(result.error);
        return;
      }

      if (paymentMethod === "COD") {
        router.push(`/orders/${result.data.id}/confirmation`);
        router.refresh();
        return;
      }

      const checkout = result.data.razorpay;
      if (!checkout) {
        setError("Unable to start online payment. Please try again.");
        return;
      }

      try {
        await openRazorpayCheckout({
          key: checkout.keyId,
          amount: checkout.amount,
          currency: checkout.currency,
          name: "Shramasa",
          description: `Order #${result.data.id.slice(-8).toUpperCase()}`,
          order_id: checkout.orderId,
          prefill: {
            name: user.name,
            email: user.email,
            contact: user.phone ?? undefined,
          },
          theme: { color: "#19352A" },
          handler: async (response) => {
            const verified = await verifyRazorpayPaymentAction({
              orderId: result.data!.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });

            if (!verified.ok || !verified.data) {
              setError(
                verified.error ??
                  "Payment received but verification failed. Contact support with your order id.",
              );
              router.refresh();
              return;
            }

            router.push(`/orders/${verified.data.id}/confirmation`);
            router.refresh();
          },
          modal: {
            ondismiss: () => {
              setError(
                "Payment window closed. Your order is awaiting payment — open My Orders to complete it, or place a new order.",
              );
              router.refresh();
            },
          },
        });
      } catch {
        setError("Unable to open Razorpay Checkout. Please try again.");
      }
    });
  }

  function handleCreateAddress(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await createAddressAction({
        fullName: String(formData.get("fullName") ?? "").trim(),
        phone: String(formData.get("phone") ?? "").trim(),
        addressLine1: String(formData.get("addressLine1") ?? "").trim(),
        addressLine2:
          String(formData.get("addressLine2") ?? "").trim() || undefined,
        city: String(formData.get("city") ?? "").trim(),
        state: String(formData.get("state") ?? "").trim(),
        pincode: String(formData.get("pincode") ?? "").trim(),
        isDefault: addresses.length === 0,
      });

      if (!result.ok || !result.data) {
        setError(result.error);
        return;
      }

      setSelectedAddressId(result.data.id);
      setShowNewAddress(false);
      router.refresh();
    });
  }

  return (
    <main className="px-5 py-8 sm:px-8 sm:py-12 lg:px-10">
      <div className="mx-auto max-w-[80rem]">
        <h1 className="type-h2">Checkout</h1>

        {error ? (
          <p className="mt-6 text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        <div className="mt-6 grid items-start gap-6 lg:mt-8 lg:gap-12 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="space-y-5">
            <p className="rounded-2xl bg-honey px-5 py-4 text-[0.95rem] leading-6">
              Ordering as <span className="font-medium">{user.name}</span>
              <span className="block text-sm break-words text-foreground/75">
                {[user.email, user.phone].filter(Boolean).join(", ")}
              </span>
            </p>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <h2 className="type-h4">Delivery address</h2>
                {addresses.length > 0 ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowNewAddress((value) => !value)}
                  >
                    {showNewAddress ? "Use saved address" : "Add new"}
                  </Button>
                ) : null}
              </CardHeader>
              <CardContent className="space-y-6">
                {!showNewAddress && addresses.length > 0 ? (
                  <RadioGroup
                    value={selectedAddressId}
                    onValueChange={(value) => setSelectedAddressId(value ?? "")}
                    className="gap-3"
                  >
                    {addresses.map((address) => (
                      <Label
                        key={address.id}
                        htmlFor={`address-${address.id}`}
                        className="items-start rounded-xl border border-border p-4 has-data-checked:border-primary has-data-checked:bg-honey"
                      >
                        <RadioGroupItem
                          id={`address-${address.id}`}
                          value={address.id}
                        />
                        <span>
                          <span className="block font-medium">
                            {address.fullName}
                            {address.isDefault ? (
                              <span className="ml-2 text-xs font-normal text-muted-foreground">
                                Default
                              </span>
                            ) : null}
                          </span>
                          <span className="mt-1 block text-sm font-normal text-muted-foreground">
                            {address.addressLine1}
                            {address.addressLine2
                              ? `, ${address.addressLine2}`
                              : ""}
                            , {address.city}, {address.state} {address.pincode}
                          </span>
                          <span className="mt-1 block text-sm font-normal text-muted-foreground">
                            {address.phone}
                          </span>
                        </span>
                      </Label>
                    ))}
                  </RadioGroup>
                ) : (
                  <form
                    action={handleCreateAddress}
                    className="grid gap-5 sm:grid-cols-2"
                  >
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="full-name">Full Name</Label>
                      <Input
                        id="full-name"
                        autoComplete="name"
                        name="fullName"
                        required
                        defaultValue={user.name}
                        className="h-12 rounded-xl bg-background px-4"
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        autoComplete="tel"
                        name="phone"
                        required
                        defaultValue={user.phone ?? ""}
                        className="h-12 rounded-xl bg-background px-4"
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="address-line-1">Address Line 1</Label>
                      <Input
                        id="address-line-1"
                        autoComplete="address-line1"
                        name="addressLine1"
                        required
                        className="h-12 rounded-xl bg-background px-4"
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="address-line-2">Address Line 2</Label>
                      <Input
                        id="address-line-2"
                        autoComplete="address-line2"
                        name="addressLine2"
                        className="h-12 rounded-xl bg-background px-4"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        autoComplete="address-level2"
                        name="city"
                        required
                        className="h-12 rounded-xl bg-background px-4"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State</Label>
                      <Input
                        id="state"
                        autoComplete="address-level1"
                        name="state"
                        required
                        className="h-12 rounded-xl bg-background px-4"
                      />
                    </div>
                    <div className="space-y-2 sm:max-w-xs">
                      <Label htmlFor="pincode">Pincode</Label>
                      <Input
                        id="pincode"
                        autoComplete="postal-code"
                        name="pincode"
                        required
                        inputMode="numeric"
                        pattern="\d{6}"
                        className="h-12 rounded-xl bg-background px-4"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Button
                        type="submit"
                        size="lg"
                        className="h-12 px-7 text-base"
                        disabled={pending}
                      >
                        {pending ? "Saving..." : "Save address"}
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="type-h4">Payment</h2>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={paymentMethod}
                  onValueChange={(value) =>
                    setPaymentMethod((value as "COD" | "RAZORPAY") ?? "COD")
                  }
                  className="gap-3"
                >
                  <Label
                    htmlFor="payment-cod"
                    className="rounded-xl border border-border p-4 has-data-checked:border-primary has-data-checked:bg-honey"
                  >
                    <RadioGroupItem id="payment-cod" value="COD" />
                    Cash on delivery
                  </Label>
                  <Label
                    htmlFor="payment-razorpay"
                    className="rounded-xl border border-border p-4 has-data-checked:border-primary has-data-checked:bg-honey"
                  >
                    <RadioGroupItem id="payment-razorpay" value="RAZORPAY" />
                    <span>
                      <span className="block">Pay online</span>
                      <span className="mt-1 block text-xs font-normal text-muted-foreground">
                        UPI, cards and net banking with Razorpay
                      </span>
                    </span>
                  </Label>
                </RadioGroup>
              </CardContent>
            </Card>
          </div>

          <aside className="lg:sticky lg:top-24" aria-label="Order summary">
            <Card>
              <CardHeader>
                <h2 className="type-h4">Your order</h2>
              </CardHeader>

              <CardContent className="space-y-6">
                <div className="space-y-4">
                  {cart.items.map((item) => {
                    return (
                      <div
                        key={item.id}
                        className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3"
                      >
                        <div>
                          <ProductThumb
                            slug={item.product.slug}
                            alt={
                              item.product.images[0]?.altText ??
                              item.product.name
                            }
                            sizes="56px"
                            className="w-14"
                          />
                        </div>
                        <div>
                          <h3 className="text-sm font-medium">
                            {item.product.name}
                          </h3>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Qty {item.quantity}
                          </p>
                        </div>
                        <span className="text-sm font-medium">
                          {formatInr(item.lineTotal)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatInr(cart.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Delivery</span>
                    <span>Free</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Total</span>
                    <span className="text-xl font-semibold">
                      {formatInr(cart.total)}
                    </span>
                  </div>
                </div>
              </CardContent>

              <CardFooter>
                <Button
                  type="button"
                  size="lg"
                  className="h-13 w-full text-base"
                  disabled={pending || cart.items.length === 0}
                  onClick={handlePlaceOrder}
                >
                  {pending
                    ? paymentMethod === "RAZORPAY"
                      ? "Opening payment..."
                      : "Placing order..."
                    : paymentMethod === "RAZORPAY"
                      ? "Pay securely"
                      : "Place order"}
                </Button>
              </CardFooter>
            </Card>

            <p className="mt-4 px-2 text-sm leading-6 text-foreground/75">
              Unopened products can be returned within 7 days of delivery.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
