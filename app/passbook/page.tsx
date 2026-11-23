"use client";

import { useEffect, useState } from "react";
import CustomerForm from "@/components/CustomerForm";
import PassbookPreview from "@/components/PassbookPreview";
import { CustomerData } from "@/lib/types";

export default function PassbookPage() {

      useEffect(() => { document.title = "Passbook Generator" }, []);
  
  const [customer, setCustomer] = useState<CustomerData>({
    bank: "airtel",
    customerName: "",
    fatherName: "",
    accountNumber: "",
    ifsc: "",
    mobile: "",
    cif: "",
    address: "",
    photo: "",
  });

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-50 to-white pb-20" style={{ paddingTop: "calc(var(--hh, 64px) + 1.5rem)" }}>
      <div className="mx-auto max-w-7xl p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.95fr_1.5fr] xl:grid-cols-[0.9fr_1.6fr]">
          <CustomerForm
            customer={customer}
            setCustomer={setCustomer}
          />

          <PassbookPreview
            customer={customer}
          />
        </div>
      </div>
    </main>
  );
}