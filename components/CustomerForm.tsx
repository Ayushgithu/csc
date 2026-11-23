"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Upload } from "lucide-react";
import { banks, bankCategories } from "@/app/data/banks";

const customerSchema = z.object({
    bank: z.string().min(1, "Select Bank"),
    customerName: z.string().min(3, "Customer name is required"),
    fatherName: z.string().min(3, "Father name is required"),
    accountNumber: z.string().min(8, "Invalid account number"),
    ifsc: z.string().min(5, "Invalid IFSC"),
    mobile: z.string().min(10, "Invalid mobile number"),
    cif: z.string().min(4, "Invalid CIF"),
    address: z.string().min(5, "Address is required"),
});

type CustomerFormData = z.infer<typeof customerSchema>;

import { CustomerFormProps } from "@/lib/types";

export default function CustomerForm({
    customer,
    setCustomer,
}: CustomerFormProps) {
    const [bankQuery, setBankQuery] = useState("");
    const [bankCat, setBankCat] = useState<string>("All");

    // Choosing a bank updates the passbook straight away: logo, colours and the IFSC bank code.
    // A full IFSC the user already typed is kept; only an empty or auto-filled code is replaced.
    function selectBank(id: string) {
        const next = banks.find((b) => b.id === id);
        if (!next) return;
        setCustomer((prev) => {
            const prevPrefix = banks.find((b) => b.id === prev.bank)?.ifscPrefix ?? "";
            const autoFilled = !prev.ifsc || prev.ifsc.length <= 5 || prev.ifsc === `${prevPrefix}0`;
            return {
                ...prev,
                bank: id,
                ifsc: autoFilled ? `${next.ifscPrefix}0` : prev.ifsc,
            };
        });
    }

    const selectedBank = banks.find((b) => b.id === customer.bank) ?? banks[0];
    const shownBanks = banks.filter(
        (b) =>
            (bankCat === "All" || (bankCat === "Kiosk banks" ? b.kiosk : b.category === bankCat)) &&
            b.name.toLowerCase().includes(bankQuery.toLowerCase().trim()),
    );

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<CustomerFormData>({
        resolver: zodResolver(customerSchema),
        defaultValues: customer,
    });

    useEffect(() => {
        reset(customer);
    }, [customer, reset]);
    const onSubmit = (data: CustomerFormData) => {
        console.log(data);
    };

    function handlePhotoUpload(
        e: React.ChangeEvent<HTMLInputElement>
    ) {
        const file = e.target.files?.[0];

        if (!file) return;

        const reader = new FileReader();

        reader.onload = () => {
            const image = reader.result as string;

            setCustomer((prev) => ({
                ...prev,
                photo: image,
            }));
        };

        reader.readAsDataURL(file);
    }

    return (
        <div className="s-card p-5">

            <h2 className="mb-3 text-xl font-semibold">
                Customer Details
            </h2>
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-3"
            >
                <div className="grid gap-3 md:grid-cols-2">
                    <div className="md:col-span-2">
                        <label className="mb-1 block text-[10px] font-medium uppercase tracking-wide text-slate-600">
                            Select Bank
                        </label>

<div className="space-y-2">
                            <div className="flex items-center gap-3 rounded-md border border-slate-200 bg-slate-50 p-2">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={selectedBank.logo} alt="" className="h-10 w-10 shrink-0 rounded-md" onError={(e) => { e.currentTarget.src = `/banks/${selectedBank.id}.svg`; }} />
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold">{selectedBank.name}</p>
                                    <p className="text-xs text-slate-500">IFSC starts with {selectedBank.ifscPrefix}</p>
                                </div>
                            </div>

                            <input
                                type="search"
                                value={bankQuery}
                                onChange={(e) => setBankQuery(e.target.value)}
                                placeholder="Search bank"
                                className="w-full rounded-md border p-2 text-sm"
                            />

                            <div className="flex flex-wrap gap-1.5">
                                {["All", "Kiosk banks", ...bankCategories].map((c) => (
                                    <button
                                        key={c}
                                        type="button"
                                        onClick={() => setBankCat(c)}
                                        className={`s-chip${bankCat === c ? " on" : ""}`}
                                    >
                                        {c}
                                    </button>
                                ))}
                            </div>

                            <div className="grid max-h-72 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
                                {shownBanks.map((bank) => {
                                    const active = customer.bank === bank.id;
                                    return (
                                        <button
                                            key={bank.id}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => selectBank(bank.id)}
                                            className={`flex flex-col items-center gap-1 rounded-md p-2 text-center text-[11px] font-semibold leading-tight transition ${
                                                active
                                                    ? "bg-sky-50 text-[color:var(--brand)] ring-2 ring-[color:var(--brand)]"
                                                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-sky-300"
                                            }`}
                                        >
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={bank.logo} alt="" className="h-10 w-10 rounded-md" onError={(e) => { e.currentTarget.src = `/banks/${bank.id}.svg`; }} />
                                            <span className="line-clamp-2">{bank.name}</span>
                                        </button>
                                    );
                                })}
                                {shownBanks.length === 0 && (
                                    <p className="col-span-full py-4 text-center text-sm text-slate-500">No bank found</p>
                                )}
                            </div>
                        </div>
                        <p className="text-sm text-red-500">
                            {errors.bank?.message}
                        </p>
                    </div>

                    <div>
                        <label className="mb-1 block text-[10px] font-medium uppercase tracking-wide text-slate-600">
                            Customer Name
                        </label>

                        <input
                            type="text"
                            placeholder="Customer Name"
                            className="w-full rounded-sm border p-2 text-sm"
                            {...register("customerName", {
                                onChange: (e) =>
                                    setCustomer((prev) => ({
                                        ...prev,
                                        customerName: e.target.value,
                                    })),
                            })}
                        />
                        <div>
                            { }
                        </div>

                        <p className="text-sm text-red-500">
                            {errors.customerName?.message}
                        </p>
                    </div>


                    <div>
                        <label className="mb-1 block text-[10px] font-medium uppercase tracking-wide text-slate-600">
                            Father Name
                        </label>

                        <input
                            type="text"
                            placeholder="Father Name"
                            className="w-full rounded-sm border p-2 text-sm"
                            {...register("fatherName", {
                                onChange: (e) =>
                                    setCustomer((prev) => ({
                                        ...prev,
                                        fatherName: e.target.value,
                                    })),
                            })}
                        />

                        <p className="text-sm text-red-500">
                            {errors.fatherName?.message}
                        </p>
                    </div>

                    <div>
                        <label className="mb-1 block text-[10px] font-medium uppercase tracking-wide text-slate-600">
                            Account Number
                        </label>

                        <input
                            type="text"
                            className="w-full rounded-sm border p-2 text-sm"
                            {...register("accountNumber", {
                                onChange: (e) =>
                                    setCustomer((prev) => ({
                                        ...prev,
                                        accountNumber: e.target.value,
                                    })),
                            })}
                        />

                        <p className="text-sm text-red-500">
                            {errors.accountNumber?.message}
                        </p>
                    </div>

                    <div>
                        <label className="mb-1 block text-[10px] font-medium uppercase tracking-wide text-slate-600">
                            IFSC Code
                        </label>

                        <input
                            type="text"
                            className="w-full rounded-sm border p-2 text-sm"
                            {...register("ifsc", {
                                onChange: (e) =>
                                    setCustomer((prev) => ({
                                        ...prev,
                                        ifsc: e.target.value,
                                    })),
                            })}
                        />

                        <p className="text-sm text-red-500">
                            {errors.ifsc?.message}
                        </p>
                    </div>

                    <div>
                        <label className="mb-1 block text-[10px] font-medium uppercase tracking-wide text-slate-600">
                            Mobile Number
                        </label>

                        <input
                            type="text"
                            className="w-full rounded-sm border p-2 text-sm"
                            {...register("mobile", {
                                onChange: (e) =>
                                    setCustomer((prev) => ({
                                        ...prev,
                                        mobile: e.target.value,
                                    })),
                            })}
                        />

                        <p className="text-sm text-red-500">
                            {errors.mobile?.message}
                        </p>
                    </div>

                    <div>
                        <label className="mb-1 block text-[10px] font-medium uppercase tracking-wide text-slate-600">
                            Customer ID (CIF)
                        </label>

                        <input
                            type="text"
                            className="w-full rounded-sm border p-2 text-sm"
                            {...register("cif", {
                                onChange: (e) =>
                                    setCustomer((prev) => ({
                                        ...prev,
                                        cif: e.target.value,
                                    })),
                            })}
                        />

                        <p className="text-sm text-red-500">
                            {errors.cif?.message}
                        </p>
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-1 block text-[10px] font-medium uppercase tracking-wide text-slate-600">
                            Address
                        </label>

                        <textarea
                            rows={3}
                            className="w-full rounded-sm border p-2 text-sm"
                            {...register("address", {
                                onChange: (e) =>
                                    setCustomer((prev) => ({
                                        ...prev,
                                        address: e.target.value,
                                    })),
                            })}
                        />

                        <p className="text-sm text-red-500">
                            {errors.address?.message}
                        </p>
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-[10px] font-medium uppercase tracking-wide text-slate-600">
                            Customer Photo
                        </label>

                        <label className="flex cursor-pointer items-center justify-center rounded-sm border-2 border-dashed p-3 hover:bg-gray-50">
                            <input
                                type="file"
                                accept="image/*"
                                hidden
                                onChange={handlePhotoUpload}
                            />

                            <div className="text-center">
                                <Upload className="mx-auto mb-2 h-8 w-8" />
                                <p>Upload Photo</p>
                            </div>
                        </label>


                    </div>
                </div>

                <button
                    type="submit"
                    className="s-btn s-btn-primary w-full py-2 text-sm"
                >
                    Save Customer
                </button>
            </form>

        </div>
    )
}