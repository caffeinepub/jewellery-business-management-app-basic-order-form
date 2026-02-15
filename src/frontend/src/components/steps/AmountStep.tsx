import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { IndianRupee } from 'lucide-react';

interface AmountStepProps {
  formData: {
    ratePerGram: number;
    materialCost: number;
    makingCharge: number;
    otherCharge: number;
  };
  updateFormData: (updates: any) => void;
}

export default function AmountStep({ formData, updateFormData }: AmountStepProps) {
  const totalCost = formData.materialCost + formData.makingCharge + formData.otherCharge;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="ratePerGram">Rate per Gram (₹)</Label>
        <Input
          id="ratePerGram"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={formData.ratePerGram || ''}
          onChange={(e) => updateFormData({ ratePerGram: parseFloat(e.target.value) || 0 })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="materialCost">Material Cost (₹)</Label>
        <Input
          id="materialCost"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={formData.materialCost || ''}
          onChange={(e) => updateFormData({ materialCost: parseFloat(e.target.value) || 0 })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="makingCharge">Making Charge (₹)</Label>
        <Input
          id="makingCharge"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={formData.makingCharge || ''}
          onChange={(e) => updateFormData({ makingCharge: parseFloat(e.target.value) || 0 })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="otherCharge">Other Charge (₹)</Label>
        <Input
          id="otherCharge"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={formData.otherCharge || ''}
          onChange={(e) => updateFormData({ otherCharge: parseFloat(e.target.value) || 0 })}
        />
      </div>

      <Card className="border-amber-900/50 bg-gradient-to-br from-amber-950/30 to-amber-900/30 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <IndianRupee className="h-5 w-5 text-amber-400" />
            <span className="font-medium text-foreground">Total Cost</span>
          </div>
          <span className="text-2xl font-bold text-amber-400">
            ₹{totalCost.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Calculated as: Material Cost + Making Charge + Other Charge
        </p>
      </Card>
    </div>
  );
}
