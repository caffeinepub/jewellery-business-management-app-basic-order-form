import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Users, UserPlus, Shield, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useGetAllEmployees, useAddEmployee } from '@/hooks/useQueries';
import { Principal } from '@dfinity/principal';
import { Skeleton } from '@/components/ui/skeleton';

interface EmployeeManagementProps {
  onClose: () => void;
}

export default function EmployeeManagement({ onClose }: EmployeeManagementProps) {
  const [employeeName, setEmployeeName] = useState('');
  const [employeePrincipal, setEmployeePrincipal] = useState('');

  const { data: employees, isLoading } = useGetAllEmployees();
  const addEmployeeMutation = useAddEmployee();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!employeeName.trim()) {
      toast.error('Please enter employee name');
      return;
    }

    if (!employeePrincipal.trim()) {
      toast.error('Please enter employee principal ID');
      return;
    }

    try {
      const principal = Principal.fromText(employeePrincipal.trim());
      
      await addEmployeeMutation.mutateAsync({
        principal,
        name: employeeName.trim(),
      });

      toast.success('Employee added successfully');
      setEmployeeName('');
      setEmployeePrincipal('');
    } catch (error: any) {
      if (error.message?.includes('Invalid principal')) {
        toast.error('Invalid principal ID format');
      } else {
        toast.error('Failed to add employee. Please try again.');
      }
      console.error('Error adding employee:', error);
    }
  };

  return (
    <Card className="border-amber-900/50 bg-black">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-amber-400">
          <Users className="h-5 w-5" />
          Employee Management
        </CardTitle>
        <CardDescription>Add and manage employees who can access the system</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="employeeName">Employee Name</Label>
            <Input
              id="employeeName"
              placeholder="Enter employee name"
              value={employeeName}
              onChange={(e) => setEmployeeName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="employeePrincipal">Internet Identity Principal</Label>
            <Input
              id="employeePrincipal"
              placeholder="Enter principal ID (e.g., xxxxx-xxxxx-xxxxx-xxxxx-xxx)"
              value={employeePrincipal}
              onChange={(e) => setEmployeePrincipal(e.target.value)}
              required
            />
            <p className="text-xs text-muted-foreground">
              The employee must log in first to get their principal ID
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={addEmployeeMutation.isPending}
            >
              Close
            </Button>
            <Button
              type="submit"
              className="flex-1 gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
              disabled={addEmployeeMutation.isPending}
            >
              <UserPlus className="h-4 w-4" />
              {addEmployeeMutation.isPending ? 'Adding...' : 'Add Employee'}
            </Button>
          </div>
        </form>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Current Employees</h3>
          {isLoading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : !employees || employees.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-amber-900/50 py-8 text-center">
              <Users className="mb-2 h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No employees added yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-amber-900/50">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-amber-400">Name</TableHead>
                    <TableHead className="text-amber-400">Role</TableHead>
                    <TableHead className="text-amber-400">Principal ID</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees.map((employee) => (
                    <TableRow key={employee.principal.toString()} className="hover:bg-amber-950/20">
                      <TableCell className="font-medium">{employee.name}</TableCell>
                      <TableCell>
                        <Badge variant={employee.role === 'admin' ? 'default' : 'secondary'} className="gap-1">
                          {employee.role === 'admin' ? (
                            <Shield className="h-3 w-3" />
                          ) : (
                            <UserIcon className="h-3 w-3" />
                          )}
                          {employee.role === 'admin' ? 'Admin' : 'Employee'}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{employee.principal.toString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
