import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Wrench } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { useSaveRepairEntry, useGetAllEmployees } from '@/hooks/useQueries';
import { Material, Status } from '../backend';
import { Principal } from '@dfinity/principal';
import { Skeleton } from '@/components/ui/skeleton';

interface RepairingFormProps {
  onClose: () => void;
}

export default function RepairingForm({ onClose }: RepairingFormProps) {
  const [date, setDate] = useState<Date>(new Date());
  const [material, setMaterial] = useState<Material>(Material.gold);
  const [item, setItem] = useState('');
  const [charges, setCharges] = useState('');
  const [assignTo, setAssignTo] = useState<Principal | null>(null);
  const [deliveryDate, setDeliveryDate] = useState<Date>(new Date());
  const [status, setStatus] = useState<Status>(Status.pending);

  const saveRepairMutation = useSaveRepairEntry();
  const { data: employees, isLoading: employeesLoading } = useGetAllEmployees();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!item.trim()) {
      toast.error('Please enter an item');
      return;
    }

    if (!charges || parseFloat(charges) <= 0) {
      toast.error('Please enter valid charges');
      return;
    }

    if (!assignTo) {
      toast.error('Please select an employee to assign to');
      return;
    }

    try {
      await saveRepairMutation.mutateAsync({
        date: BigInt(date.getTime()),
        material,
        item: item.trim(),
        charges: parseFloat(charges),
        assignTo,
        deliveryDate: BigInt(deliveryDate.getTime()),
        status,
      });

      toast.success('Repair details saved successfully');
      
      // Reset form
      setDate(new Date());
      setMaterial(Material.gold);
      setItem('');
      setCharges('');
      setAssignTo(null);
      setDeliveryDate(new Date());
      setStatus(Status.pending);
      
      // Close form after short delay
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (error) {
      toast.error('Failed to save repair entry. Please try again.');
      console.error('Error saving repair entry:', error);
    }
  };

  return (
    <Card className="border-amber-900/50 bg-black">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-amber-400">
          <Wrench className="h-5 w-5" />
          Add Repair Entry
        </CardTitle>
        <CardDescription>Add a new repair entry to track repair work</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="date"
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(date, 'PPP')}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar mode="single" selected={date} onSelect={(d) => d && setDate(d)} initialFocus />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="material">Material</Label>
            <Select value={material} onValueChange={(value) => setMaterial(value as Material)}>
              <SelectTrigger id="material">
                <SelectValue placeholder="Select material" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={Material.gold}>Gold</SelectItem>
                <SelectItem value={Material.silver}>Silver</SelectItem>
                <SelectItem value={Material.other}>Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="item">Item</Label>
            <Input
              id="item"
              placeholder="Enter item name"
              value={item}
              onChange={(e) => setItem(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="charges">Charges (₹)</Label>
            <Input
              id="charges"
              type="number"
              step="0.01"
              min="0"
              placeholder="Enter charges"
              value={charges}
              onChange={(e) => setCharges(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assignTo">
              Assign To <span className="text-destructive">*</span>
            </Label>
            {employeesLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : !employees || employees.length === 0 ? (
              <div className="rounded-lg border border-amber-900/50 bg-amber-950/20 p-3 text-sm text-muted-foreground">
                No employees available. Admin needs to add employees first.
              </div>
            ) : (
              <Select
                value={assignTo?.toString() || ''}
                onValueChange={(value) => setAssignTo(Principal.fromText(value))}
              >
                <SelectTrigger id="assignTo">
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((employee) => (
                    <SelectItem key={employee.principal.toString()} value={employee.principal.toString()}>
                      {employee.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="deliveryDate">Delivery Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="deliveryDate"
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(deliveryDate, 'PPP')}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar mode="single" selected={deliveryDate} onSelect={(d) => d && setDeliveryDate(d)} initialFocus />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={status} onValueChange={(value) => setStatus(value as Status)}>
              <SelectTrigger id="status">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={Status.pending}>Pending</SelectItem>
                <SelectItem value={Status.delivered}>Delivered</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={saveRepairMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
              disabled={saveRepairMutation.isPending}
            >
              {saveRepairMutation.isPending ? 'Saving...' : 'Save Repair Entry'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
