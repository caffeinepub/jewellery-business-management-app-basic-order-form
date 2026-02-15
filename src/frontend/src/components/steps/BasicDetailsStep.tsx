import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import type { Material, OrderType } from '../../backend';

interface BasicDetailsStepProps {
  formData: {
    date: Date;
    customerName: string;
    phoneNumber: string;
    material: Material;
    item: string;
    orderType: OrderType;
  };
  updateFormData: (updates: any) => void;
  billNo: string;
}

export default function BasicDetailsStep({ formData, updateFormData, billNo }: BasicDetailsStepProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left font-normal">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {format(formData.date, 'PPP')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar mode="single" selected={formData.date} onSelect={(date) => date && updateFormData({ date })} />
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-2">
          <Label htmlFor="billNo">Bill Number</Label>
          <Input id="billNo" value={`#${billNo}`} disabled className="bg-muted" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="customerName">
            Customer Name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="customerName"
            placeholder="Enter customer name"
            value={formData.customerName}
            onChange={(e) => updateFormData({ customerName: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phoneNumber">
            Phone Number <span className="text-destructive">*</span>
          </Label>
          <Input
            id="phoneNumber"
            placeholder="Enter phone number"
            value={formData.phoneNumber}
            onChange={(e) => updateFormData({ phoneNumber: e.target.value })}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="material">Material</Label>
          <Select value={formData.material} onValueChange={(value) => updateFormData({ material: value as Material })}>
            <SelectTrigger id="material">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gold">Gold</SelectItem>
              <SelectItem value="silver">Silver</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="item">
            Item <span className="text-destructive">*</span>
          </Label>
          <Input
            id="item"
            placeholder="e.g., Necklace, Ring, Bracelet"
            value={formData.item}
            onChange={(e) => updateFormData({ item: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="orderType">Order Type</Label>
        <Select
          value={formData.orderType}
          onValueChange={(value) => updateFormData({ orderType: value as OrderType })}
        >
          <SelectTrigger id="orderType">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newOrder">New Order</SelectItem>
            <SelectItem value="exchangeOrder">Exchange Order</SelectItem>
            <SelectItem value="newReadymade">New Readymade</SelectItem>
            <SelectItem value="exchangeReadymade">Exchange Readymade</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
