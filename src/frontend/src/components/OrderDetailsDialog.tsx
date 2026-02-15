import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar, User, Package, Scale, IndianRupee, Clock, CheckCircle, Truck, Edit, Trash2 } from 'lucide-react';
import { useGetAllEmployees, useIsCallerAdmin } from '@/hooks/useQueries';
import type { Order, Material, OrderType, Status } from '../backend';

interface OrderDetailsDialogProps {
  order: Order;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function OrderDetailsDialog({ order, open, onOpenChange, onEdit, onDelete }: OrderDetailsDialogProps) {
  const { data: employees } = useGetAllEmployees();
  const { data: isAdmin } = useIsCallerAdmin();

  const getEmployeeName = (principal: any) => {
    if (!employees) return principal.toString();
    const employee = employees.find(e => e.principal.toString() === principal.toString());
    return employee ? employee.name : principal.toString();
  };

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp)).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatMaterial = (material: Material) => {
    return material.charAt(0).toUpperCase() + material.slice(1);
  };

  const formatOrderType = (orderType: OrderType) => {
    const formatted = orderType.replace(/([A-Z])/g, ' $1').trim();
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  };

  const getStatusBadge = (status: Status) => {
    const variants: Record<Status, { variant: 'default' | 'secondary' | 'outline' | 'destructive'; icon: any }> = {
      pending: { variant: 'outline', icon: Clock },
      inProgress: { variant: 'default', icon: Package },
      completed: { variant: 'secondary', icon: CheckCircle },
      delivered: { variant: 'secondary', icon: Truck },
    };

    const { variant, icon: Icon } = variants[status];
    return (
      <Badge variant={variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {status === 'inProgress' ? 'In Progress' : status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto bg-black">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Order Details - Bill #{order.id.toString()}</span>
            {getStatusBadge(order.status)}
          </DialogTitle>
          <DialogDescription>Complete information about this order</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <User className="h-4 w-4" />
              Customer Information
            </h3>
            <div className="grid gap-3 rounded-lg border border-amber-900/50 bg-black p-4">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Customer Name</span>
                <span className="text-sm font-medium">{order.customerName}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Phone Number</span>
                <span className="text-sm font-medium">{order.phoneNumber}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <Package className="h-4 w-4" />
              Order Information
            </h3>
            <div className="grid gap-3 rounded-lg border border-amber-900/50 bg-black p-4">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Order Date</span>
                <span className="text-sm font-medium">{formatDate(order.date)}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Material</span>
                <span className="text-sm font-medium">{formatMaterial(order.material)}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Item</span>
                <span className="text-sm font-medium">{order.item}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Order Type</span>
                <span className="text-sm font-medium">{formatOrderType(order.orderType)}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <Scale className="h-4 w-4" />
              Weight Details
            </h3>
            <div className="grid gap-3 rounded-lg border border-amber-900/50 bg-black p-4">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Exchange Weight</span>
                <span className="text-sm font-medium">{order.weightInfo.exchangeWeight.toFixed(2)} g</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Deduct Weight</span>
                <span className="text-sm font-medium">{order.weightInfo.deductWeight.toFixed(2)} g</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Added Weight</span>
                <span className="text-sm font-medium">{order.weightInfo.addedWeight.toFixed(2)} g</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm font-semibold">Total Weight</span>
                <span className="text-sm font-bold text-amber-400">
                  {order.weightInfo.totalWeight.toFixed(2)} g
                </span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <IndianRupee className="h-4 w-4" />
              Cost Details
            </h3>
            <div className="grid gap-3 rounded-lg border border-amber-900/50 bg-black p-4">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Rate per Gram</span>
                <span className="text-sm font-medium">₹{order.amountInfo.ratePerGram.toLocaleString()}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Material Cost</span>
                <span className="text-sm font-medium">₹{order.amountInfo.materialCost.toLocaleString()}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Making Charge</span>
                <span className="text-sm font-medium">₹{order.amountInfo.makingCharge.toLocaleString()}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Other Charge</span>
                <span className="text-sm font-medium">₹{order.amountInfo.otherCharge.toLocaleString()}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm font-semibold">Total Cost</span>
                <span className="text-sm font-bold text-green-400">
                  ₹{order.amountInfo.totalCost.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <Calendar className="h-4 w-4" />
              Delivery & Assignment
            </h3>
            <div className="grid gap-3 rounded-lg border border-amber-900/50 bg-black p-4">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Delivery Date</span>
                <span className="text-sm font-medium">{formatDate(order.deliveryDate)}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Assigned To</span>
                <span className="text-sm font-medium">{getEmployeeName(order.assignTo)}</span>
              </div>
              {order.remarks && (
                <>
                  <Separator />
                  <div>
                    <span className="text-sm text-muted-foreground">Remarks</span>
                    <p className="mt-1 text-sm">{order.remarks}</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false);
              onEdit();
            }}
            className="gap-2"
          >
            <Edit className="h-4 w-4" />
            Edit Order
          </Button>
          {isAdmin && (
            <Button
              variant="destructive"
              onClick={() => {
                onOpenChange(false);
                onDelete();
              }}
              className="gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Delete Order
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
