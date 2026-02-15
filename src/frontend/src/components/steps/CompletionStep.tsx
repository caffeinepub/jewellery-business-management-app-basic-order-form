import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { useGetAllEmployees, useIsCallerAdmin } from '@/hooks/useQueries';
import { Skeleton } from '@/components/ui/skeleton';
import type { Status } from '../../backend';
import { Principal } from '@dfinity/principal';

interface CompletionStepProps {
  formData: {
    deliveryDate: Date;
    assignTo: Principal;
    status: Status;
    remarks: string;
  };
  updateFormData: (updates: any) => void;
  isEditMode?: boolean;
}

export default function CompletionStep({ formData, updateFormData, isEditMode }: CompletionStepProps) {
  const { data: employees, isLoading: employeesLoading } = useGetAllEmployees();
  const { data: isAdmin } = useIsCallerAdmin();

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="deliveryDate">Delivery Date</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full justify-start text-left font-normal">
              <CalendarIcon className="mr-2 h-4 w-4" />
              {format(formData.deliveryDate, 'PPP')}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={formData.deliveryDate}
              onSelect={(date) => date && updateFormData({ deliveryDate: date })}
            />
          </PopoverContent>
        </Popover>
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
            value={formData.assignTo.toString()}
            onValueChange={(value) => updateFormData({ assignTo: Principal.fromText(value) })}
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
        <Label htmlFor="status">Status</Label>
        {isEditMode && !isAdmin ? (
          <Select value={formData.status} onValueChange={(value) => updateFormData({ status: value as Status })}>
            <SelectTrigger id="status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        ) : (
          <Select value={formData.status} onValueChange={(value) => updateFormData({ status: value as Status })}>
            <SelectTrigger id="status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="inProgress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
            </SelectContent>
          </Select>
        )}
        {isEditMode && !isAdmin && (
          <p className="text-xs text-muted-foreground">
            Employees can only update status to "Completed"
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="remarks">Remarks</Label>
        <Textarea
          id="remarks"
          placeholder="Add any additional notes or special instructions..."
          rows={4}
          value={formData.remarks}
          onChange={(e) => updateFormData({ remarks: e.target.value })}
        />
      </div>
    </div>
  );
}
