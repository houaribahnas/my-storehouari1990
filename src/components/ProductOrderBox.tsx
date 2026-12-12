"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  PackageCheck,
  Phone,
  User,
  MapPin,
  Truck,
  ShoppingBag,
} from "lucide-react";
import {
  DELIVERY_COMPANIES,
  WILAYAS_DATA,
  type DeliveryCompany,
  type Municipality,
  type Wilaya,
} from "@/data/deliveryData";

interface ProductOrderBoxProps {
  productId?: string;
  productTitle: string;
  productPrice: number;
  currency?: string;
}

interface SubmittedOrder {
  orderNumber: string;
  fullName: string;
  phone: string;
  wilayaName: string;
  municipality: string;
  deliveryTypeLabel: string;
  companyName: string;
  quantity: number;
  itemsTotal: number;
  deliveryFee: number;
  grandTotal: number;
}

export default function ProductOrderBox({
  productId = "product",
  productTitle,
  productPrice,
  currency = "د.ج",
}: ProductOrderBoxProps) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedWilayaCode, setSelectedWilayaCode] = useState<string>(
    WILAYAS_DATA[0]?.code || "14"
  );
  const [selectedMunicipality, setSelectedMunicipality] = useState<string>(
    WILAYAS_DATA[0]?.municipalities[0]?.name || ""
  );
  const [deliveryType, setDeliveryType] = useState<"home" | "office">("home");
  const [companyId, setCompanyId] = useState<string>(
    DELIVERY_COMPANIES[0]?.id || "yalidine"
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submittedOrder, setSubmittedOrder] = useState<SubmittedOrder | null>(
    null
  );

  const selectedWilaya = useMemo<Wilaya | undefined>(() => {
    return (
      WILAYAS_DATA.find((w: Wilaya) => w.code === selectedWilayaCode) ||
      WILAYAS_DATA[0]
    );
  }, [selectedWilayaCode]);

  const selectedCompany = useMemo<DeliveryCompany | undefined>(() => {
    return (
      DELIVERY_COMPANIES.find((c: DeliveryCompany) => c.id === companyId) ||
      DELIVERY_COMPANIES[0]
    );
  }, [companyId]);

  const handleWilayaChange = (code: string) => {
    setSelectedWilayaCode(code);
    const found = WILAYAS_DATA.find((w: Wilaya) => w.code === code);
    setSelectedMunicipality(found?.municipalities[0]?.name || "");
  };

  const municipalityOverride = useMemo<Municipality | undefined>(() => {
    return selectedWilaya?.municipalities.find(
      (m: Municipality) => m.name === selectedMunicipality
    );
  }, [selectedWilaya, selectedMunicipality]);

  const deliveryFee = useMemo<number>(() => {
    if (!selectedWilaya) return 0;
    const fallbackMunicipality = selectedWilaya.municipalities[0];
    const baseFee =
      deliveryType === "home"
        ? municipalityOverride?.homePrice ?? fallbackMunicipality?.homePrice ?? 0
        : municipalityOverride?.officePrice ??
          fallbackMunicipality?.officePrice ??
          0;
    const extraFee = Number(selectedCompany?.extraFee ?? 0);
    return Number(baseFee) + extraFee;
  }, [selectedWilaya, deliveryType, municipalityOverride, selectedCompany]);

  const itemsTotal = useMemo<number>(() => {
    return Number(productPrice || 0) * Math.max(1, Number(quantity || 1));
  }, [productPrice, quantity]);

  const grandTotal = itemsTotal + deliveryFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setErrorMsg("يرجى إدخال الاسم الكامل.");
      return;
    }
    if (!phone.trim() || phone.trim().length < 8) {
      setErrorMsg("يرجى إدخال رقم هاتف صحيح.");
      return;
    }

    setErrorMsg("");
    const orderNumber = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedOrder({
      orderNumber,
      fullName: fullName.trim(),
      phone: phone.trim(),
      wilayaName: selectedWilaya?.name || "",
      municipality: selectedMunicipality,
      deliveryTypeLabel:
        deliveryType === "home"
          ? "توصيل إلى المنزل"
          : "توصيل إلى المكتب (Stop Desk)",
      companyName: selectedCompany?.name || "",
      quantity,
      itemsTotal,
      deliveryFee,
      grandTotal,
    });
  };

  if (submittedOrder) {
    return (
      <div
        dir="rtl"
        className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 shadow-sm text-right"
      >
        <div className="flex items-center gap-3 text-emerald-700 mb-3">
          <CheckCircle2 className="h-8 w-8 shrink-0" />
          <div>
            <h3 className="text-xl font-bold">
              شكراً لطلبك يا {submittedOrder.fullName}!
            </h3>
            <p className="text-sm text-emerald-800">
              تم تسجيل طلبك بنجاح وسيتصل بك فريقنا لتأكيد التوصيل قريباً.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-white p-4 border border-emerald-100 space-y-2 text-sm text-gray-700">
          <div className="flex justify-between">
            <span className="font-semibold">رقم الطلب:</span>
            <span className="font-mono font-bold text-emerald-700">
              {submittedOrder.orderNumber}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">المنتج:</span>
            <span>{productTitle}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">الكمية:</span>
            <span>{submittedOrder.quantity}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">الولاية والبلدية:</span>
            <span>
              {submittedOrder.wilayaName} — {submittedOrder.municipality}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">نوع التوصيل والشركة:</span>
            <span>
              {submittedOrder.deliveryTypeLabel} ({submittedOrder.companyName})
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t text-base font-bold text-gray-900">
            <span>المجموع الإجمالي مع التوصيل:</span>
            <span>
              {submittedOrder.grandTotal.toLocaleString()} {currency}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setSubmittedOrder(null);
            setNotes("");
          }}
          className="mt-5 w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 transition"
        >
          إرسال طلب جديد
        </button>
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      data-product-id={productId}
      className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm text-right"
    >
      <div className="flex items-center justify-between border-b pb-4 mb-5">
        <div className="flex items-center gap-2.5">
          <PackageCheck className="h-6 w-6 text-primary" />
          <h3 className="text-lg font-bold text-gray-900">
            اطلب الآن — الدفع عند الاستلام
          </h3>
        </div>
        <span className="text-sm font-semibold text-gray-600">
          سعر الوحدة: {Number(productPrice || 0).toLocaleString()} {currency}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-gray-700">
              <User className="h-4 w-4 text-gray-500" />
              الاسم الكامل
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="مثال: أمين بن علي"
              className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-black focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-gray-700">
              <Phone className="h-4 w-4 text-gray-500" />
              رقم الهاتف
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0550 00 00 00"
              className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-black focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-gray-700">
              <MapPin className="h-4 w-4 text-gray-500" />
              الولاية
            </label>
            <select
              value={selectedWilayaCode}
              onChange={(e) => handleWilayaChange(e.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-black focus:outline-none"
            >
              {WILAYAS_DATA.map((w: Wilaya) => (
                <option key={w.code} value={w.code}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              البلدية
            </label>
            <select
              value={selectedMunicipality}
              onChange={(e) => setSelectedMunicipality(e.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-black focus:outline-none"
            >
              {(selectedWilaya?.municipalities || []).map((m: Municipality) => (
                <option key={m.name} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-gray-700">
              <Truck className="h-4 w-4 text-gray-500" />
              طريقة التوصيل
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDeliveryType("home")}
                className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                  deliveryType === "home"
                    ? "border-black bg-black text-white"
                    : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                للمنزل
              </button>
              <button
                type="button"
                onClick={() => setDeliveryType("office")}
                className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                  deliveryType === "office"
                    ? "border-black bg-black text-white"
                    : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                للمكتب (Stop Desk)
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              شركة التوصيل
            </label>
            <select
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-black focus:outline-none"
            >
              {DELIVERY_COMPANIES.map((c: DeliveryCompany) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-gray-700">
              <ShoppingBag className="h-4 w-4 text-gray-500" />
              الكمية
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="h-10 w-10 rounded-xl border border-gray-300 text-base font-bold hover:bg-gray-50"
              >
                -
              </button>
              <span className="min-w-10 text-center text-sm font-bold">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="h-10 w-10 rounded-xl border border-gray-300 text-base font-bold hover:bg-gray-50"
              >
                +
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              ملاحظة إضافية
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: الاتصال قبل الوصول"
              className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-black focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-xl bg-gray-50 p-4 space-y-2 text-sm border border-gray-100">
          <div className="flex justify-between text-gray-600">
            <span>سعر المنتجات ({quantity}):</span>
            <span>
              {itemsTotal.toLocaleString()} {currency}
            </span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>سعر التوصيل:</span>
            <span>
              {deliveryFee.toLocaleString()} {currency}
            </span>
          </div>
          <div className="flex justify-between border-t pt-2 text-base font-bold text-gray-900">
            <span>المجموع الكلي:</span>
            <span>
              {grandTotal.toLocaleString()} {currency}
            </span>
          </div>
        </div>

        {errorMsg && (
          <p className="text-sm font-medium text-red-600">{errorMsg}</p>
        )}

        <button
          type="submit"
          className="w-full rounded-xl bg-black px-5 py-3.5 text-sm font-bold text-white hover:bg-gray-800 transition"
        >
          تأكيد الطلب الآن ({grandTotal.toLocaleString()} {currency})
        </button>
      </form>
    </div>
  );
}
