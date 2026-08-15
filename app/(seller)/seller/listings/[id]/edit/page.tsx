"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/components/ui/ToastContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { ArrowLeft, Save, Trash2, IndianRupee, MapPin, Image as ImageIcon, X } from "lucide-react";

export default function EditListingPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const { user, isAuthenticated, isLoading } = useAuth();
  const { success, error: toastError } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    title: "",
    categoryId: "",
    description: "",
    price: "",
    negotiable: false,
    condition: "GOOD",
    location: "",
    status: "ACTIVE",
    images: [] as { url: string; position: number }[],
  });

  const [imageInputUrl, setImageInputUrl] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [catRes, prodRes] = await Promise.all([
          fetch("/api/admin/categories"),
          fetch(`/api/products/${id}`),
        ]);

        const catJson = await catRes.json();
        const prodJson = await prodRes.json();

        if (catJson.success) setCategories(catJson.data);
        if (prodJson.success && prodJson.data) {
          const p = prodJson.data;
          setFormData({
            title: p.title,
            categoryId: p.categoryId,
            description: p.description,
            price: p.price.toString(),
            negotiable: Boolean(p.negotiable),
            condition: p.condition,
            location: p.location,
            status: p.status,
            images: p.images || [],
          });
        }
      } catch (err) {
        console.error("Failed to load product for editing", err);
      } finally {
        setLoading(false);
      }
    }

    if (id) loadData();
  }, [id]);

  const handleAddImage = () => {
    if (!imageInputUrl.trim()) return;
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, { url: imageInputUrl.trim(), position: prev.images.length }],
    }));
    setImageInputUrl("");
  };

  const handleRemoveImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        title: formData.title,
        categoryId: formData.categoryId,
        description: formData.description,
        price: parseFloat(formData.price),
        negotiable: formData.negotiable,
        condition: formData.condition,
        location: formData.location,
        status: formData.status,
        images: formData.images,
      };

      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to update listing.");
      }

      success("Listing changes saved successfully!", "Saved");
      router.push("/seller/listings");
    } catch (err: any) {
      toastError(err.message || "Failed to save listing.", "Error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <Link
          href="/seller/listings"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-indigo-600 mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Listings
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
          Edit Listing Details
        </h1>
      </div>

      <Card className="shadow-xl">
        <form onSubmit={handleSubmit}>
          <CardContent className="p-6 sm:p-8 space-y-5">
            <Input
              label="Product Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Category"
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                required
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id} className="text-gray-900 dark:text-white">
                    {c.name}
                  </option>
                ))}
              </Select>

              <Select
                label="Status"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                options={[
                  { value: "ACTIVE", label: "Active" },
                  { value: "SOLD", label: "Sold" },
                  { value: "DRAFT", label: "Draft" },
                  { value: "REMOVED", label: "Removed" },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Price (₹)"
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                leftIcon={<IndianRupee className="w-4 h-4" />}
                required
              />

              <Select
                label="Condition"
                value={formData.condition}
                onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                options={[
                  { value: "NEW", label: "Brand New" },
                  { value: "LIKE_NEW", label: "Like New" },
                  { value: "GOOD", label: "Good" },
                  { value: "FAIR", label: "Fair" },
                ]}
              />
            </div>

            <Input
              label="Location"
              placeholder="e.g. Austin, TX"
              leftIcon={<MapPin className="w-4 h-4" />}
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              required
            />

            <Textarea
              label="Description"
              rows={5}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />

            {/* Photos */}
            <div>
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1.5">
                Product Images
              </label>
              <div className="flex gap-2 mb-3">
                <Input
                  placeholder="Add image URL (https://...)"
                  value={imageInputUrl}
                  onChange={(e) => setImageInputUrl(e.target.value)}
                  leftIcon={<ImageIcon className="w-4 h-4" />}
                />
                <Button type="button" variant="secondary" onClick={handleAddImage}>
                  Add
                </Button>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                {formData.images.map((img, idx) => (
                  <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border group">
                    <img src={img.url} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-1 right-1 p-1 rounded-full bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800 p-6">
            <Link href="/seller/listings">
              <Button type="button" variant="outline" size="sm">
                Cancel
              </Button>
            </Link>

            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={saving}
              leftIcon={<Save className="w-4 h-4" />}
            >
              Save Changes
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
