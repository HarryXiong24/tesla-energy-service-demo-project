import { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { Save } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Field, FieldLabel } from '@/components/ui/field';
import { siteConfigureStore } from '@/stores/sit-configure-store';
import { userStore } from '@/stores';
import { createPlan, updatePlan, type PlanParams } from '@/api/plan';
import AuthDialog from '@/components/common/auth-dialog';

const SavePlanDialog = observer(() => {
  const [open, setOpen] = useState(false);
  const [openAuthDialog, setOpenAuthDialog] = useState(false);
  const [planName, setPlanName] = useState(siteConfigureStore.currentPlanName || '');
  const [loading, setLoading] = useState(false);

  const isEditing = siteConfigureStore.currentPlanId !== null;

  const handleSave = async () => {
    const name = planName.trim();
    if (!name) {
      toast.error('Please enter a plan name');
      return;
    }

    setLoading(true);
    try {
      const data: PlanParams = {
        name,
        megapack_xl: siteConfigureStore.counts.megapack_xl,
        megapack_2: siteConfigureStore.counts.megapack_2,
        megapack: siteConfigureStore.counts.megapack,
        powerpack: siteConfigureStore.counts.powerpack,
        transformers: siteConfigureStore.transformers,
        cost: siteConfigureStore.totalCost,
        energy: siteConfigureStore.totalEnergy,
        area: siteConfigureStore.totalArea,
      };

      if (isEditing && siteConfigureStore.currentPlanId) {
        // update existing plan
        const res = await updatePlan(siteConfigureStore.currentPlanId, data);
        if (res.status === 0 && res.data) {
          siteConfigureStore.currentPlanName = name;
          toast.success('Plan updated successfully');
          setOpen(false);
        } else {
          toast.error(res.message || 'Failed to update plan');
        }
      } else {
        // create new plan
        const res = await createPlan(data);
        if (res.status === 0 && res.data) {
          siteConfigureStore.currentPlanId = res.data.id;
          siteConfigureStore.currentPlanName = name;
          toast.success('Plan saved successfully');
          setOpen(false);
        } else {
          toast.error(res.message || 'Failed to save plan');
        }
      }
    } catch (error) {
      console.error('Save plan failed:', error);
      toast.error('Failed to save plan');
    } finally {
      setLoading(false);
    }
  };

  // if not logged in, show auth dialog
  if (!userStore.user) {
    return (
      <div>
        <AuthDialog open={openAuthDialog} setOpen={setOpenAuthDialog}>
          <Button className="w-full" variant="outline" onClick={() => setOpenAuthDialog(true)}>
            <Save className="mr-1 h-4 w-4" />
            Save Plan
          </Button>
        </AuthDialog>
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          key="update-plan"
          variant="default"
          disabled={!siteConfigureStore.hasDevices}
          onClick={() => {
            setOpen(true);
          }}
        >
          <Save className="mr-1 h-4 w-4" />
          {isEditing ? 'Update Plan' : 'Save Plan'}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Update Plan' : 'Save Plan'}</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <Field>
            <FieldLabel htmlFor="plan-name">Plan Name</FieldLabel>
            <Input
              id="plan-name"
              placeholder="e.g. My First Plan"
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              autoFocus
            />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? 'Saving...' : isEditing ? 'Update' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
});

export default SavePlanDialog;
