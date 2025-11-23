'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { promotionService, Promotion } from '@/lib/api-services';
import { PromotionForm } from '@/components/promotion-form';

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const fetchPromotions = async () => {
      try {
        const response = await promotionService.getAll({ page, search: searchTerm });
        setPromotions(response.data.data);
        setTotalPages(response.data.totalPages);
      } catch (error) {
        console.error('Error fetching promotions:', error);
      }
    };
    fetchPromotions();
  }, [page, searchTerm]);

  const handleAddPromotion = async (data: Omit<Promotion, '_id'>) => {
    // Force active true on creation
    const result = await promotionService.create({ ...data });
    setPromotions([result.data, ...promotions]);
    setIsFormOpen(false);
  };

  const handleEditPromotion = async (data: Omit<Promotion, '_id'>) => {
    if (!editingPromotion?._id) return;
    // Do not allow modifying active
    await promotionService.update(editingPromotion._id, data);
    setPromotions(promotions.map(p => p._id === editingPromotion._id ? { ...p, ...data } : p));
    setEditingPromotion(null);
    setIsFormOpen(false);
  };

  const handleDeletePromotion = async (id?: string) => {
    if (!id) return;
    await promotionService.delete(id);
    setPromotions(promotions.filter(p => p._id !== id));
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Promotions</h1>
          <p className="text-muted-foreground">Manage your promotions</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Promotion
        </Button>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search promotions..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
            className="pl-8"
          />
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Value</TableHead>
              <TableHead>Start Date</TableHead>
              <TableHead>End Date</TableHead>
              <TableHead>Active</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {promotions.length > 0 ? (
              promotions.map(p => (
                <TableRow key={p._id}>
                  <TableCell>{p.code}</TableCell>
                  <TableCell>{p.discountType}</TableCell>
                  <TableCell>{p.quantity}</TableCell>
                  <TableCell>{p.discountValue}</TableCell>
                  <TableCell>{p.startAt ? new Date(p.startAt).toLocaleDateString() : 'N/A'}</TableCell>
                  <TableCell>{p.endAt ? new Date(p.endAt).toLocaleDateString() : 'N/A'}</TableCell>
                  <TableCell>{p.active ? 'Yes' : 'No'}</TableCell>
                  <TableCell className="flex space-x-1">
                    <Button variant="ghost" size="sm" onClick={() => { setEditingPromotion(p); setIsFormOpen(true); }}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDeletePromotion(p._id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-6">
                  No promotions found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex justify-center mt-6 space-x-2">
        <Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
        <span className="px-2 py-1 text-sm">Page {page} of {totalPages}</span>
        <Button variant="outline" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next</Button>
      </div>

      {isFormOpen && (
        <PromotionForm
          promotion={editingPromotion}
          onSubmit={editingPromotion ? handleEditPromotion : handleAddPromotion}
          onCancel={() => { setIsFormOpen(false); setEditingPromotion(null); }}
        />
      )}
    </div>
  );
}
