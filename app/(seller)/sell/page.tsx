"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/components/ui/ToastContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/Card";
import {
  Check,
  ChevronRight,
  ChevronLeft,
  Upload,
  X,
  Sparkles,
  IndianRupee,
  MapPin,
  Image as ImageIcon,
  Tag,
  FileText,
  AlertCircle,
  CheckCircle2,
  Package,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

export default function SellProductPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuth();
  const { success, error: toastError, info } = useToast();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [published, setPublished] = useState(false);
  const [categories, setCategories] = useState<CategoryOption[]>([]);

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    categoryId: "",
    description: "",
    price: "",
    negotiable: false,
    condition: "GOOD",
    city: "",
    area: "",
    images: [] as { url: string; position: number }[],
  });

  const [imageInputUrl, setImageInputUrl] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      info("Please log in or create an account to post a listing.", "Authentication Required");
      router.push("/login?callbackUrl=/sell");
    }
  }, [isLoading, isAuthenticated, router, info]);

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch("/api/admin/categories");
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setCategories(json.data);
          if (json.data.length > 0 && !formData.categoryId) {
            setFormData((prev) => ({ ...prev, categoryId: json.data[0].id }));
          }
        }
      } catch (err) {
        console.error("Failed to load categories", err);
      }
    }
    loadCategories();
  }, []);

  const validateStep = (currentStep: number): boolean => {
    const errors: Record<string, string> = {};

    if (currentStep === 1) {
      if (!formData.title.trim() || formData.title.length < 5) {
        errors.title = "Title must be at least 5 characters.";
      }
      if (!formData.categoryId) {
        errors.categoryId = "Please select a category.";
      }
      if (!formData.description.trim() || formData.description.length < 20) {
        errors.description = "Description must be at least 20 characters.";
      }
    } else if (currentStep === 2) {
      const priceNum = parseFloat(formData.price);
      if (isNaN(priceNum) || priceNum <= 0) {
        errors.price = "Please enter a valid price greater than ₹0.";
      }
    } else if (currentStep === 3) {
      if (!formData.condition) {
        errors.condition = "Please select a product condition.";
      }
    } else if (currentStep === 4) {
      if (formData.images.length === 0) {
        errors.images = "Please add at least 1 image.";
      }
    } else if (currentStep === 5) {
      if (!formData.city.trim()) {
        errors.city = "City is required.";
      }
      if (!formData.area.trim()) {
        errors.area = "Area / Neighborhood is required.";
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((prev) => Math.min(6, prev + 1));
    }
  };

  const handleBack = () => {
    setFieldErrors({});
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleAddImage = (urlToAdd?: string) => {
    const url = urlToAdd || imageInputUrl.trim();
    if (!url) return;
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      toastError("Please enter a valid HTTP or HTTPS image URL.", "Invalid URL");
      return;
    }

    if (formData.images.length >= 8) {
      toastError("Maximum 8 images allowed per product.", "Limit Reached");
      return;
    }

    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, { url, position: prev.images.length }],
    }));
    setImageInputUrl("");
    setFieldErrors((prev) => ({ ...prev, images: "" }));
  };

  const handleRemoveImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index).map((img, idx) => ({ ...img, position: idx })),
    }));
  };

  const handlePublish = async () => {
    if (!validateStep(1) || !validateStep(2) || !validateStep(3) || !validateStep(4) || !validateStep(5)) {
      toastError("Please complete all required fields before publishing.", "Incomplete Form");
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        title: formData.title,
        categoryId: formData.categoryId,
        description: formData.description,
        price: parseFloat(formData.price),
        negotiable: formData.negotiable,
        condition: formData.condition,
        location: `${formData.city.trim()}, ${formData.area.trim()}`,
        images: formData.images,
        status: "ACTIVE",
      };

      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to create product listing.");
      }

      setPublished(true);
      success("Your listing is now live across the marketplace!", "Listing Created");
      setTimeout(() => {
        router.push("/seller/dashboard");
      }, 2000);
    } catch (err: any) {
      toastError(err.message || "Failed to publish listing.", "Submission Error");
    } finally {
      setSubmitting(false);
    }
  };

  const sampleStockImages = [
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&auto=format&fit=crop&q=80",
  ];

  const stepsHeader = [
    { num: 1, label: "Basic Info" },
    { num: 2, label: "Price" },
    { num: 3, label: "Condition" },
    { num: 4, label: "Photos" },
    { num: 5, label: "Location" },
    { num: 6, label: "Review" },
  ];

  if (published) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="text-center p-8 rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-2xl max-w-md w-full flex flex-col items-center gap-4"
        >
          <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white">Listing Published!</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
            Your item is now live and discoverable by thousands of buyers. Redirecting to your dashboard...
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Header */}
      <div className="text-center max-w-xl mx-auto mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          Seller Listing Wizard
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          List an Item for Sale
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Complete the 6 simple steps below to publish your listing.
        </p>
      </div>

      {/* Progress Bar & Step Indicators */}
      <div className="mb-8 p-4 bg-white/70 dark:bg-gray-900/70 backdrop-blur-md rounded-3xl border border-gray-200/80 dark:border-gray-800/80 shadow-sm">
        <div className="grid grid-cols-6 gap-2">
          {stepsHeader.map((s) => {
            const isCompleted = step > s.num;
            const isCurrent = step === s.num;

            return (
              <button
                key={s.num}
                onClick={() => {
                  if (s.num < step) setStep(s.num);
                }}
                disabled={s.num > step}
                className="flex flex-col items-center gap-1.5 text-center group"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    isCompleted
                      ? "bg-emerald-600 text-white"
                      : isCurrent
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/30 scale-110"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-400"
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : s.num}
                </div>
                <span
                  className={`text-[11px] font-semibold hidden sm:inline ${
                    isCurrent
                      ? "text-indigo-600 dark:text-indigo-400 font-bold"
                      : isCompleted
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-gray-400"
                  }`}
                >
                  {s.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Wizard Card Body */}
      <Card className="shadow-xl border-gray-200/80 dark:border-gray-800/80 overflow-hidden">
        <CardContent className="p-6 sm:p-8">
          <AnimatePresence mode="wait">
            {/* Step 1: Basic Information */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div className="border-b border-gray-100 dark:border-gray-800 pb-3">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Step 1 — Basic Information</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Provide an enticing title, choose the best matching category, and describe the product.
                  </p>
                </div>

                <Input
                  label="Product Title"
                  placeholder="e.g. Sony PlayStation 5 Disc Edition + 2 Controllers"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  error={fieldErrors.title}
                  required
                />

                <Select
                  label="Category"
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  error={fieldErrors.categoryId}
                  required
                >
                  <option value="" disabled>Select a Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id} className="text-gray-900 dark:text-white">
                      {cat.name}
                    </option>
                  ))}
                </Select>

                <Textarea
                  label="Product Description"
                  placeholder="Describe key features, accessories included, reason for selling, cosmetic condition, etc..."
                  rows={5}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  error={fieldErrors.description}
                  helperText="Min. 20 characters. Be detailed to build buyer trust."
                  required
                />
              </motion.div>
            )}

            {/* Step 2: Price */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div className="border-b border-gray-100 dark:border-gray-800 pb-3">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Step 2 — Set Your Price</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Set a competitive price and indicate whether you are open to negotiation.
                  </p>
                </div>

                <Input
                  label="Asking Price (₹)"
                  type="number"
                  placeholder="2500"
                  leftIcon={<IndianRupee className="w-4 h-4" />}
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  error={fieldErrors.price}
                  required
                />

                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">Price Negotiable</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Allow buyers to submit counter-offers in messaging.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.negotiable}
                    onChange={(e) => setFormData({ ...formData, negotiable: e.target.checked })}
                    className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
                  />
                </div>
              </motion.div>
            )}

            {/* Step 3: Condition */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div className="border-b border-gray-100 dark:border-gray-800 pb-3">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Step 3 — Item Condition</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Accurately describe the physical and operational state of your product.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    { id: "NEW", title: "Brand New", desc: "Unopened original packaging, never used." },
                    { id: "LIKE_NEW", title: "Like New", desc: "Barely used, zero scratches or signs of wear." },
                    { id: "GOOD", title: "Good", desc: "Fully functional with minor cosmetic blemishes." },
                    { id: "FAIR", title: "Fair", desc: "Working condition with noticeable wear or patina." },
                  ].map((cond) => {
                    const isSelected = formData.condition === cond.id;
                    return (
                      <button
                        type="button"
                        key={cond.id}
                        onClick={() => setFormData({ ...formData, condition: cond.id })}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                          isSelected
                            ? "border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 shadow-md ring-2 ring-indigo-500/20"
                            : "border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 bg-white/70 dark:bg-gray-900/70"
                        }`}
                      >
                        <h4 className={`text-sm font-bold ${isSelected ? "text-indigo-700 dark:text-indigo-300" : "text-gray-900 dark:text-white"}`}>
                          {cond.title}
                        </h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {cond.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Step 4: Images */}
            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div className="border-b border-gray-100 dark:border-gray-800 pb-3">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Step 4 — Product Photos</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Add high-quality image URLs. The first image will be your main product cover.
                  </p>
                </div>

                {/* URL Input & Add */}
                <div className="flex gap-2">
                  <Input
                    placeholder="Paste direct image URL (https://...)"
                    value={imageInputUrl}
                    onChange={(e) => setImageInputUrl(e.target.value)}
                    error={fieldErrors.images}
                    leftIcon={<ImageIcon className="w-4 h-4" />}
                  />
                  <Button type="button" variant="secondary" onClick={() => handleAddImage()}>
                    Add Photo
                  </Button>
                </div>

                {/* Sample One-Click Stock Photos */}
                <div className="p-3 bg-gray-50 dark:bg-gray-800/40 rounded-2xl border border-gray-200 dark:border-gray-800">
                  <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">
                    Quick Sample Images (Click to add):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {sampleStockImages.map((sampleUrl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleAddImage(sampleUrl)}
                        className="w-14 h-14 rounded-xl overflow-hidden border border-gray-300 dark:border-gray-700 hover:scale-105 transition-transform"
                      >
                        <img src={sampleUrl} alt="Sample" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Uploaded Images Grid */}
                {formData.images.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    {formData.images.map((img, index) => (
                      <div
                        key={index}
                        className="relative aspect-square rounded-2xl overflow-hidden border-2 border-gray-200 dark:border-gray-700 group shadow-sm"
                      >
                        <img src={img.url} alt={`Upload ${index + 1}`} className="w-full h-full object-cover" />
                        <div className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-lg bg-black/60 text-white text-[10px] font-bold">
                          {index === 0 ? "Cover" : `#${index + 1}`}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(index)}
                          className="absolute top-1.5 right-1.5 p-1 rounded-full bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 border-2 border-dashed border-gray-300 dark:border-gray-800 rounded-2xl text-center text-gray-400">
                    <Upload className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-xs">No photos added yet. Paste a URL or click one of the samples above.</p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Step 5: Location */}
            {step === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div className="border-b border-gray-100 dark:border-gray-800 pb-3">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Step 5 — Location</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Specify where local buyers can meet you to inspect and collect the item.
                  </p>
                </div>

                <Input
                  label="City / State"
                  placeholder="e.g. Austin, TX"
                  leftIcon={<MapPin className="w-4 h-4" />}
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  error={fieldErrors.city}
                  required
                />

                <Input
                  label="Area / Neighborhood"
                  placeholder="e.g. Downtown / South Congress"
                  leftIcon={<MapPin className="w-4 h-4" />}
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  error={fieldErrors.area}
                  required
                />
              </motion.div>
            )}

            {/* Step 6: Review & Publish */}
            {step === 6 && (
              <motion.div
                key="step6"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="border-b border-gray-100 dark:border-gray-800 pb-3">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Step 6 — Review Listing</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Double-check your information before publishing your listing.
                  </p>
                </div>

                {/* Summary Box */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-5 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-200 dark:border-gray-700">
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-gray-200 dark:bg-gray-700">
                    {formData.images[0]?.url ? (
                      <img src={formData.images[0].url} alt="Review cover" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                    )}
                  </div>

                  <div className="md:col-span-2 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-black text-gray-900 dark:text-white">
                          ₹{formData.price}
                        </span>
                        {formData.negotiable && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                            Negotiable
                          </span>
                        )}
                      </div>
                      <h4 className="text-lg font-bold text-gray-900 dark:text-white mt-1">{formData.title}</h4>
                      <p className="text-xs text-gray-600 dark:text-gray-300 mt-2 line-clamp-3">
                        {formData.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-4 text-xs text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-200/80 dark:border-gray-700/80">
                      <span>Condition: <strong>{formData.condition}</strong></span>
                      <span>Location: <strong>{formData.city}, {formData.area}</strong></span>
                      <span>Photos: <strong>{formData.images.length} images</strong></span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>

        {/* Wizard Footer Navigation */}
        <CardFooter className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800 p-6 bg-gray-50/50 dark:bg-gray-900/50">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleBack}
            disabled={step === 1 || submitting}
            leftIcon={<ChevronLeft className="w-4 h-4" />}
          >
            Previous
          </Button>

          {step < 6 ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleNext}
              rightIcon={<ChevronRight className="w-4 h-4" />}
            >
              Continue to Step {step + 1}
            </Button>
          ) : (
            <Button
              type="button"
              variant="accent"
              size="lg"
              onClick={handlePublish}
              isLoading={submitting}
              leftIcon={<Sparkles className="w-4 h-4" />}
            >
              Publish Listing Now
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
