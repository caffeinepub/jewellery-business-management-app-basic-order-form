import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Scale } from 'lucide-react';

interface WeightStepProps {
  formData: {
    exchangeWeight: number;
    deductWeight: number;
    addedWeight: number;
  };
  updateFormData: (updates: any) => void;
}

export default function WeightStep({ formData, updateFormData }: WeightStepProps) {
  const totalWeight = formData.exchangeWeight - formData.deductWeight + formData.addedWeight;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="exchangeWeight">Exchange Weight (grams)</Label>
        <Input
          id="exchangeWeight"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={formData.exchangeWeight || ''}
          onChange={(e) => updateFormData({ exchangeWeight: parseFloat(e.target.value) || 0 })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="deductWeight">Deduct Weight (grams)</Label>
        <Input
          id="deductWeight"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={formData.deductWeight || ''}
          onChange={(e) => updateFormData({ deductWeight: parseFloat(e.target.value) || 0 })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="addedWeight">Added Weight (grams)</Label>
        <Input
          id="addedWeight"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={formData.addedWeight || ''}
          onChange={(e) => updateFormData({ addedWeight: parseFloat(e.target.value) || 0 })}
        />
      </div>

      <Card className="border-amber-900/50 bg-gradient-to-br from-amber-950/30 to-amber-900/30 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-amber-400" />
            <span className="font-medium text-foreground">Total Weight</span>
          </div>
          <span className="text-2xl font-bold text-amber-400">{totalWeight.toFixed(2)} g</span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Calculated as: Exchange Weight - Deduct Weight + Added Weight
        </p>
      </Card>
    </div>
  );
}
