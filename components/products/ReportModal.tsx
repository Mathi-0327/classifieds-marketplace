"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastContext";
import { Flag, AlertTriangle } from "lucide-react";

export interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string;
  productTitle: string;
}

export function ReportModal({ isOpen, onClose, productId, productTitle }: ReportModalProps) {
  const { success, error: toastError } = useToast();
  const [reason, setReason] = useState("FRAUD");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const reportReasons = [
    { value: "FRAUD", label: "Suspected Fraud / Scam" },
    { value: "SPAM", label: "Spam or Duplicate Post" },
    { value: "FAKE_PRODUCT", label: "Counterfeit / Fake Product" },
    { value: "INAPPROPRIATE", label: "Inappropriate / Offensive Content" },
    { value: "INCORRECT_INFO", label: "Incorrect / Misleading Information" },
    { value: "OTHER", label: "Other Violation" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          reason,
          description,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to submit report.");
      }

      success("Thank you for keeping our marketplace safe. Our moderators will review this listing.", "Report Submitted");
      setDescription("");
      onClose();
    } catch (err: any) {
      toastError(err.message || "Failed to submit report.", "Submission Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Report This Listing"
      description={`Report issues regarding "${productTitle}"`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
            Please select the specific reason why this ad violates community guidelines. False reporting may affect your account status.
          </p>
        </div>

        <Select
          label="Reason for Report"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          options={reportReasons}
          required
        />

        <Textarea
          label="Detailed Description (Optional)"
          placeholder="Provide any additional details or evidence to assist our moderation team..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
        />

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="danger"
            size="sm"
            isLoading={loading}
            leftIcon={<Flag className="w-4 h-4" />}
          >
            Submit Report
          </Button>
        </div>
      </form>
    </Modal>
  );
}
