import { useState, useMemo, useRef } from 'react';
import { useGetAllOrders, useGetOrderStatistics, useDeleteOrder, useGetAllRepairEntries, useFilterOrdersByDateRange, useIsCallerAdmin, useGetAllEmployees } from '@/hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Search, Plus, ArrowUpDown, Package, Clock, CheckCircle, Truck, Trash2, Edit, X, List, Wrench, ClipboardList, ChevronDown, Download, Users } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { toast } from 'sonner';
import type { Order, Material, OrderType, Status } from '../backend';
import OrderDetailsDialog from '@/components/OrderDetailsDialog';
import RepairingForm from '@/components/RepairingForm';
import EmployeeManagement from '@/components/EmployeeManagement';

interface DashboardProps {
  onCreateOrder: () => void;
  onEditOrder: (order: Order) => void;
}

type SortField = 'id' | 'date' | 'customerName' | 'totalCost' | 'deliveryDate' | 'status';
type SortDirection = 'asc' | 'desc';

export default function Dashboard({ onCreateOrder, onEditOrder }: DashboardProps) {
  const { data: orders, isLoading } = useGetAllOrders();
  const { data: statistics } = useGetOrderStatistics();
  const { data: repairEntries, isLoading: repairEntriesLoading } = useGetAllRepairEntries();
  const { data: isAdmin } = useIsCallerAdmin();
  const { data: employees } = useGetAllEmployees();
  const deleteOrderMutation = useDeleteOrder();
  const filterOrdersMutation = useFilterOrdersByDateRange();

  const ordersTableRef = useRef<HTMLDivElement>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [phoneSearch, setPhoneSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [employeeFilter, setEmployeeFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  });
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);
  const [searchDialogOpen, setSearchDialogOpen] = useState(false);
  const [repairingDialogOpen, setRepairingDialogOpen] = useState(false);
  const [showRepairingList, setShowRepairingList] = useState(false);
  const [downloadDialogOpen, setDownloadDialogOpen] = useState(false);
  const [employeeManagementOpen, setEmployeeManagementOpen] = useState(false);
  const [downloadDateRange, setDownloadDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  });

  const getEmployeeName = (principal: any) => {
    if (!employees) return principal.toString();
    const employee = employees.find(e => e.principal.toString() === principal.toString());
    return employee ? employee.name : principal.toString();
  };

  const filteredAndSortedOrders = useMemo(() => {
    if (!orders) return [];

    let filtered = orders.filter((order) => {
      const matchesSearch =
        searchTerm === '' ||
        order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.id.toString().includes(searchTerm);

      const matchesPhone = phoneSearch === '' || order.phoneNumber.includes(phoneSearch);

      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;

      const matchesEmployee = employeeFilter === 'all' || order.assignTo.toString() === employeeFilter;

      const matchesDateRange =
        !dateRange.from ||
        !dateRange.to ||
        (Number(order.date) >= dateRange.from.getTime() && Number(order.date) <= dateRange.to.getTime());

      return matchesSearch && matchesPhone && matchesStatus && matchesEmployee && matchesDateRange;
    });

    filtered.sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case 'id':
          comparison = Number(a.id - b.id);
          break;
        case 'date':
          comparison = Number(a.date - b.date);
          break;
        case 'customerName':
          comparison = a.customerName.localeCompare(b.customerName);
          break;
        case 'totalCost':
          comparison = a.amountInfo.totalCost - b.amountInfo.totalCost;
          break;
        case 'deliveryDate':
          comparison = Number(a.deliveryDate - b.deliveryDate);
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [orders, searchTerm, phoneSearch, statusFilter, employeeFilter, dateRange, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleDeleteOrder = async () => {
    if (!orderToDelete) return;

    try {
      await deleteOrderMutation.mutateAsync(orderToDelete.id);
      toast.success('Order deleted successfully');
      setOrderToDelete(null);
      if (selectedOrder?.id === orderToDelete.id) {
        setSelectedOrder(null);
      }
    } catch (error) {
      toast.error('Failed to delete order. Please try again.');
      console.error('Error deleting order:', error);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setPhoneSearch('');
    setStatusFilter('all');
    setEmployeeFilter('all');
    setDateRange({ from: undefined, to: undefined });
  };

  const handleViewAllOrders = () => {
    setShowRepairingList(false);
    ordersTableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleShowRepairingList = () => {
    setShowRepairingList(true);
    ordersTableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleAddRepair = () => {
    setRepairingDialogOpen(true);
  };

  const handleDownloadCSV = async () => {
    if (!downloadDateRange.from || !downloadDateRange.to) {
      toast.error('Please select both start and end dates');
      return;
    }

    try {
      const startDate = BigInt(downloadDateRange.from.getTime());
      const endDate = BigInt(downloadDateRange.to.getTime());

      const ordersToExport = await filterOrdersMutation.mutateAsync({ startDate, endDate });

      if (!ordersToExport || ordersToExport.length === 0) {
        toast.error('No orders found in the selected date range');
        return;
      }

      const csvContent = generateCSV(ordersToExport);
      downloadCSVFile(csvContent, `orders_${format(downloadDateRange.from, 'yyyy-MM-dd')}_to_${format(downloadDateRange.to, 'yyyy-MM-dd')}.csv`);

      toast.success(`Successfully downloaded ${ordersToExport.length} orders`);
      setDownloadDialogOpen(false);
      setDownloadDateRange({ from: undefined, to: undefined });
    } catch (error) {
      toast.error('Failed to download orders. Please try again.');
      console.error('Error downloading orders:', error);
    }
  };

  const generateCSV = (orders: Order[]): string => {
    const headers = [
      'Bill No',
      'Customer Name',
      'Phone',
      'Material',
      'Item',
      'Order Type',
      'Exchange Weight',
      'Deduct Weight',
      'Added Weight',
      'Total Weight',
      'Rate per gram',
      'Material Cost',
      'Making Charge',
      'Other Charge',
      'Total Cost',
      'Delivery Date',
      'Assign To',
      'Status',
      'Remarks'
    ];

    const rows = orders.map(order => [
      order.id.toString(),
      order.customerName,
      order.phoneNumber,
      formatMaterial(order.material),
      order.item,
      formatOrderType(order.orderType),
      order.weightInfo.exchangeWeight.toString(),
      order.weightInfo.deductWeight.toString(),
      order.weightInfo.addedWeight.toString(),
      order.weightInfo.totalWeight.toString(),
      order.amountInfo.ratePerGram.toString(),
      order.amountInfo.materialCost.toString(),
      order.amountInfo.makingCharge.toString(),
      order.amountInfo.otherCharge.toString(),
      order.amountInfo.totalCost.toString(),
      formatDate(order.deliveryDate),
      getEmployeeName(order.assignTo),
      formatStatus(order.status),
      order.remarks
    ]);

    const csvRows = [headers, ...rows];
    return csvRows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n');
  };

  const downloadCSVFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const hasActiveFilters = searchTerm || phoneSearch || statusFilter !== 'all' || employeeFilter !== 'all' || dateRange.from || dateRange.to;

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

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp)).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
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

  const formatStatus = (status: Status) => {
    return status === 'inProgress' ? 'In Progress' : status.charAt(0).toUpperCase() + status.slice(1);
  };

  const stats = statistics
    ? {
        total: Number(statistics.totalOrders),
        pending: Number(statistics.pendingOrders),
        inProgress: Number(statistics.inProgressOrders),
        completed: Number(statistics.completedOrders),
        delivered: Number(statistics.deliveredOrders),
      }
    : { total: 0, pending: 0, inProgress: 0, completed: 0, delivered: 0 };

  return (
    <div className="container py-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Order Dashboard</h2>
          <p className="text-muted-foreground">
            {isAdmin ? 'Manage and track all jewellery orders' : 'View and manage your assigned orders'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {isAdmin && (
            <Button
              onClick={() => setEmployeeManagementOpen(true)}
              size="lg"
              variant="outline"
              className="gap-2 border-amber-900/50 hover:bg-amber-950/50"
            >
              <Users className="h-5 w-5" />
              Employees
            </Button>
          )}
          <Button
            onClick={handleViewAllOrders}
            size="lg"
            variant="outline"
            className="gap-2 border-amber-900/50 hover:bg-amber-950/50"
          >
            <List className="h-5 w-5" />
            View All Orders
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="lg"
                variant="outline"
                className="gap-2 border-amber-900/50 hover:bg-amber-950/50"
              >
                <Wrench className="h-5 w-5" />
                Repairing
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 border-amber-900/50 bg-black">
              <DropdownMenuItem onClick={handleAddRepair} className="cursor-pointer gap-2">
                <Plus className="h-4 w-4" />
                Add Repair
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleShowRepairingList} className="cursor-pointer gap-2">
                <ClipboardList className="h-4 w-4" />
                Show Repair List
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            onClick={() => setSearchDialogOpen(true)}
            size="lg"
            variant="outline"
            className="gap-2 border-amber-900/50 hover:bg-amber-950/50"
          >
            <Search className="h-5 w-5" />
            Search
            {hasActiveFilters && (
              <Badge variant="secondary" className="ml-1 h-5 w-5 rounded-full p-0 text-xs">
                !
              </Badge>
            )}
          </Button>
          <Button
            onClick={() => setDownloadDialogOpen(true)}
            size="lg"
            variant="outline"
            className="gap-2 border-amber-900/50 hover:bg-amber-950/50"
          >
            <Download className="h-5 w-5" />
            Download Orders
          </Button>
          <Button
            onClick={onCreateOrder}
            size="lg"
            className="gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 shadow-lg shadow-amber-500/20"
          >
            <Plus className="h-5 w-5" />
            Create New Order
          </Button>
        </div>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="border-amber-900/50 bg-black">
          <CardHeader className="pb-3">
            <CardDescription className="text-amber-400">
              {isAdmin ? 'Total Orders' : 'My Orders'}
            </CardDescription>
            <CardTitle className="text-3xl text-amber-400">{stats.total}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-orange-900/50 bg-black">
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Pending
            </CardDescription>
            <CardTitle className="text-3xl">{stats.pending}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-blue-900/50 bg-black">
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-1">
              <Package className="h-3 w-3" />
              In Progress
            </CardDescription>
            <CardTitle className="text-3xl">{stats.inProgress}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-green-900/50 bg-black">
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-1">
              <CheckCircle className="h-3 w-3" />
              Completed
            </CardDescription>
            <CardTitle className="text-3xl">{stats.completed}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-purple-900/50 bg-black">
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-1">
              <Truck className="h-3 w-3" />
              Delivered
            </CardDescription>
            <CardTitle className="text-3xl">{stats.delivered}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {showRepairingList ? (
        <Card ref={ordersTableRef} className="border-amber-900/50 bg-black">
          <CardHeader>
            <CardTitle className="text-amber-400">Repairing List</CardTitle>
            <CardDescription>
              {repairEntries?.length || 0} {repairEntries?.length === 1 ? 'entry' : 'entries'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {repairEntriesLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : !repairEntries || repairEntries.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Wrench className="mb-4 h-12 w-12 text-muted-foreground" />
                <h3 className="mb-2 text-lg font-semibold">No repair entries found</h3>
                <p className="text-sm text-muted-foreground">
                  Get started by adding your first repair entry
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-amber-400">Date</TableHead>
                      <TableHead className="text-amber-400">Material</TableHead>
                      <TableHead className="text-amber-400">Item</TableHead>
                      <TableHead className="text-amber-400">Charges</TableHead>
                      <TableHead className="text-amber-400">Assign To</TableHead>
                      <TableHead className="text-amber-400">Delivery Date</TableHead>
                      <TableHead className="text-amber-400">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {repairEntries.map((entry, index) => (
                      <TableRow key={index} className="hover:bg-amber-950/20">
                        <TableCell className="font-medium">{formatDate(entry.date)}</TableCell>
                        <TableCell>{formatMaterial(entry.material)}</TableCell>
                        <TableCell>{entry.item}</TableCell>
                        <TableCell className="font-medium text-amber-400">
                          ₹{entry.charges.toLocaleString()}
                        </TableCell>
                        <TableCell>{getEmployeeName(entry.assignTo)}</TableCell>
                        <TableCell className="font-medium">{formatDate(entry.deliveryDate)}</TableCell>
                        <TableCell>{getStatusBadge(entry.status)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card ref={ordersTableRef} className="border-amber-900/50 bg-black">
          <CardHeader>
            <CardTitle>All Orders</CardTitle>
            <CardDescription>
              {filteredAndSortedOrders.length} {filteredAndSortedOrders.length === 1 ? 'order' : 'orders'}
              {hasActiveFilters && ' (filtered)'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : filteredAndSortedOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Package className="mb-4 h-12 w-12 text-muted-foreground" />
                <h3 className="mb-2 text-lg font-semibold">No orders found</h3>
                <p className="text-sm text-muted-foreground">
                  {hasActiveFilters
                    ? 'Try adjusting your search or filters'
                    : 'Get started by creating your first order'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        <Button variant="ghost" size="sm" onClick={() => handleSort('id')} className="gap-1">
                          Bill No.
                          <ArrowUpDown className="h-3 w-3" />
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button variant="ghost" size="sm" onClick={() => handleSort('customerName')} className="gap-1">
                          Customer
                          <ArrowUpDown className="h-3 w-3" />
                        </Button>
                      </TableHead>
                      <TableHead>Material</TableHead>
                      <TableHead>Order Type</TableHead>
                      <TableHead>
                        <Button variant="ghost" size="sm" onClick={() => handleSort('date')} className="gap-1">
                          Date
                          <ArrowUpDown className="h-3 w-3" />
                        </Button>
                      </TableHead>
                      <TableHead>Assign To</TableHead>
                      <TableHead>
                        <Button variant="ghost" size="sm" onClick={() => handleSort('status')} className="gap-1">
                          Status
                          <ArrowUpDown className="h-3 w-3" />
                        </Button>
                      </TableHead>
                      <TableHead className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleSort('totalCost')} className="gap-1">
                          Total Cost
                          <ArrowUpDown className="h-3 w-3" />
                        </Button>
                      </TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAndSortedOrders.map((order) => (
                      <TableRow
                        key={order.id.toString()}
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <TableCell className="font-medium">#{order.id.toString()}</TableCell>
                        <TableCell className="font-medium">{order.customerName}</TableCell>
                        <TableCell>{formatMaterial(order.material)}</TableCell>
                        <TableCell className="text-sm">{formatOrderType(order.orderType)}</TableCell>
                        <TableCell>{formatDate(order.date)}</TableCell>
                        <TableCell>{getEmployeeName(order.assignTo)}</TableCell>
                        <TableCell>{getStatusBadge(order.status)}</TableCell>
                        <TableCell className="text-right font-medium">
                          ₹{order.amountInfo.totalCost.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditOrder(order);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            {isAdmin && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOrderToDelete(order);
                                }}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Search and Filter Dialog */}
      <Dialog open={searchDialogOpen} onOpenChange={setSearchDialogOpen}>
        <DialogContent className="border-amber-900/50 bg-black sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-400">
              <Search className="h-5 w-5" />
              Search & Filter Orders
            </DialogTitle>
            <DialogDescription>
              Use the options below to search and filter your orders
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Search by Customer Name or Bill Number</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Enter customer name or bill no..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Search by Phone Number</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Enter phone number..."
                  value={phoneSearch}
                  onChange={(e) => setPhoneSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Filter by Status</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="inProgress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {isAdmin && employees && employees.length > 0 && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Filter by Employee</label>
                <Select value={employeeFilter} onValueChange={setEmployeeFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select employee" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Employees</SelectItem>
                    {employees.map((employee) => (
                      <SelectItem key={employee.principal.toString()} value={employee.principal.toString()}>
                        {employee.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium">Filter by Date Range</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    {dateRange.from ? (
                      dateRange.to ? (
                        <>
                          {format(dateRange.from, 'LLL dd, y')} - {format(dateRange.to, 'LLL dd, y')}
                        </>
                      ) : (
                        format(dateRange.from, 'LLL dd, y')
                      )
                    ) : (
                      <span>Pick a date range</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={dateRange.from}
                    selected={{ from: dateRange.from, to: dateRange.to }}
                    onSelect={(range) => setDateRange({ from: range?.from, to: range?.to })}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter className="flex-col gap-2 sm:flex-row">
            {hasActiveFilters && (
              <Button variant="outline" onClick={clearFilters} className="gap-2">
                <X className="h-4 w-4" />
                Clear All Filters
              </Button>
            )}
            <Button
              onClick={() => setSearchDialogOpen(false)}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
            >
              Apply Filters
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Download Orders Dialog */}
      <Dialog open={downloadDialogOpen} onOpenChange={setDownloadDialogOpen}>
        <DialogContent className="border-amber-900/50 bg-black sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-400">
              <Download className="h-5 w-5" />
              Download Orders
            </DialogTitle>
            <DialogDescription>
              Select a date range to export orders as CSV
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Date Range</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    {downloadDateRange.from ? (
                      downloadDateRange.to ? (
                        <>
                          {format(downloadDateRange.from, 'LLL dd, y')} - {format(downloadDateRange.to, 'LLL dd, y')}
                        </>
                      ) : (
                        format(downloadDateRange.from, 'LLL dd, y')
                      )
                    ) : (
                      <span>Pick a date range</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={downloadDateRange.from}
                    selected={{ from: downloadDateRange.from, to: downloadDateRange.to }}
                    onSelect={(range) => setDownloadDateRange({ from: range?.from, to: range?.to })}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter className="flex-col gap-2 sm:flex-row">
            <Button variant="outline" onClick={() => setDownloadDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleDownloadCSV}
              disabled={!downloadDateRange.from || !downloadDateRange.to || filterOrdersMutation.isPending}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
            >
              <Download className="mr-2 h-4 w-4" />
              {filterOrdersMutation.isPending ? 'Downloading...' : 'Download CSV'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Repair Modal */}
      <Dialog open={repairingDialogOpen} onOpenChange={setRepairingDialogOpen}>
        <DialogContent className="border-amber-900/50 bg-black sm:max-w-[600px]">
          <RepairingForm onClose={() => setRepairingDialogOpen(false)} />
        </DialogContent>
      </Dialog>

      {/* Employee Management Modal */}
      <Dialog open={employeeManagementOpen} onOpenChange={setEmployeeManagementOpen}>
        <DialogContent className="border-amber-900/50 bg-black sm:max-w-[700px]">
          <EmployeeManagement onClose={() => setEmployeeManagementOpen(false)} />
        </DialogContent>
      </Dialog>

      {selectedOrder && (
        <OrderDetailsDialog
          order={selectedOrder}
          open={!!selectedOrder}
          onOpenChange={() => setSelectedOrder(null)}
          onEdit={() => {
            onEditOrder(selectedOrder);
            setSelectedOrder(null);
          }}
          onDelete={() => {
            setOrderToDelete(selectedOrder);
          }}
        />
      )}

      <AlertDialog open={!!orderToDelete} onOpenChange={() => setOrderToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete order #{orderToDelete?.id.toString()} for {orderToDelete?.customerName}.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteOrder}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteOrderMutation.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
