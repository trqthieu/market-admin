"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { X } from "lucide-react";
import { Promotion } from "@/lib/api-services";

interface PromotionFormProps {
  promotion?: Promotion | null;
  onSubmit: (promotion: Omit<Promotion, "_id" | "active" | "usedBy">) => void;
  onCancel: () => void;
}

export function PromotionForm({
  promotion,
  onSubmit,
  onCancel,
}: PromotionFormProps) {
  const [formData, setFormData] = useState({
    code: promotion?.code || "",
    discountType: promotion?.discountType || "percent",
    discountValue: promotion?.discountValue || 0,
    quantity: promotion?.quantity || 0,
    startAt: promotion?.startAt || "",
    endAt: promotion?.endAt || "",
  });

  const isInactive = promotion?.active === false;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isInactive) {
      const payload = {
        ...formData,
        startAt: formData.startAt
          ? new Date(formData.startAt).toISOString()
          : undefined,
        endAt: formData.endAt
          ? new Date(formData.endAt).toISOString()
          : undefined,
      };
      onSubmit(payload);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>
                {promotion ? "View Promotion" : "Add New Promotion"}
              </CardTitle>
              <CardDescription>
                {promotion
                  ? isInactive
                    ? "This promotion is inactive and cannot be updated"
                    : "Update promotion information"
                  : "Create a new promotion"}
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onCancel}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code">Promotion Code</Label>
              <Input
                id="code"
                value={formData.code}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, code: e.target.value }))
                }
                placeholder="Enter promotion code"
                required
                disabled={isInactive}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="discountType">Discount Type</Label>
              <Select
                value={formData.discountType}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, discountType: value }))
                }
                disabled={isInactive}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select discount type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percent">Percent</SelectItem>
                  <SelectItem value="fixed">Fixed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                min={0}
                value={formData.quantity}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    quantity: Number(e.target.value),
                  }))
                }
                placeholder="Enter discount value"
                required
                disabled={isInactive}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="discountValue">Discount Value</Label>
              <Input
                id="discountValue"
                type="number"
                min={0}
                value={formData.discountValue}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    discountValue: Number(e.target.value),
                  }))
                }
                placeholder="Enter discount value"
                required
                disabled={isInactive}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="startAt">Start Date</Label>
              <Input
                id="startAt"
                type="date"
                value={formData.startAt?.split("T")[0] || ""}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, startAt: e.target.value }))
                }
                disabled={isInactive}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endAt">End Date</Label>
              <Input
                id="endAt"
                type="date"
                value={formData.endAt?.split("T")[0] || ""}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, endAt: e.target.value }))
                }
                disabled={isInactive}
              />
            </div>

            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={onCancel}>
                Close
              </Button>
              {!isInactive && (
                <Button type="submit">
                  {promotion ? "Update Promotion" : "Create Promotion"}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
