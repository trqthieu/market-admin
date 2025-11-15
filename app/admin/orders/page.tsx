"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { orderService, Order } from "@/lib/api-services";
import { Label } from "@radix-ui/react-label";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState<string>("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await orderService.getAll({
          page,
          search: searchTerm,
        });
        setOrders(response.data.data);
        setTotalPages(response.data.totalPages);
      } catch (error) {
        console.error("Error fetching orders:", error);
      }
    };

    fetchOrders();
  }, [page, searchTerm]);

  const handleStatusUpdate = async () => {
    if (!selectedOrder) return;
    try {
      await orderService.updateStatus(selectedOrder._id!, { status });
      setOrders(
        orders.map((o) => (o._id === selectedOrder._id ? { ...o, status } : o))
      );
      setSelectedOrder({ ...selectedOrder, status });
    } catch (error) {
      console.error("Failed to update order status:", error);
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
      </div>

      <div className="relative max-w-sm">
        <Input
          placeholder="Search orders..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPage(1);
          }}
        />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length > 0 ? (
              orders.map((order) => (
                <TableRow
                  key={order._id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => {
                    setSelectedOrder(order);
                    setStatus(order.status);
                  }}
                >
                  <TableCell>
                    {typeof order.userId === "string"
                      ? order?.userId
                      : `${order?.userId?.name}`}
                  </TableCell>
                  <TableCell>{order.items.length}</TableCell>
                  <TableCell>{order.total}</TableCell>
                  <TableCell>{order.status}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-6">
                  No orders found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex justify-center mt-6 space-x-2">
        <Button
          variant="outline"
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          Previous
        </Button>
        <span className="px-2 py-1 text-sm">
          Page {page} of {totalPages}
        </span>
        <Button
          variant="outline"
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
        >
          Next
        </Button>
      </div>

      {/* Order Detail Dialog */}
      <Dialog
        open={!!selectedOrder}
        onOpenChange={() => setSelectedOrder(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4">
              <p>
                <strong>User:</strong>{" "}
                {typeof selectedOrder.userId === "string"
                  ? selectedOrder?.userId
                  : `${selectedOrder?.userId.name} (${selectedOrder?.userId?.email})`}
              </p>
              <p>
                <strong>Subtotal:</strong> {selectedOrder.subtotal}
              </p>
              <p>
                <strong>Total:</strong> {selectedOrder.total}
              </p>
              <p>
                <strong>Discount:</strong> {selectedOrder.discountAmount}
              </p>
              <p>
                <strong>Promotion Code:</strong>{" "}
                {typeof selectedOrder.promotionId === "string"
                  ? selectedOrder?.promotionId
                  : `${selectedOrder?.promotionId?.code}`}
              </p>

              <div>
                <p>
                  <strong>Items:</strong>
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border">
                    <thead>
                      <tr>
                        <th className="border px-2 py-1">Product</th>
                        <th className="border px-2 py-1">Quantity</th>
                        <th className="border px-2 py-1">Price</th>
                        <th className="border px-2 py-1">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items.map((item, idx) => (
                        <tr key={idx} className="hover:bg-gray-100">
                          <td className="border px-2 py-1">
                            {typeof item.productId === "string"
                              ? item?.productId
                              : `${item?.productId?.name}`}
                          </td>
                          <td className="border px-2 py-1">{item.quantity}</td>
                          <td className="border px-2 py-1">{item.price}</td>
                          <td className="border px-2 py-1">{item.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-2">
                <p>
                  <strong>Status:</strong>
                </p>
                <Select
                  value={status}
                  onValueChange={(value: string) => setStatus(value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      "pending",
                      "paid",
                      "shipping",
                      "completed",
                      "cancelled",
                    ].map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedOrder(null)}
                >
                  Close
                </Button>
                <Button type="button" onClick={handleStatusUpdate}>
                  Update Status
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
