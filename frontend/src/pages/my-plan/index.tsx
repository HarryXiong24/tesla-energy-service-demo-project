import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import dayjs from 'dayjs';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { type Plan, getPlans, deletePlan } from '@/api/plan';
import { siteConfigureStore } from '@/stores/sit-configure-store';

const MyPlanPage = () => {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Plan | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchPlans = async () => {
    setLoading(true);
    try {
      const res = await getPlans();
      if (res.status === 0 && res.data) {
        setPlans(res.data);
      }
    } catch (error) {
      console.error('Failed to fetch plans:', error);
      toast.error('Failed to load plans');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleCreate = () => {
    siteConfigureStore.reset();
    navigate('/');
  };

  const handleEdit = (plan: Plan) => {
    siteConfigureStore.loadPlan(plan);
    navigate('/');
  };

  const handleDelete = async () => {
    if (!deleteTarget) {
      return;
    }

    setDeleting(true);
    try {
      const res = await deletePlan(deleteTarget.id);
      if (res.status === 0) {
        setPlans((prev) => prev.filter((p) => p.id !== deleteTarget.id));
        // if the deleted plan is currently loaded, reset the store
        if (siteConfigureStore.currentPlanId === deleteTarget.id) {
          siteConfigureStore.reset();
        }
        toast.success('Plan deleted successfully');
      } else {
        toast.error(res.message || 'Failed to delete plan');
      }
    } catch (error) {
      console.error('Failed to delete plan:', error);
      toast.error('Failed to delete plan');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">My Site Plans</h1>
          <p className="text-muted-foreground py-2 text-sm">View and manage your saved site configurations.</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-1 h-4 w-4" />
          New Plan
        </Button>
      </div>

      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
        </div>
      ) : plans.length === 0 ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed">
          <p className="text-muted-foreground">No saved plans yet.</p>
          <Button variant="outline" onClick={handleCreate}>
            <Plus className="mr-1 h-4 w-4" />
            Create your first plan
          </Button>
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table className="p-4 text-left">
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Megapack XL</TableHead>
                <TableHead>Megapack 2</TableHead>
                <TableHead>Megapack</TableHead>
                <TableHead>PowerPack</TableHead>
                <TableHead>Transformers</TableHead>
                <TableHead>Total Cost</TableHead>
                <TableHead>Energy</TableHead>
                <TableHead>Area</TableHead>
                <TableHead>Saved Time</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plans.map((plan) => (
                <TableRow key={plan.id}>
                  <TableCell>{plan.id}</TableCell>
                  <TableCell>{plan.name}</TableCell>
                  <TableCell>{plan.megapack_xl}</TableCell>
                  <TableCell>{plan.megapack_2}</TableCell>
                  <TableCell>{plan.megapack}</TableCell>
                  <TableCell>{plan.powerpack}</TableCell>
                  <TableCell>{plan.transformers}</TableCell>
                  <TableCell>${plan.cost.toLocaleString()}</TableCell>
                  <TableCell>{plan.energy} MWh</TableCell>
                  <TableCell>{plan.area.toLocaleString()} ft²</TableCell>
                  <TableCell>{dayjs(plan.created_at).format('MM/DD/YYYY HH:mm')}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(plan)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive h-8 w-8"
                        onClick={() => {
                          setDeleteTarget(plan);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          return !open && setDeleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Delete Plan</DialogTitle>
            <DialogDescription>
              <p>
                Are you sure you want to delete <span className="font-semibold">"{deleteTarget?.name}"</span>?
              </p>
              <p className="pt-2">This action cannot be undone.</p>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MyPlanPage;
