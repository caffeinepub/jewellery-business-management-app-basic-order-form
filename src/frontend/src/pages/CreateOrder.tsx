import { useState, useEffect } from 'react';
import { useGetNextOrderId, useCreateOrder, useUpdateOrder, useIsCallerAdmin, useGetAllEmployees } from '@/hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { toast } from 'sonner';
import type { OrderInput, Material, OrderType, Status, Order } from '../backend';
import BasicDetailsStep from '@/components/steps/BasicDetailsStep';
import WeightStep from '@/components/steps/WeightStep';
import AmountStep from '@/components/steps/AmountStep';
import CompletionStep from '@/components/steps/CompletionStep';
import { Principal } from '@dfinity/principal';

interface CreateOrderProps {
  onComplete: () => void;
  editOrder?: Order;
}

interface OrderFormData {
  date: Date;
  customerName: string;
  phoneNumber: string;
  material: Material;
  item: string;
  orderType: OrderType;
  exchangeWeight: number;
  deductWeight: number;
  addedWeight: number;
  ratePerGram: number;
  materialCost: number;
  makingCharge: number;
  otherCharge: number;
  deliveryDate: Date;
  assignTo: Principal;
  status: Status;
  remarks: string;
}

const initialFormData: OrderFormData = {
  date: new Date(),
  customerName: '',
  phoneNumber: '',
  material: 'gold' as Material,
  item: '',
  orderType: 'newOrder' as OrderType,
  exchangeWeight: 0,
  deductWeight: 0,
  addedWeight: 0,
  ratePerGram: 0,
  materialCost: 0,
  makingCharge: 0,
  otherCharge: 0,
  deliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  assignTo: Principal.anonymous(),
  status: 'pending' as Status,
  remarks: '',
};

export default function CreateOrder({ onComplete, editOrder }: CreateOrderProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<OrderFormData>(initialFormData);
  const { data: nextOrderId } = useGetNextOrderId();
  const { data: isAdmin } = useIsCallerAdmin();
  const { data: employees } = useGetAllEmployees();
  const createOrderMutation = useCreateOrder();
  const updateOrderMutation = useUpdateOrder();

  const isEditMode = !!editOrder;

  useEffect(() => {
    if (editOrder) {
      setFormData({
        date: new Date(Number(editOrder.date)),
        customerName: editOrder.customerName,
        phoneNumber: editOrder.phoneNumber,
        material: editOrder.material,
        item: editOrder.item,
        orderType: editOrder.orderType,
        exchangeWeight: editOrder.weightInfo.exchangeWeight,
        deductWeight: editOrder.weightInfo.deductWeight,
        addedWeight: editOrder.weightInfo.addedWeight,
        ratePerGram: editOrder.amountInfo.ratePerGram,
        materialCost: editOrder.amountInfo.materialCost,
        makingCharge: editOrder.amountInfo.makingCharge,
        otherCharge: editOrder.amountInfo.otherCharge,
        deliveryDate: new Date(Number(editOrder.deliveryDate)),
        assignTo: editOrder.assignTo,
        status: editOrder.status,
        remarks: editOrder.remarks,
      });
    } else if (employees && employees.length > 0) {
      // Set first employee as default for new orders
      setFormData(prev => ({ ...prev, assignTo: employees[0].principal }));
    }
  }, [editOrder, employees]);

  const steps = [
    { number: 1, title: 'Basic Details', description: 'Customer and order information' },
    { number: 2, title: 'Weight', description: 'Weight calculations' },
    { number: 3, title: 'Amount', description: 'Cost calculations' },
    { number: 4, title: 'Completion', description: 'Final details' },
  ];

  const updateFormData = (updates: Partial<OrderFormData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        if (!formData.customerName.trim()) {
          toast.error('Please enter customer name');
          return false;
        }
        if (!formData.phoneNumber.trim()) {
          toast.error('Please enter phone number');
          return false;
        }
        if (!formData.item.trim()) {
          toast.error('Please enter item name');
          return false;
        }
        return true;
      case 2:
        return true;
      case 3:
        return true;
      case 4:
        if (formData.assignTo.toString() === Principal.anonymous().toString()) {
          toast.error('Please select an employee to assign this order to');
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 4));
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(4)) return;

    const totalWeight = formData.exchangeWeight - formData.deductWeight + formData.addedWeight;
    const totalCost = formData.materialCost + formData.makingCharge + formData.otherCharge;

    const orderInput: OrderInput = {
      date: BigInt(formData.date.getTime()),
      customerName: formData.customerName,
      phoneNumber: formData.phoneNumber,
      material: formData.material,
      item: formData.item,
      orderType: formData.orderType,
      weightInfo: {
        exchangeWeight: formData.exchangeWeight,
        deductWeight: formData.deductWeight,
        addedWeight: formData.addedWeight,
        totalWeight,
      },
      amountInfo: {
        ratePerGram: formData.ratePerGram,
        materialCost: formData.materialCost,
        makingCharge: formData.makingCharge,
        otherCharge: formData.otherCharge,
        totalCost,
      },
      deliveryDate: BigInt(formData.deliveryDate.getTime()),
      assignTo: formData.assignTo,
      status: formData.status,
      remarks: formData.remarks,
    };

    try {
      if (isEditMode && editOrder) {
        await updateOrderMutation.mutateAsync({ id: editOrder.id, orderInput });
        toast.success('Order updated successfully!');
      } else {
        await createOrderMutation.mutateAsync(orderInput);
        toast.success('Order created successfully!');
      }
      onComplete();
    } catch (error: any) {
      if (error.message?.includes('Employees can only update status')) {
        toast.error('You can only update the status to "Completed"');
      } else {
        toast.error(isEditMode ? 'Failed to update order. Please try again.' : 'Failed to create order. Please try again.');
      }
      console.error('Error saving order:', error);
    }
  };

  const progress = (currentStep / 4) * 100;
  const billNo = isEditMode ? editOrder.id.toString() : nextOrderId?.toString() || '...';

  return (
    <div className="container max-w-4xl py-8">
      <div className="mb-8">
        <Button variant="ghost" onClick={onComplete} className="mb-4 gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
        <h2 className="text-3xl font-bold tracking-tight">{isEditMode ? 'Edit Order' : 'Create New Order'}</h2>
        <p className="text-muted-foreground">
          {isEditMode ? 'Update the order details' : 'Follow the steps to create a new jewellery order'}
        </p>
      </div>

      <div className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Step {currentStep} of 4</span>
            <span className="text-sm text-muted-foreground">• Bill No. #{billNo}</span>
          </div>
          <span className="text-sm text-muted-foreground">{Math.round(progress)}% Complete</span>
        </div>
        <Progress value={progress} className="h-2" />
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div
              key={step.number}
              className={`rounded-lg border p-3 transition-colors ${
                currentStep === step.number
                  ? 'border-amber-600 bg-amber-950/30'
                  : currentStep > step.number
                    ? 'border-amber-800 bg-amber-950/20'
                    : 'border-border'
              }`}
            >
              <div className="flex items-center gap-2">
                <div
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                    currentStep > step.number
                      ? 'bg-amber-500 text-white'
                      : currentStep === step.number
                        ? 'bg-amber-500 text-white'
                        : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {currentStep > step.number ? <Check className="h-4 w-4" /> : step.number}
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium">{step.title}</p>
                  <p className="text-xs text-muted-foreground">{step.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Card className="border-amber-900/50 bg-black">
        <CardHeader>
          <CardTitle>{steps[currentStep - 1].title}</CardTitle>
          <CardDescription>{steps[currentStep - 1].description}</CardDescription>
        </CardHeader>
        <CardContent>
          {currentStep === 1 && <BasicDetailsStep formData={formData} updateFormData={updateFormData} billNo={billNo} />}
          {currentStep === 2 && <WeightStep formData={formData} updateFormData={updateFormData} />}
          {currentStep === 3 && <AmountStep formData={formData} updateFormData={updateFormData} />}
          {currentStep === 4 && <CompletionStep formData={formData} updateFormData={updateFormData} isEditMode={isEditMode} />}

          <div className="mt-6 flex justify-between">
            <Button variant="outline" onClick={handleBack} disabled={currentStep === 1}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            {currentStep < 4 ? (
              <Button onClick={handleNext} className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 shadow-lg shadow-amber-500/20">
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={createOrderMutation.isPending || updateOrderMutation.isPending}
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 shadow-lg shadow-amber-500/20"
              >
                {createOrderMutation.isPending || updateOrderMutation.isPending
                  ? isEditMode
                    ? 'Updating...'
                    : 'Creating...'
                  : isEditMode
                    ? 'Update Order'
                    : 'Submit Order'}
                <Check className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
