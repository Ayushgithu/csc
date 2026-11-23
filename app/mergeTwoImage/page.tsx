"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { enhanceScan, detectDocumentBox, ScanMode } from "@/lib/docScan";
import { buildPdf } from "@/lib/pdfZip";

type Cut = { top: number; bottom: number; left: number; right: number };
const emptyCut: Cut = { top: 0, bottom: 0, left: 0, right: 0 };
// Writes the print density into a JPEG (JFIF header) so it opens at real size.
// 1 card = 85.6 mm wide = 3.37 in, so dpi = card pixels / 3.37
const setJpegDpi = (uri: string, dpi: number): string => {
    try {
        const bin = atob(uri.split(",")[1]);
        if (bin.charCodeAt(2) !== 0xff || bin.charCodeAt(3) !== 0xe0 || bin.slice(6, 10) !== "JFIF") return uri;
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const d = Math.max(1, Math.min(65535, Math.round(dpi)));
        bytes[13] = 1; // units: dots per inch
        bytes[14] = d >> 8;
        bytes[15] = d & 255;
        bytes[16] = d >> 8;
        bytes[17] = d & 255;
        let out = "";
        for (let i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
        return "data:image/jpeg;base64," + btoa(out);
    } catch {
        return uri;
    }
};
const cutClip = (c: Cut) => `inset(${c.top}% ${c.right}% ${c.bottom}% ${c.left}%)`;
import {
    Upload,
    Trash2,
    Download,
    FileText,
    Settings,
    Sparkles,
    RefreshCw,
    Scissors,
    RotateCcw,
    Crop,
    X,
    Check,
    Eye,
    ArrowLeftRight,
    Printer,
} from "lucide-react";

export default function MergeTwoImage() {
    const [frontImage, setFrontImage] = useState<string | null>(null);
    const [backImage, setBackImage] = useState<string | null>(null);
    const [frontFileName, setFrontFileName] = useState<string>("");
    const [backFileName, setBackFileName] = useState<string>("");

    // Backups to allow undoing/changing the crop actions
    const [originalFrontImage, setOriginalFrontImage] = useState<string | null>(
        null,
    );
    const [originalBackImage, setOriginalBackImage] = useState<string | null>(
        null,
    );

    const [layoutDirection, setLayoutDirection] = useState<
"vertical" | "horizontal"
    >("vertical");
    const [scanMode, setScanMode] = useState<ScanMode>("color"); // document-scan look
    const [cardFit, setCardFit] = useState<boolean>(true); // standard Aadhaar card size
    const [paperSize, setPaperSize] = useState<"a4" | "fit">("fit"); // Default to tight fit for a cleaner look
    const [backgroundColor, setBackgroundColor] = useState<string>("#ffffff");
    const [paddingSize, setPaddingSize] = useState<number>(24);
    const [gapSize, setGapSize] = useState<number>(40);
    const [borderOn, setBorderOn] = useState<boolean>(true);
    const [borderWidth, setBorderWidth] = useState<number>(3);
    const [borderColor, setBorderColor] = useState<string>("#334155");

    const [mergedImage, setMergedImage] = useState<string | null>(null);
    const [mergedSizeKb, setMergedSizeKb] = useState<number | null>(null);
    const [isMerging, setIsMerging] = useState<boolean>(false);
    const [feedbackMsg, setFeedbackMsg] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    // Manual Crop Modal States
    const [isCropModalOpen, setIsCropModalOpen] = useState<boolean>(false);
    const [cropSide, setCropSide] = useState<"front" | "back">("front");
    const [cropTop, setCropTop] = useState<number>(0);
    const [cropBottom, setCropBottom] = useState<number>(0);
    const [cropLeft, setCropLeft] = useState<number>(0);
    const [cropRight, setCropRight] = useState<number>(0);
    const [liveCropPreviewUrl, setLiveCropPreviewUrl] = useState<string | null>(
        null,
    );

    
    // Direct cut controls (live on the image) + auto-cut
    const [frontCut, setFrontCut] = useState<Cut>(emptyCut);
    const [backCut, setBackCut] = useState<Cut>(emptyCut);
    const [showCut, setShowCut] = useState<{ front: boolean; back: boolean }>({ front: false, back: false });
    const [autoCutOnUpload, setAutoCutOnUpload] = useState<boolean>(true);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    // pixel size of the merged page + width of one card in it (used to lay out the PDF)
    const [mergedMeta, setMergedMeta] = useState<{ w: number; h: number; cardPx: number }>({ w: 0, h: 0, cardPx: 800 });
    const skipAutoCut = useRef(false);
    const frontInputRef = useRef<HTMLInputElement | null>(null);
    const backInputRef = useRef<HTMLInputElement | null>(null);
    const modalPreviewCanvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => { document.title = "Merge Two Images" }, []);

    const triggerToast = (
        text: string,
        type: "success" | "error" = "success",
    ) => {
        setFeedbackMsg({ type, text });
        setTimeout(() => setFeedbackMsg(null), 4000);
    };

    // Helper to approximate file size from base64 string length
    const getBase64SizeInKb = (base64String: string) => {
        const stringLength =
            base64String.length - "data:image/jpeg;base64,".length;
        const sizeInBytes = (stringLength * 3) / 4;
        return parseFloat((sizeInBytes / 1024).toFixed(2));
    };

    const readFile = (file: File) =>
        new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
        });

    const setSideImage = (side: "front" | "back", dataUri: string, name: string) => {
        if (side === "front") {
            setFrontImage(dataUri);
            setOriginalFrontImage(dataUri);
            setFrontFileName(name);
            setFrontCut(emptyCut);
        } else {
            setBackImage(dataUri);
            setOriginalBackImage(dataUri);
            setBackFileName(name);
            setBackCut(emptyCut);
        }
        setMergedImage(null); // Force regenerate requirement
        setMergedSizeKb(null);
    };

    // Takes one or two files. One file -> the slot it was dropped on.
    // Two files at once -> first one becomes Front, second one Back (same order as chosen).
    const acceptFiles = async (files: File[], side: "front" | "back") => {
        const images = files.filter((f) => f.type.startsWith("image/"));
        if (images.length === 0) {
            triggerToast("Please upload a valid image file (PNG/JPEG).", "error");
            return;
        }
        if (images.length >= 2) {
            const [a, b] = await Promise.all([readFile(images[0]), readFile(images[1])]);
            setSideImage("front", a, images[0].name);
            setSideImage("back", b, images[1].name);
            triggerToast("Both sides added in the order you picked.");
            return;
        }
        const uri = await readFile(images[0]);
        setSideImage(side, uri, images[0].name);
        triggerToast(`${side === "front" ? "Front" : "Back"} side added.`);
    };

    const handleImageUpload = (
        e: React.ChangeEvent<HTMLInputElement>,
        side: "front" | "back",
    ) => {
        const files = Array.from(e.target.files ?? []);
        e.target.value = ""; // allow picking the same file again
        if (files.length) acceptFiles(files, side);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const handleDrop = (e: React.DragEvent, side: "front" | "back") => {
        e.preventDefault();
        const files = Array.from(e.dataTransfer.files ?? []);
        if (files.length) acceptFiles(files, side);
    };

    // Paste handler for local clipboard contents
    const handlePaste = (e: React.ClipboardEvent, side: "front" | "back") => {
        const items = Array.from(e.clipboardData?.items ?? []);
        const item = items.find((it) => it.type.startsWith("image"));
        const file = item?.getAsFile();
        if (file) acceptFiles([file], side);
    };

    // Swap which photo is first / second (left<->right or top<->bottom)
    const swapSides = () => {
        skipAutoCut.current = true; // do not re-run auto-cut and lose manual cuts
        const f = frontImage, b = backImage;
        const fo = originalFrontImage, bo = originalBackImage;
        const fn = frontFileName, bn = backFileName;
        const fc = frontCut, bc = backCut;
        setFrontImage(b); setBackImage(f);
        setOriginalFrontImage(bo); setOriginalBackImage(fo);
        setFrontFileName(bn); setBackFileName(fn);
        setFrontCut(bc); setBackCut(fc);
        setMergedImage(null);
        setMergedSizeKb(null);
    };

    // ---- AUTO-CUT: finds the card in the photo and cuts the background away ----
    const autoCutFromOriginal = (side: "front" | "back", notify: boolean) => {
        const src = side === "front" ? originalFrontImage : originalBackImage;
        if (!src) return;
        const img = new Image();
        img.onload = () => {
            const box = detectDocumentBox(img);
            if (!box) {
                if (notify) triggerToast("Card edges are not clear. Use Manual cut.", "error");
                return;
            }
            const c = document.createElement("canvas");
            c.width = Math.round(box.w);
            c.height = Math.round(box.h);
            const ctx = c.getContext("2d");
            if (!ctx) return;
            ctx.drawImage(img, box.x, box.y, box.w, box.h, 0, 0, c.width, c.height);
            const url = c.toDataURL("image/jpeg", 0.95);
            if (side === "front") {
                setFrontImage(url);
                setFrontCut(emptyCut);
            } else {
                setBackImage(url);
                setBackCut(emptyCut);
            }
            setMergedImage(null);
            setMergedSizeKb(null);
            if (notify) triggerToast("Card cut automatically.");
        };
        img.src = src;
    };

    // Auto-cut right after a new photo is uploaded
    useEffect(() => {
        if (autoCutOnUpload && originalFrontImage && !skipAutoCut.current) autoCutFromOriginal("front", false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [originalFrontImage]);
    useEffect(() => {
        if (autoCutOnUpload && originalBackImage && !skipAutoCut.current) autoCutFromOriginal("back", false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [originalBackImage]);
    useEffect(() => {
        skipAutoCut.current = false;
    }, [originalFrontImage, originalBackImage]);

    // ---- MANUAL CUT: applies the slider margins directly to the image ----
    const applyCut = (side: "front" | "back") => {
        const src = side === "front" ? frontImage : backImage;
        const cut = side === "front" ? frontCut : backCut;
        if (!src) return;
        const img = new Image();
        img.onload = () => {
            const x = (img.width * cut.left) / 100;
            const y = (img.height * cut.top) / 100;
            const w = img.width * (1 - (cut.left + cut.right) / 100);
            const h = img.height * (1 - (cut.top + cut.bottom) / 100);
            if (w < 20 || h < 20) {
                triggerToast("Cut is too large.", "error");
                return;
            }
            const c = document.createElement("canvas");
            c.width = Math.round(w);
            c.height = Math.round(h);
            const ctx = c.getContext("2d");
            if (!ctx) return;
            ctx.drawImage(img, x, y, w, h, 0, 0, c.width, c.height);
            const url = c.toDataURL("image/jpeg", 0.95);
            if (side === "front") {
                setFrontImage(url);
                setFrontCut(emptyCut);
            } else {
                setBackImage(url);
                setBackCut(emptyCut);
            }
            setMergedImage(null);
            setMergedSizeKb(null);
            triggerToast("Cut applied.");
        };
        img.src = src;
    };

    const renderCutPanel = (side: "front" | "back") => {
        const cut = side === "front" ? frontCut : backCut;
        const setCut = side === "front" ? setFrontCut : setBackCut;
        const open = showCut[side];
        const hasCut = cut.top + cut.bottom + cut.left + cut.right > 0;
        const sliders: [keyof Cut, string][] = [
            ["top", "Top"],
            ["bottom", "Bottom"],
            ["left", "Left"],
            ["right", "Right"],
        ];
        return (
            <div className="mt-2">
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => setShowCut((s) => ({ ...s, [side]: !s[side] }))}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[color:var(--brand)]"
                    >
                        <Crop className="h-3.5 w-3.5" /> {open ? "Hide edge sliders" : "Fine-tune edges"}
                    </button>
                </div>

                {open && (
                    <div className="mt-3 space-y-3 rounded-md bg-slate-50 p-3 ring-1 ring-slate-200">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                            Crop edges margin percent (%)
                        </p>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                            {sliders.map(([key, label]) => (
                                <label key={key} className="block text-xs font-bold text-slate-600">
                                    {label} Edge: {cut[key]}%
                                    <input
                                        type="range"
                                        min={0}
                                        max={45}
                                        step={0.5}
                                        value={cut[key]}
                                        onChange={(e) => setCut({ ...cut, [key]: parseFloat(e.target.value) })}
                                        className="mt-1 w-full accent-[#0077b6]"
                                    />
                                </label>
                            ))}
                        </div>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => applyCut(side)}
                                disabled={!hasCut}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[color:var(--brand)] px-4 py-2 text-xs font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-slate-300"
                            >
                                <Check className="h-3.5 w-3.5" /> Apply cut
                            </button>
                            <button
                                type="button"
                                onClick={() => setCut(emptyCut)}
                                className="rounded-full bg-white px-4 py-2 text-xs font-bold text-slate-600 ring-1 ring-slate-300 hover:bg-slate-100"
                            >
                                Reset
                            </button>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // ---- Mouse / touch drag crop (drag edges, corners, or the whole window) ----
    const MIN_CROP_SIZE = 10; // window can never shrink below 10% of the image
    const cropBoxRef = useRef<HTMLDivElement | null>(null);
    const [cropDrag, setCropDrag] = useState<{
        handle: string;
        startX: number;
        startY: number;
        t: number;
        b: number;
        l: number;
        r: number;
    } | null>(null);

    const startCropDrag = (handle: string) => (e: React.PointerEvent<HTMLElement>) => {
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        setCropDrag({
            handle,
            startX: e.clientX,
            startY: e.clientY,
            t: cropTop,
            b: cropBottom,
            l: cropLeft,
            r: cropRight,
        });
    };

    const moveCropDrag = (e: React.PointerEvent<HTMLElement>) => {
        const d = cropDrag;
        const box = cropBoxRef.current;
        if (!d || !box) return;
        const rect = box.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const dx = ((e.clientX - d.startX) / rect.width) * 100;
        const dy = ((e.clientY - d.startY) / rect.height) * 100;
        const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
        const round = (v: number) => Math.round(v * 10) / 10;

        let nt = d.t, nb = d.b, nl = d.l, nr = d.r;
        if (d.handle === "move") {
            const w = 100 - d.l - d.r;
            const h = 100 - d.t - d.b;
            nl = clamp(d.l + dx, 0, 100 - w);
            nr = 100 - w - nl;
            nt = clamp(d.t + dy, 0, 100 - h);
            nb = 100 - h - nt;
        } else {
            if (d.handle.includes("n")) nt = clamp(d.t + dy, 0, 100 - d.b - MIN_CROP_SIZE);
            if (d.handle.includes("s")) nb = clamp(d.b - dy, 0, 100 - d.t - MIN_CROP_SIZE);
            if (d.handle.includes("w")) nl = clamp(d.l + dx, 0, 100 - d.r - MIN_CROP_SIZE);
            if (d.handle.includes("e")) nr = clamp(d.r - dx, 0, 100 - d.l - MIN_CROP_SIZE);
        }
        setCropTop(round(nt));
        setCropBottom(round(nb));
        setCropLeft(round(nl));
        setCropRight(round(nr));
    };

    const endCropDrag = () => {
        setCropDrag(null);
    };

    const resetCropWindow = () => {
        setCropTop(0);
        setCropBottom(0);
        setCropLeft(0);
        setCropRight(0);
    };

    // Opens visual Manual Crop Modal
    const openManualCropModal = (side: "front" | "back") => {
        const rawImage =
            side === "front" ? originalFrontImage : originalBackImage;
        if (!rawImage) {
            triggerToast("Please upload an image first to crop it.", "error");
            return;
        }
        setCropSide(side);
        setCropTop(0);
        setCropBottom(0);
        setCropLeft(0);
        setCropRight(0);
        setLiveCropPreviewUrl(rawImage);
        setIsCropModalOpen(true);
    };

    // Live render of manual crop selection
    useEffect(() => {
        if (!isCropModalOpen) return;
        const targetSource =
            cropSide === "front" ? originalFrontImage : originalBackImage;
        if (!targetSource) return;

        let cancelled = false;
        const img = new Image();
        img.src = targetSource;
        img.onload = () => {
            if (cancelled) return;
            const canvas = modalPreviewCanvasRef.current;
            if (!canvas) return;
            const ctx = canvas.getContext("2d");
            if (!ctx) return;

            const cropX = Math.round(img.width * (cropLeft / 100));
            const cropY = Math.round(img.height * (cropTop / 100));
            const cropW = Math.round(img.width * (1 - (cropLeft + cropRight) / 100));
            const cropH = Math.round(img.height * (1 - (cropTop + cropBottom) / 100));

            if (cropW > 0 && cropH > 0) {
                canvas.width = cropW;
                canvas.height = cropH;
                ctx.drawImage(
                    img,
                    cropX,
                    cropY,
                    cropW,
                    cropH,
                    0,
                    0,
                    cropW,
                    cropH,
                );
                setLiveCropPreviewUrl(canvas.toDataURL("image/png"));
            }
        };
        return () => {
            cancelled = true;
        };
    }, [
        cropTop,
        cropBottom,
        cropLeft,
        cropRight,
        cropSide,
        isCropModalOpen,
        originalFrontImage,
        originalBackImage,
    ]);

    // Saves manual crop using Canvas processing coordinates
    const applyManualCrop = () => {
        if (liveCropPreviewUrl) {
            if (cropSide === "front") {
                setFrontImage(liveCropPreviewUrl);
            } else {
                setBackImage(liveCropPreviewUrl);
            }
            setMergedImage(null);
            setMergedSizeKb(null);
            setIsCropModalOpen(false);
            triggerToast("Manual crop applied successfully!");
        }
    };

    // Smart Object Detection and Edge-Gradient Cropping Algorithm (Optimized to prevent random cutting)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const handleAutoCropAndRemoveBg = (side: "front" | "back") => {
        const targetSrc =
            side === "front" ? originalFrontImage : originalBackImage;
        if (!targetSrc) return;

        const img = new Image();
        img.src = targetSrc;
        img.onload = () => {
            const tempCanvas = document.createElement("canvas");
            const tempCtx = tempCanvas.getContext("2d");
            if (!tempCtx) return;

            const maxAnalysisWidth = 400;
            const scale = Math.min(1, maxAnalysisWidth / img.width);
            const w = Math.round(img.width * scale);
            const h = Math.round(img.height * scale);

            tempCanvas.width = w;
            tempCanvas.height = h;
            tempCtx.drawImage(img, 0, 0, w, h);

            const imgData = tempCtx.getImageData(0, 0, w, h);
            const pixels = imgData.data;

            // Convert to a 1D Grayscale representation
            const gray = new Uint8ClampedArray(w * h);
            for (let i = 0; i < pixels.length; i += 4) {
                gray[i / 4] = Math.round(
                    0.299 * pixels[i] +
                        0.587 * pixels[i + 1] +
                        0.114 * pixels[i + 2],
                );
            }

            // Scan rows and columns inward for higher contrast transitions (instead of simple threshold bounds)
            // This ensures we actually isolate the high contrast card boundary instead of random background points
            const threshold = 15;
            let minX = w,
                maxX = 0,
                minY = h,
                maxY = 0;

            // Scan horizontally (left to right, right to left)
            for (let y = 10; y < h - 10; y++) {
                for (let x = 10; x < w - 10; x++) {
                    const idx = y * w + x;
                    const gx = gray[idx + 1] - gray[idx - 1];
                    const gy = gray[idx + w] - gray[idx - w];
                    const edge = Math.sqrt(gx * gx + gy * gy);

                    if (edge > threshold) {
                        if (x < minX) minX = x;
                        if (x > maxX) maxX = x;
                        if (y < minY) minY = y;
                        if (y > maxY) maxY = y;
                    }
                }
            }

            // Guard check: fallback to standard bounding box if detection failed to find edge clusters
            if (
                maxX <= minX ||
                maxY <= minY ||
                maxX - minX < w * 0.3 ||
                maxY - minY < h * 0.3
            ) {
                triggerToast(
"Background contrast is too low to auto-detect reliably. Please use Manual Crop.",
"error",
                );
                return;
            }

            // Add a safe padding of 2% to ensure no text on the card is clipped
            const padX = Math.round((maxX - minX) * 0.02);
            const padY = Math.round((maxY - minY) * 0.02);

            const cropMinX = Math.max(0, minX - padX);
            const cropMinY = Math.max(0, minY - padY);
            const cropMaxX = Math.min(w, maxX + padX);
            const cropMaxY = Math.min(h, maxY + padY);

            const originalMinX = Math.max(0, Math.round(cropMinX / scale));
            const originalMinY = Math.max(0, Math.round(cropMinY / scale));
            const originalMaxX = Math.min(
                img.width,
                Math.round(cropMaxX / scale),
            );
            const originalMaxY = Math.min(
                img.height,
                Math.round(cropMaxY / scale),
            );

            const cropW = originalMaxX - originalMinX;
            const cropH = originalMaxY - originalMinY;

            const cropCanvas = document.createElement("canvas");
            cropCanvas.width = cropW;
            cropCanvas.height = cropH;
            const cropCtx = cropCanvas.getContext("2d");
            if (!cropCtx) return;

            cropCtx.drawImage(
                img,
                originalMinX,
                originalMinY,
                cropW,
                cropH,
                0,
                0,
                cropW,
                cropH,
            );

            const croppedDataUrl = cropCanvas.toDataURL("image/png");
            if (side === "front") {
                setFrontImage(croppedDataUrl);
            } else {
                setBackImage(croppedDataUrl);
            }
            setMergedImage(null);
            setMergedSizeKb(null);
            triggerToast(
"Auto-crop and background extraction completed safely!",
            );
        };
    };

    const handleUndoCrop = (side: "front" | "back") => {
        if (side === "front" && originalFrontImage) {
            setFrontImage(originalFrontImage);
            setMergedImage(null);
            triggerToast("Restored original front image.");
        } else if (side === "back" && originalBackImage) {
            setBackImage(originalBackImage);
            setMergedImage(null);
            triggerToast("Restored original back image.");
        }
    };

    const clearImage = (side: "front" | "back") => {
        if (side === "front") {
            setFrontImage(null);
            setOriginalFrontImage(null);
            setFrontFileName("");
        } else {
            setBackImage(null);
            setOriginalBackImage(null);
            setBackFileName("");
        }
        setMergedImage(null);
        setMergedSizeKb(null);
    };

    // Generates combined document with compression safeguard to stay below 100KB
    const generateMergedDocument = async () => {
        if (!frontImage || !backImage) {
            triggerToast(
"Please provide both front and back images first.",
"error",
            );
            return;
        }
        setIsMerging(true);

        let frontSrc = frontImage;
        let backSrc = backImage;
        try {
            frontSrc = await enhanceScan(frontImage, scanMode, { cardFit });
            backSrc = await enhanceScan(backImage, scanMode, { cardFit });
        } catch {
            triggerToast("Scan effect failed, using original photos.", "error");
        }

        const imgFront = new Image();
        const imgBack = new Image();

        imgFront.src = frontSrc;
        imgFront.onload = () => {
            imgBack.src = backSrc;
            imgBack.onload = () => {
                const canvas = canvasRef.current;
                if (!canvas) {
                    setIsMerging(false);
                    return;
                }

                const ctx = canvas.getContext("2d");
                if (!ctx) {
                    setIsMerging(false);
                    return;
                }

                let targetImageWidth = 800; // Optimal base width
                let maxScaleLoops = 5;
                let usedWidth = targetImageWidth;
                let finalImageUri = "";
                let finalSizeKb = 0;

                while (maxScaleLoops > 0) {
                    usedWidth = targetImageWidth;
                    const scaleFront = targetImageWidth / imgFront.width;
                    const scaleBack = targetImageWidth / imgBack.width;

                    const frontH = imgFront.height * scaleFront;
                    const backH = imgBack.height * scaleBack;

                    let canvasWidth = 900;
                    let canvasHeight = 1272;

                    if (paperSize === "a4" && !cardFit) {
                        canvasWidth = Math.round(targetImageWidth * 1.25);
                        canvasHeight = Math.round(canvasWidth * 1.414);
                    } else {
                        if (layoutDirection === "vertical") {
                            canvasWidth = Math.max(
                                targetImageWidth + paddingSize * 2,
                                600,
                            );
                            canvasHeight = Math.round(
                                frontH + backH + gapSize + paddingSize * 2,
                            );
                        } else {
                            canvasWidth = Math.round(
                                targetImageWidth * 2 +
                                    gapSize +
                                    paddingSize * 2,
                            );
                            canvasHeight = Math.round(
                                Math.max(frontH, backH) + paddingSize * 2,
                            );
                        }
                    }

                    canvas.width = canvasWidth;
                    canvas.height = canvasHeight;

                    // Render background white/colored canvas
                    ctx.fillStyle = backgroundColor;
                    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

                    // Border drawn inside each card's own area, so it is never clipped
                    const strokeCard = (x: number, y: number, w: number, h: number) => {
                        if (!borderOn || borderWidth <= 0) return;
                        ctx.strokeStyle = borderColor;
                        ctx.lineWidth = borderWidth;
                        ctx.strokeRect(
                            x + borderWidth / 2,
                            y + borderWidth / 2,
                            w - borderWidth,
                            h - borderWidth,
                        );
                    };

                    // Card Drawing positions (no header offset applied)
                    if (layoutDirection === "vertical") {
                        const drawX = paddingSize; // start at the left edge
                        const frontY = paddingSize;
                        const backY = frontY + frontH + gapSize;

                        ctx.drawImage(
                            imgFront,
                            drawX,
                            frontY,
                            targetImageWidth,
                            frontH,
                        );
                        ctx.drawImage(
                            imgBack,
                            drawX,
                            backY,
                            targetImageWidth,
                            backH,
                        );

                        strokeCard(drawX, frontY, targetImageWidth, frontH);
                        strokeCard(drawX, backY, targetImageWidth, backH);
                    } else {
                        const totalContentWidth =
                            targetImageWidth * 2 + gapSize;
                        void totalContentWidth;
                        const startX = paddingSize; // start at the top-left corner
                        const drawY = paddingSize;

                        ctx.drawImage(
                            imgFront,
                            startX,
                            drawY,
                            targetImageWidth,
                            frontH,
                        );
                        ctx.drawImage(
                            imgBack,
                            startX + targetImageWidth + gapSize,
                            drawY,
                            targetImageWidth,
                            backH,
                        );

                        strokeCard(startX, drawY, targetImageWidth, frontH);
                        strokeCard(
                            startX + targetImageWidth + gapSize,
                            drawY,
                            targetImageWidth,
                            backH,
                        );
                    }

                    // Iterative Quality step down to fit under 100KB
                    let quality = 0.95;
                    let tempUri = "";
                    let tempSizeKb = 999;

                    while (quality >= 0.1) {
                        tempUri = canvas.toDataURL("image/jpeg", quality);
                        tempSizeKb = getBase64SizeInKb(tempUri);

                        if (tempSizeKb <= 100) {
                            finalImageUri = tempUri;
                            finalSizeKb = tempSizeKb;
                            break;
                        }
                        // Step quality down
                        quality -= 0.1;
                    }

                    // If the size is now under 100KB, break out of size loops
                    if (finalImageUri !== "") {
                        break;
                    }

                    // If still over 100KB even at lowest quality, scale down target layout dimensions and retry
                    targetImageWidth = Math.round(targetImageWidth * 0.8);
                    maxScaleLoops--;

                    // Absolute fallback case if quality iteration fails to drop below 100KB
                    if (maxScaleLoops === 0) {
                        finalImageUri = tempUri;
                        finalSizeKb = tempSizeKb;
                    }
                }

                // Same size as the real Aadhaar card: each card prints at 85.6 x 54 mm
                if (cardFit) {
                    finalImageUri = setJpegDpi(finalImageUri, usedWidth / (85.6 / 25.4));
                }
                setMergedMeta({ w: canvas.width, h: canvas.height, cardPx: usedWidth });
                setMergedImage(finalImageUri);
                setMergedSizeKb(finalSizeKb);
                setIsMerging(false);

                if (finalSizeKb > 100) {
                    triggerToast(
`Unable to fit perfectly under 100KB. Best fit is ${finalSizeKb}KB.`,
"error",
                    );
                } else {
                    triggerToast(
`Document compiled! Saved at exactly ${finalSizeKb}KB`,
"success",
                    );
                }
            };
        };
    };

    const downloadFinalDocument = () => {
        if (!mergedImage) return;
        const downloadLink = document.createElement("a");
        downloadLink.href = mergedImage;
        downloadLink.download = "merged_identity_card.jpg";
        downloadLink.click();
        triggerToast("Image downloaded!");
    };

    // PDF: A4 page, merged cards start at the top-left corner of the page
    const downloadPdfDocument = () => {
        if (!mergedImage) return;
        const { w, h, cardPx } = mergedMeta;
        if (!w || !h) return;

        const bin = atob(mergedImage.split(",")[1]);
        const jpeg = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) jpeg[i] = bin.charCodeAt(i);

        const A4W = 595.28;
        const A4H = 841.89;
        const margin = 28; // ~10 mm from the top and left edges
        const CARD_PT = 242.65; // 85.6 mm in points

        let scale = cardFit ? CARD_PT / cardPx : (A4W - margin * 2) / w; // points per pixel
        scale = Math.min(scale, (A4W - margin * 2) / w, (A4H - margin * 2) / h);
        const dw = w * scale;
        const dh = h * scale;

        const pdf = buildPdf([
            { jpeg, w, h, pw: A4W, ph: A4H, x: margin, y: A4H - margin - dh, dw, dh },
        ]);
        const url = URL.createObjectURL(new Blob([pdf.slice()], { type: "application/pdf" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = "merged_identity_card.pdf";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        triggerToast("PDF downloaded!");
    };

    // Print straight from the page: image is placed at the top-left of an A4 sheet,
    // at real size (each card 85.6 mm wide) when "Aadhaar card size" is on.
    const printMergedDocument = () => {
        if (!mergedImage) return;
        const { w, h, cardPx } = mergedMeta;
        if (!w || !h) return;

        const A4_W_MM = 210;
        const A4_H_MM = 297;
        const MARGIN_MM = 10;
        let widthMm = cardFit ? (w * 85.6) / cardPx : A4_W_MM - MARGIN_MM * 2;
        const heightAt = (wm: number) => (wm * h) / w;
        widthMm = Math.min(widthMm, A4_W_MM - MARGIN_MM * 2);
        if (heightAt(widthMm) > A4_H_MM - MARGIN_MM * 2) {
            widthMm = ((A4_H_MM - MARGIN_MM * 2) * w) / h;
        }

        const frame = document.createElement("iframe");
        frame.style.cssText =
"position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
        document.body.appendChild(frame);
        const doc = frame.contentDocument;
        if (!doc || !frame.contentWindow) {
            frame.remove();
            return;
        }
        doc.open();
        doc.write(
`<!doctype html><html><head><title>Merged card</title><style>
@page{size:A4;margin:${MARGIN_MM}mm}
html,body{margin:0;padding:0}
img{display:block;width:${widthMm.toFixed(2)}mm;height:auto}
</style></head><body><img id="m" src="${mergedImage}"></body></html>`,
        );
        doc.close();
        const img = doc.getElementById("m") as HTMLImageElement | null;
        const go = () => {
            frame.contentWindow?.focus();
            frame.contentWindow?.print();
            setTimeout(() => frame.remove(), 60000);
        };
        if (img && !img.complete) img.onload = go;
        else go();
    };

    const downloadBoth = () => {
        downloadFinalDocument();
        setTimeout(downloadPdfDocument, 400);
    };

    const isHorizontal = layoutDirection === "horizontal";
    const posLabel = (n: 1 | 2) =>
        isHorizontal ? (n === 1 ? "Left" : "Right") : n === 1 ? "Top" : "Bottom";

    const card = "s-card";

    const renderSlot = (side: "front" | "back", n: 1 | 2) => {
        const row = !isHorizontal; // stacked layout -> compact row per photo
        const image = side === "front" ? frontImage : backImage;
        const name = side === "front" ? frontFileName : backFileName;
        const original = side === "front" ? originalFrontImage : originalBackImage;
        const cut = side === "front" ? frontCut : backCut;
        const inputRef = side === "front" ? frontInputRef : backInputRef;
        const title = side === "front" ? "Front side" : "Back side";
        const toolBtn =
"inline-flex items-center gap-1.5 rounded-md bg-sky-50 px-3 py-1.5 text-xs font-bold text-[color:var(--brand)] ring-1 ring-sky-100 transition hover:bg-[color:var(--brand)] hover:text-white";

        return (
            <div className="min-w-0">
                <div className="mb-2 flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[color:var(--brand)] text-xs font-bold text-white">{n}</span>
                    <span className="text-sm font-bold text-slate-800">{title}</span>
                    <span className={`rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500 ${row ? "" : "ml-auto"}`}>
                        {posLabel(n)}
                    </span>
                </div>

                {image ? (
                    <div className={row ? "flex flex-col gap-3 sm:flex-row sm:items-start" : ""}>
                        <div className={row ? "sm:w-64 sm:shrink-0" : ""}>
                            <div className="flex aspect-[85.6/54] items-center justify-center overflow-hidden rounded-md bg-[repeating-conic-gradient(#eef2f7_0_25%,#fff_0_50%)] bg-[length:14px_14px] ring-1 ring-sky-100 ">
                                <img
                                    src={image}
                                    alt={`${title} preview`}
                                    className="max-h-full max-w-full object-contain transition-[clip-path]"
                                    style={{ clipPath: cutClip(cut) }}
                                />
                            </div>
                            <p className="mt-1.5 truncate text-[11px] font-medium text-slate-400">{name}</p>
                        </div>
                        <div className={row ? "min-w-0 flex-1" : "mt-2"}>
                            <div className="flex flex-wrap gap-1.5">
                                <button type="button" onClick={() => autoCutFromOriginal(side, true)} className={toolBtn}>
                                    <Scissors className="h-3.5 w-3.5" /> Auto-cut
                                </button>
                                <button type="button" onClick={() => openManualCropModal(side)} className={toolBtn}>
                                    <Crop className="h-3.5 w-3.5" /> Crop
                                </button>
                                <button type="button" onClick={() => inputRef.current?.click()} title="Replace photo" aria-label="Replace photo" className={toolBtn}>
                                    <RefreshCw className="h-3.5 w-3.5" />
                                </button>
                                {original !== image && (
                                    <button type="button" onClick={() => handleUndoCrop(side)} title="Restore original photo" aria-label="Restore original photo" className={toolBtn}>
                                        <RotateCcw className="h-3.5 w-3.5" />
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => clearImage(side)}
                                    title="Remove photo"
                                    aria-label="Remove photo"
                                    className="inline-flex items-center rounded-md bg-rose-50 px-3 py-1.5 text-rose-600 ring-1 ring-rose-100 transition hover:bg-rose-600 hover:text-white"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </div>
                            {renderCutPanel(side)}
                        </div>
                    </div>
                ) : (
                    <div
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, side)}
                        onPaste={(e) => handlePaste(e, side)}
                        tabIndex={0}
                        role="button"
                        onClick={() => inputRef.current?.click()}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
                        }}
                        className={`group flex ${row ? "h-28 w-full" : "aspect-[85.6/54]"} cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-blue-200 bg-gradient-to-br from-blue-50/80 to-white p-4 text-center outline-none transition hover:border-[#00a6d6] hover:from-blue-50 focus:border-[#00a6d6] focus:ring-4 focus:ring-sky-100`}
                    >
                        <span className="mb-2 flex h-14 w-14 items-center justify-center rounded-md s-grad text-white   transition group-hover:scale-105">
                            <Upload className="h-5 w-5" />
                        </span>
                        <p className="text-sm font-bold text-slate-800">Add {title.toLowerCase()}</p>
                        <p className="mt-0.5 text-xs text-slate-500">Tap to choose, drop, or paste</p>
                    </div>
                )}
                <input
                    type="file"
                    ref={inputRef}
                    onChange={(e) => handleImageUpload(e, side)}
                    accept="image/*"
                    multiple
                    className="hidden"
                />
            </div>
        );
    };

    const swapBtn = (
        <button
            type="button"
            onClick={swapSides}
            disabled={!frontImage && !backImage}
            title="Swap order"
            className="flex h-9 w-9 shrink-0 items-center justify-center self-center rounded-full bg-white text-slate-600 ring-1 ring-slate-300 transition hover:bg-sky-50 hover:text-[color:var(--brand)] disabled:cursor-not-allowed disabled:opacity-40"
        >
            <ArrowLeftRight className={`h-4 w-4 ${isHorizontal ? "" : "rotate-90"}`} />
            <span className="sr-only">Swap order</span>
        </button>
    );

    return (
        <div className="min-h-screen bg-gradient-to-b from-sky-50 to-white text-slate-900 selection:bg-[color:var(--brand)] selection:text-white">
            {/* Toast */}
            {feedbackMsg && (
                <div
                    role="status"
                    className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-full bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white "
                >
                    <span className={`h-2 w-2 rounded-full ${feedbackMsg.type === "success" ? "bg-emerald-400" : "bg-rose-400"}`} />
                    {feedbackMsg.text}
                </div>
            )}

            {/* MANUAL CROP MODAL OVERLAY */}
            {isCropModalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
                    <div className="bg-white rounded-md overflow-hidden max-w-4xl w-full p-4 sm:p-6 shadow-2xl flex flex-col gap-4 sm:gap-5 my-3 sm:my-8">
                        <div className="-mx-4 -mt-4 sm:-mx-6 sm:-mt-6 flex items-center justify-between s-grad px-4 sm:px-6 py-4">
                            <h3 className="font-bold text-white flex items-center gap-2 text-base">
                                <Crop className="w-5 h-5 text-white/90" />
                                Precise Manual Crop:{" "}
                                {cropSide === "front"
                                    ? "Front Side"
                                    : "Back Side"}
                            </h3>
                            <button
                                onClick={() => setIsCropModalOpen(false)}
                                className="text-white/80 hover:text-white p-1.5 rounded-md hover:bg-white/15"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Split layout: Selector boundaries on left, Live Crop Preview on right */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                            {/* Left Side: Original Image Selector Shroud */}
                            <div className="flex flex-col gap-3">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                                    Adjust Crop Window
                                </span>
                                <div className="bg-slate-950 rounded overflow-hidden p-4 flex items-center justify-center min-h-[260px] relative">
                                    <div ref={cropBoxRef} className="relative inline-block max-w-full max-h-[320px] touch-none select-none">
                                        <img
                                            src={
                                                cropSide === "front"
                                                    ? originalFrontImage || ""
                                                    : originalBackImage || ""
                                            }
                                            alt="Cropping guide workspace"
                                            className="max-w-full max-h-[300px] object-contain block opacity-90 select-none pointer-events-none rounded"
                                        />

                                        {/* Visual crop box overlays simulating shroud */}
                                        <div
                                            className="absolute bg-black/65 border-b border-dashed border-blue-400/80"
                                            style={{
                                                top: 0,
                                                left: 0,
                                                right: 0,
                                                height: `${cropTop}%`,
                                            }}
                                        />
                                        <div
                                            className="absolute bg-black/65 border-t border-dashed border-blue-400/80"
                                            style={{
                                                bottom: 0,
                                                left: 0,
                                                right: 0,
                                                height: `${cropBottom}%`,
                                            }}
                                        />
                                        <div
                                            className="absolute bg-black/65 border-r border-dashed border-blue-400/80"
                                            style={{
                                                top: `${cropTop}%`,
                                                bottom: `${cropBottom}%`,
                                                left: 0,
                                                width: `${cropLeft}%`,
                                            }}
                                        />
                                        <div
                                            className="absolute bg-black/65 border-l border-dashed border-blue-400/80"
                                            style={{
                                                top: `${cropTop}%`,
                                                bottom: `${cropBottom}%`,
                                                right: 0,
                                                width: `${cropRight}%`,
                                            }}
                                        />

                                        {/* Draggable crop window: drag inside to move, drag edges/corners to resize */}
                                        <div
                                            className="absolute border-2 border-[#00a6d6] shadow-[0_0_15px_rgba(99,102,241,0.5)] cursor-move touch-none"
                                            style={{
                                                top: `${cropTop}%`,
                                                bottom: `${cropBottom}%`,
                                                left: `${cropLeft}%`,
                                                right: `${cropRight}%`,
                                            }}
                                            onPointerDown={startCropDrag("move")}
                                            onPointerMove={moveCropDrag}
                                            onPointerUp={endCropDrag}
                                            onPointerCancel={endCropDrag}
                                        >
                                            {/* rule-of-thirds guide */}
                                            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                                                {Array.from({ length: 9 }).map((_, i) => (
                                                    <div key={i} className="border border-white/20" />
                                                ))}
                                            </div>

                                            {/* Edge handles */}
                                            {([
                                                ["n", "-top-3 left-4 right-4 h-6 sm:-top-2 sm:left-3 sm:right-3 sm:h-4 cursor-ns-resize", "left-1/2 top-1/2 h-1.5 w-8 -translate-x-1/2 -translate-y-1/2"],
                                                ["s", "-bottom-3 left-4 right-4 h-6 sm:-bottom-2 sm:left-3 sm:right-3 sm:h-4 cursor-ns-resize", "left-1/2 top-1/2 h-1.5 w-8 -translate-x-1/2 -translate-y-1/2"],
                                                ["w", "-left-3 top-4 bottom-4 w-6 sm:-left-2 sm:top-3 sm:bottom-3 sm:w-4 cursor-ew-resize", "left-1/2 top-1/2 h-8 w-1.5 -translate-x-1/2 -translate-y-1/2"],
                                                ["e", "-right-3 top-4 bottom-4 w-6 sm:-right-2 sm:top-3 sm:bottom-3 sm:w-4 cursor-ew-resize", "left-1/2 top-1/2 h-8 w-1.5 -translate-x-1/2 -translate-y-1/2"],
                                            ] as [string, string, string][]).map(([h, pos, grip]) => (
                                                <div
                                                    key={h}
                                                    className={`absolute touch-none ${pos}`}
                                                    onPointerDown={startCropDrag(h)}
                                                    onPointerMove={moveCropDrag}
                                                    onPointerUp={endCropDrag}
                                                    onPointerCancel={endCropDrag}
                                                >
                                                    <span className={`pointer-events-none absolute rounded-full bg-white  ring-1 ring-[#0077b6] ${grip}`} />
                                                </div>
                                            ))}

                                            {/* Corner handles */}
                                            {([
                                                ["nw", "-left-3.5 -top-3.5 sm:-left-2.5 sm:-top-2.5 cursor-nwse-resize"],
                                                ["ne", "-right-3.5 -top-3.5 sm:-right-2.5 sm:-top-2.5 cursor-nesw-resize"],
                                                ["sw", "-left-3.5 -bottom-3.5 sm:-left-2.5 sm:-bottom-2.5 cursor-nesw-resize"],
                                                ["se", "-right-3.5 -bottom-3.5 sm:-right-2.5 sm:-bottom-2.5 cursor-nwse-resize"],
                                            ] as [string, string][]).map(([h, pos]) => (
                                                <div
                                                    key={h}
                                                    className={`absolute h-7 w-7 sm:h-5 sm:w-5 touch-none ${pos}`}
                                                    onPointerDown={startCropDrag(h)}
                                                    onPointerMove={moveCropDrag}
                                                    onPointerUp={endCropDrag}
                                                    onPointerCancel={endCropDrag}
                                                >
                                                    <span className="pointer-events-none absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-sm border-2 border-[#0077b6] bg-white shadow" />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Side: LIVE RESULT PREVIEW (Ensures no blind crop) */}
                            <div className="flex flex-col gap-3">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                                    <Eye className="w-4 h-4 text-[color:var(--brand)]" />
                                    Live Crop Result Preview
                                </span>
                                <div className="bg-slate-100 rounded p-4 flex flex-col items-center justify-center min-h-[260px] border border-slate-200">
                                    {liveCropPreviewUrl ? (
                                        <div className="flex flex-col items-center">
                                            <img
                                                src={liveCropPreviewUrl}
                                                alt="Live crop preview output"
                                                className="max-w-full max-h-[220px] object-contain rounded shadow-lg border border-white"
                                            />
                                            <span className="text-[10px] font-semibold text-[color:var(--brand)] mt-2 bg-sky-50 px-2 py-0.5 rounded-md">
                                                Clean Edge Alignment Guaranteed
                                            </span>
                                        </div>
                                    ) : (
                                        <span className="text-slate-400 text-xs">
                                            Awaiting boundary inputs...
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Drag hint + live readout of how much is being cut from each side */}
                        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded border border-slate-150">
                            <div className="text-xs text-slate-600">
                                <span className="font-bold text-slate-700">Drag with the mouse:</span>{" "}
                                pull any edge or corner inward to cut that side, or drag inside the box to move it.
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-600">
                                <span className="rounded bg-white px-2 py-1 ring-1 ring-slate-200">Top {cropTop}%</span>
                                <span className="rounded bg-white px-2 py-1 ring-1 ring-slate-200">Bottom {cropBottom}%</span>
                                <span className="rounded bg-white px-2 py-1 ring-1 ring-slate-200">Left {cropLeft}%</span>
                                <span className="rounded bg-white px-2 py-1 ring-1 ring-slate-200">Right {cropRight}%</span>
                                <button
                                    type="button"
                                    onClick={resetCropWindow}
                                    className="rounded bg-slate-200 px-2.5 py-1 text-slate-700 hover:bg-slate-300"
                                >
                                    Reset
                                </button>
                            </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex justify-end gap-3 pt-2">
                            <button
                                onClick={() => setIsCropModalOpen(false)}
                                className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={applyManualCrop}
                                className="s-btn s-btn-primary px-6 py-2.5 text-sm"
                            >
                                <Check className="w-4 h-4" />
                                Apply Precise Crop
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <main className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8" style={{ paddingTop: "calc(var(--hh, 64px) + 2.5rem)" }}>
                <Link href="/" className="s-brand inline-flex items-center gap-1 text-sm font-semibold hover:underline">
                    ← Back to home
                </Link>
                <header className="mb-8 mt-4 max-w-2xl">
                    <span className="s-eyebrow">Free tool</span>
                    <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900/90 sm:text-4xl">Merge Two Image</h1>
                    <p className="mt-2 text-lg text-slate-900/60">
                        Add front and back of a card. Download one clean scan at real Aadhaar size, under 100 KB, as image and PDF.
                    </p>
                </header>

                <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
                    {/* LEFT: setup */}
                    <div className="space-y-6">
                        {/* 1. Photos + layout */}
                        <section className={`${card} p-5 sm:p-6`}>
                            <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                                <h2 className="font-bold text-slate-900/90">1. Add the photos</h2>
                                <div role="group" aria-label="Layout" className="inline-flex rounded-md bg-slate-100 p-1">
                                    {([
                                        ["horizontal", "Left → Right", "Side by side"],
                                        ["vertical", "Top → Bottom", "Stacked"],
                                    ] as ["horizontal" | "vertical", string, string][]).map(([value, title]) => {
                                        const active = layoutDirection === value;
                                        return (
                                            <button
                                                key={value}
                                                type="button"
                                                aria-pressed={active}
                                                onClick={() => {
                                                    setLayoutDirection(value);
                                                    setMergedImage(null);
                                                }}
                                                className={`flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-bold transition ${
                                                    active ? "bg-white text-[color:var(--brand)]  ring-1 ring-slate-200" : "text-slate-500 hover:text-slate-800"
                                                }`}
                                            >
                                                <span className={`flex gap-0.5 ${value === "vertical" ? "flex-col" : ""}`}>
                                                    <span className={`block rounded-[2px] ${value === "vertical" ? "h-1.5 w-4" : "h-3 w-2.5"} ${active ? "bg-[color:var(--brand)]" : "bg-slate-400"}`} />
                                                    <span className={`block rounded-[2px] ${value === "vertical" ? "h-1.5 w-4" : "h-3 w-2.5"} ${active ? "bg-sky-300" : "bg-slate-300"}`} />
                                                </span>
                                                {title}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className={`flex gap-3 ${isHorizontal ? "flex-col sm:flex-row" : "flex-col"}`}>
                                <div className={isHorizontal ? "sm:flex-1" : ""}>{renderSlot("front", 1)}</div>
                                {swapBtn}
                                <div className={isHorizontal ? "sm:flex-1" : ""}>{renderSlot("back", 2)}</div>
                            </div>

                            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                                <span>Tip: pick two files at once to fill front, then back.</span>
                                <label className="flex items-center gap-2 font-semibold text-slate-600">
                                    <input
                                        type="checkbox"
                                        checked={autoCutOnUpload}
                                        onChange={(e) => setAutoCutOnUpload(e.target.checked)}
                                        className="h-4 w-4 accent-[#0077b6]"
                                    />
                                    Auto-cut after upload
                                </label>
                            </div>
                        </section>

                        {/* Scan style */}
                        <section className={`${card} p-5 sm:p-6`}>
                            <h2 className="mb-4 font-bold text-slate-900/90">2. Scan style</h2>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                {([
                                    ["color", "Colour", "bg-gradient-to-br from-rose-400 via-amber-300 to-sky-400"],
                                    ["gray", "Grey", "bg-gradient-to-br from-slate-300 to-slate-500"],
                                    ["bw", "Black & white", "bg-[linear-gradient(90deg,#fff_50%,#0f172a_50%)]"],
                                    ["original", "Original", "bg-[repeating-conic-gradient(#e2e8f0_0_25%,#fff_0_50%)] bg-[length:10px_10px]"],
                                ] as [ScanMode, string, string][]).map(([mode, label, swatch]) => {
                                    const active = scanMode === mode;
                                    return (
                                        <button
                                            key={mode}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => {
                                                setScanMode(mode);
                                                setMergedImage(null);
                                            }}
                                            className={`flex flex-col items-center gap-2 rounded-md p-3 text-sm font-bold transition ${
                                                active
                                                    ? "bg-sky-50 text-[color:var(--brand)] ring-2 ring-[color:var(--brand)]"
                                                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-sky-300"
                                            }`}
                                        >
                                            <span className={`h-10 w-full rounded-md ring-1 ring-black/5 ${swatch}`} />
                                            {label}
                                        </button>
                                    );
                                })}
                            </div>

                            <details className="group mt-5 border-t border-slate-100 pt-4">
                                <summary className="flex cursor-pointer select-none list-none items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[color:var(--brand)]">
                                    <Settings className="h-4 w-4" /> More options
                                </summary>
                                <div className="mt-4 space-y-5">
                                    <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                                        <input
                                            type="checkbox"
                                            checked={cardFit}
                                            onChange={(e) => {
                                                setCardFit(e.target.checked);
                                                setMergedImage(null);
                                            }}
                                            className="h-4 w-4 accent-[#0077b6]"
                                        />
                                        Aadhaar card size (85.6 × 54 mm, both sides equal)
                                    </label>

                                    <div>
                                        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Page format</p>
                                        <div className="grid grid-cols-2 gap-2">
                                            {([
                                                ["fit", "Tight fit"],
                                                ["a4", "A4 page"],
                                            ] as ["fit" | "a4", string][]).map(([v, label]) => (
                                                <button
                                                    key={v}
                                                    type="button"
                                                    aria-pressed={paperSize === v}
                                                    onClick={() => {
                                                        setPaperSize(v);
                                                        setMergedImage(null);
                                                    }}
                                                    className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                                                        paperSize === v
                                                            ? "bg-[color:var(--brand)] text-white"
                                                            : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                                                    }`}
                                                >
                                                    {label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <label className="block text-xs font-bold text-slate-600">
                                            Margin: {paddingSize}px
                                            <input
                                                type="range"
                                                min={0}
                                                max={100}
                                                value={paddingSize}
                                                onChange={(e) => {
                                                    setPaddingSize(parseInt(e.target.value));
                                                    setMergedImage(null);
                                                }}
                                                className="mt-1 w-full accent-[#0077b6]"
                                            />
                                        </label>
                                        <label className="block text-xs font-bold text-slate-600">
                                            Gap: {gapSize}px
                                            <input
                                                type="range"
                                                min={0}
                                                max={100}
                                                value={gapSize}
                                                onChange={(e) => {
                                                    setGapSize(parseInt(e.target.value));
                                                    setMergedImage(null);
                                                }}
                                                className="mt-1 w-full accent-[#0077b6]"
                                            />
                                        </label>
                                    </div>

                                    <div className="space-y-3 rounded-md bg-slate-50 p-3 ring-1 ring-slate-200">
                                        <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                                            <input
                                                type="checkbox"
                                                checked={borderOn}
                                                onChange={(e) => {
                                                    setBorderOn(e.target.checked);
                                                    setMergedImage(null);
                                                }}
                                                className="h-4 w-4 accent-[#0077b6]"
                                            />
                                            Border around each card
                                        </label>
                                        {borderOn && (
                                            <div className="grid grid-cols-2 items-end gap-4">
                                                <label className="block text-xs font-bold text-slate-600">
                                                    Border width: {borderWidth}px
                                                    <input
                                                        type="range"
                                                        min={1}
                                                        max={12}
                                                        value={borderWidth}
                                                        onChange={(e) => {
                                                            setBorderWidth(parseInt(e.target.value));
                                                            setMergedImage(null);
                                                        }}
                                                        className="mt-1 w-full accent-[#0077b6]"
                                                    />
                                                </label>
                                                <label className="flex items-center gap-3 text-xs font-bold text-slate-600">
                                                    Border colour
                                                    <input
                                                        type="color"
                                                        value={borderColor}
                                                        onChange={(e) => {
                                                            setBorderColor(e.target.value);
                                                            setMergedImage(null);
                                                        }}
                                                        className="h-8 w-12 cursor-pointer rounded border border-slate-300"
                                                    />
                                                </label>
                                            </div>
                                        )}
                                    </div>

                                    <label className="flex items-center gap-3 text-xs font-bold text-slate-600">
                                        Page colour
                                        <input
                                            type="color"
                                            value={backgroundColor}
                                            onChange={(e) => {
                                                setBackgroundColor(e.target.value);
                                                setMergedImage(null);
                                            }}
                                            className="h-8 w-10 cursor-pointer rounded border border-slate-200"
                                        />
                                        <span className="font-mono uppercase text-slate-500">{backgroundColor}</span>
                                    </label>
                                </div>
                            </details>
                        </section>
                    </div>

                    {/* RIGHT: result */}
                    <aside className="space-y-4 lg:sticky lg:top-32">
                        <section className={`${card} p-5 sm:p-6`}>
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <h2 className="font-bold text-slate-900/90">Merged result</h2>
                                {mergedSizeKb !== null && (
                                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${mergedSizeKb <= 100 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                                        {mergedSizeKb} KB
                                    </span>
                                )}
                            </div>

                            <div className="flex min-h-[220px] items-center justify-center rounded-md bg-slate-100 p-3 ring-1 ring-slate-200">
                                {mergedImage ? (
                                    <img
                                        src={mergedImage}
                                        alt="Merged front and back preview"
                                        className="max-h-[560px] w-full object-contain bg-white shadow-lg"
                                    />
                                ) : (
                                    <p className="p-4 text-center text-sm text-slate-500">Add both photos, then press Merge.</p>
                                )}
                            </div>

                            <button
                                type="button"
                                disabled={!frontImage || !backImage || isMerging}
                                onClick={generateMergedDocument}
                                className="s-btn s-btn-primary mt-4 w-full px-5 py-3.5 text-base disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {isMerging ? (
                                    <>
                                        <RefreshCw className="h-5 w-5 animate-spin" /> Working...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="h-5 w-5" /> Merge, scan &amp; compress
                                    </>
                                )}
                            </button>

                            {mergedImage && (
                                <div className="mt-3 space-y-3">
                                    {(() => {
                                        const { w, h, cardPx } = mergedMeta;
                                        if (!w || !h) return null;
                                        const dpi = cardPx / (85.6 / 25.4);
                                        const mmW = (w * 85.6) / cardPx;
                                        const mmH = (h * 85.6) / cardPx;
                                        // same placement as the PDF / print output: A4, 10 mm from the top-left
                                        let widthMm = cardFit ? mmW : 190;
                                        widthMm = Math.min(widthMm, 190);
                                        if ((widthMm * h) / w > 277) widthMm = (277 * w) / h;
                                        return (
                                            <>
                                                {cardFit && (
                                                    <div className="rounded-md bg-sky-50 p-3 text-center text-xs font-semibold text-sky-900 ring-1 ring-sky-100">
                                                        Each card: <b>85.6 × 54 mm</b> · saved at <b>{Math.round(dpi)} dpi</b>
                                                        <br />
                                                        Whole image prints at <b>{mmW.toFixed(1)} × {mmH.toFixed(1)} mm</b>
                                                    </div>
                                                )}
                                                <div className="rounded-md bg-slate-50 p-3 ring-1 ring-slate-200">
                                                    <p className="mb-2 text-center text-[11px] font-bold uppercase tracking-wide text-slate-500">PDF page preview (A4)</p>
                                                    <div className="relative mx-auto aspect-[210/297] w-[140px] bg-white ring-1 ring-slate-300">
                                                        <img
                                                            src={mergedImage}
                                                            alt=""
                                                            className="absolute"
                                                            style={{ left: `${(10 / 210) * 100}%`, top: `${(10 / 297) * 100}%`, width: `${(widthMm / 210) * 100}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            </>
                                        );
                                    })()}
                                    <button
                                        type="button"
                                        onClick={downloadBoth}
                                        className="s-btn w-full bg-emerald-600 px-5 py-3 text-sm text-white hover:bg-emerald-700"
                                    >
                                        <Download className="h-4 w-4" /> Save image + PDF
                                    </button>
                                    <button
                                        type="button"
                                        onClick={printMergedDocument}
                                        className="s-btn w-full bg-[color:var(--brand)] px-5 py-3 text-sm text-white hover:brightness-110"
                                    >
                                        <Printer className="h-4 w-4" /> Print directly
                                    </button>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            type="button"
                                            onClick={downloadFinalDocument}
                                            className="s-btn bg-slate-100 px-4 py-2.5 text-sm text-slate-700 ring-1 ring-slate-200 hover:bg-slate-200"
                                        >
                                            <Download className="h-4 w-4" /> JPG
                                        </button>
                                        <button
                                            type="button"
                                            onClick={downloadPdfDocument}
                                            className="s-btn bg-slate-100 px-4 py-2.5 text-sm text-slate-700 ring-1 ring-slate-200 hover:bg-slate-200"
                                        >
                                            <FileText className="h-4 w-4" /> PDF
                                        </button>
                                    </div>
                                    <p className="text-center text-[11px] text-slate-500">
                                        Both start from the top-left corner and run left to right.
                                    </p>
                                </div>
                            )}

                            <p className="mt-3 text-center text-xs text-slate-500">
                                Your photos stay on your device. Nothing is uploaded.
                            </p>
                        </section>
                    </aside>
                </div>
            </main>

            {/* Hidden processing HTML5 Canvas Workspace */}
            <canvas ref={canvasRef} className="hidden" />
            {/* Hidden offscreen canvas for modal real-time crop compilation */}
            <canvas ref={modalPreviewCanvasRef} className="hidden" />
        </div>
    );
}
