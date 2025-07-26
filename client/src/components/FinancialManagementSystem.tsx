import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp, 
  DollarSign, 
  Target, 
  Plus, 
  Calendar, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Edit,
  Trash2,
  Euro,
  RefreshCw,
  Bell,
  Mail,
  CreditCard,
  BarChart3
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface OperatingExpense {
  id: number;
  category: string;
  description: string;
  amount: number;
  month: string;
  isRecurring: boolean;
  addedBy: string;
  createdAt: string;
}

interface ClientPaymentDue {
  id: number;
  userId: number;
  amount: number;
  dueDate: string;
  status: string;
  invoiceNumber: string;
  description?: string;
  emailSent: boolean;
  businessName?: string;
  email?: string;
}

interface MonthlySummary {
  month: string;
  totalRevenue: number;
  totalStaffCosts: number;
  totalOperatingExpenses: number;
  netProfit: number;
  clientCount: number;
}

interface RevenueData {
  monthlyRevenue: number;
  staffCosts: number;
  operatingCosts: number;
  netProfit: number;
  tierCounts: {
    essential: number;
    growth: number;
    impact: number;
  };
}

interface StaffInvoice {
  id: number;
  staffUsername: string;
  staffName: string;
  staffRole: string;
  staffDepartment: string;
  invoiceMonth: string;
  amountEur: number;
  status: string;
  submittedAt: string;
}

export default function FinancialManagementSystem() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddPayment, setShowAddPayment] = useState(false);
  
  const [newExpense, setNewExpense] = useState({
    category: '',
    description: '',
    amount: '',
    month: new Date().toISOString().slice(0, 7),
    isRecurring: false
  });

  const [newPaymentDue, setNewPaymentDue] = useState({
    userId: '',
    amount: '',
    dueDate: '',
    invoiceNumber: '',
    description: ''
  });

  // Fetch revenue data
  const { data: revenueData, isLoading: revenueLoading } = useQuery<RevenueData>({
    queryKey: ['/api/admin/revenue-data'],
    refetchInterval: 30000 // Auto-refresh every 30 seconds
  });

  // Fetch operating expenses
  const { data: expenses, isLoading: expensesLoading } = useQuery<OperatingExpense[]>({
    queryKey: ['/api/admin/operating-expenses', selectedMonth],
    queryFn: () => apiRequest('GET', `/api/admin/operating-expenses?month=${selectedMonth}`)
  });

  // Fetch payment due records
  const { data: paymentsDue, isLoading: paymentsLoading } = useQuery<ClientPaymentDue[]>({
    queryKey: ['/api/admin/client-payment-due'],
    queryFn: () => apiRequest('GET', '/api/admin/client-payment-due')
  });

  // Fetch upcoming payments (within 7 days)
  const { data: upcomingPayments } = useQuery<ClientPaymentDue[]>({
    queryKey: ['/api/admin/client-payment-due', 'upcoming'],
    queryFn: () => apiRequest('GET', '/api/admin/client-payment-due?upcoming=true')
  });

  // Fetch monthly summaries
  const { data: monthlySummaries, isLoading: summariesLoading } = useQuery<MonthlySummary[]>({
    queryKey: ['/api/admin/monthly-summary'],
    queryFn: () => apiRequest('GET', '/api/admin/monthly-summary?months=6')
  });

  // Fetch staff invoices
  const { data: staffInvoices, isLoading: staffInvoicesLoading } = useQuery<StaffInvoice[]>({
    queryKey: ['/api/admin/staff-invoices'],
    queryFn: () => apiRequest('GET', '/api/admin/staff-invoices')
  });

  // Add expense mutation
  const addExpenseMutation = useMutation({
    mutationFn: (expenseData: any) => apiRequest('POST', '/api/admin/operating-expenses', expenseData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/operating-expenses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/monthly-summary'] });
      setShowAddExpense(false);
      setNewExpense({
        category: '',
        description: '',
        amount: '',
        month: new Date().toISOString().slice(0, 7),
        isRecurring: false
      });
      toast({ title: "Operating expense added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add expense", variant: "destructive" });
    }
  });

  // Add payment due mutation
  const addPaymentDueMutation = useMutation({
    mutationFn: (paymentData: any) => apiRequest('POST', '/api/admin/client-payment-due', paymentData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/client-payment-due'] });
      setShowAddPayment(false);
      setNewPaymentDue({
        userId: '',
        amount: '',
        dueDate: '',
        invoiceNumber: '',
        description: ''
      });
      toast({ title: "Payment due record created and email sent" });
    },
    onError: () => {
      toast({ title: "Failed to create payment due record", variant: "destructive" });
    }
  });

  // Update payment status mutation
  const updatePaymentMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => 
      apiRequest('PATCH', `/api/admin/client-payment-due/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/client-payment-due'] });
      toast({ title: "Payment status updated" });
    }
  });

  const handleAddExpense = () => {
    if (!newExpense.category || !newExpense.description || !newExpense.amount) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    addExpenseMutation.mutate({
      ...newExpense,
      amount: Math.round(parseFloat(newExpense.amount) * 100) // Convert to cents
    });
  };

  const handleAddPaymentDue = () => {
    if (!newPaymentDue.userId || !newPaymentDue.amount || !newPaymentDue.dueDate || !newPaymentDue.invoiceNumber) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    addPaymentDueMutation.mutate({
      ...newPaymentDue,
      userId: parseInt(newPaymentDue.userId),
      amount: Math.round(parseFloat(newPaymentDue.amount) * 100), // Convert to cents
      dueDate: new Date(newPaymentDue.dueDate)
    });
  };

  // Calculate key metrics
  const monthlyRevenue = revenueData?.monthlyRevenue || 0;
  const staffCosts = revenueData?.staffCosts || 32821;
  const operatingCosts = expenses?.reduce((sum: number, exp: OperatingExpense) => sum + exp.amount, 0) / 100 || 250;
  const totalCosts = staffCosts + operatingCosts;
  const netProfit = monthlyRevenue - totalCosts;
  const profitMargin = monthlyRevenue > 0 ? (netProfit / monthlyRevenue) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6 text-center">
            <div className="w-8 h-8 flex items-center justify-center mx-auto mb-2 text-green-600 font-bold text-xl">€</div>
            <p className="text-2xl font-bold text-green-600">
              €{monthlyRevenue.toLocaleString()}
            </p>
            <p className="text-sm text-green-700">Monthly Revenue</p>
            {revenueLoading && <p className="text-xs text-gray-500 mt-1">Updating...</p>}
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 text-center">
            <div className="w-8 h-8 flex items-center justify-center mx-auto mb-2 text-red-600 font-bold text-xl">€</div>
            <p className="text-2xl font-bold text-red-600">
              €{totalCosts.toLocaleString()}
            </p>
            <p className="text-sm text-red-700">Monthly Costs</p>
            <p className="text-xs text-gray-500 mt-1">Staff: €{staffCosts.toLocaleString()}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 text-center">
            <div className="w-8 h-8 flex items-center justify-center mx-auto mb-2 text-blue-600 font-bold text-xl">€</div>
            <p className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              €{Math.abs(netProfit).toLocaleString()}
            </p>
            <p className="text-sm text-blue-700">Net Profit</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 text-center">
            <div className="w-8 h-8 flex items-center justify-center mx-auto mb-2 text-purple-600 font-bold text-xl">%</div>
            <p className="text-2xl font-bold text-purple-600">
              {profitMargin.toFixed(1)}%
            </p>
            <p className="text-sm text-purple-700">Profit Margin</p>
          </CardContent>
        </Card>
      </div>

      {/* Payment Due Alerts */}
      {upcomingPayments?.filter((p: ClientPaymentDue) => p.status === 'pending').length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Bell className="w-5 h-5 text-orange-600" />
              <span className="font-semibold text-orange-800">
                {upcomingPayments.filter((p: ClientPaymentDue) => p.status === 'pending').length} Payment(s) Due Within 7 Days
              </span>
            </div>
            <div className="space-y-2">
              {upcomingPayments
                .filter((p: ClientPaymentDue) => p.status === 'pending')
                .slice(0, 3)
                .map((payment: ClientPaymentDue) => (
                <div key={payment.id} className="flex justify-between items-center text-sm">
                  <span>{payment.businessName || 'Unknown'} - €{(payment.amount / 100).toFixed(2)}</span>
                  <Badge variant="outline" className="text-orange-600">
                    {new Date(payment.dueDate).toLocaleDateString()}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Management Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="payments">Payments Due</TabsTrigger>
          <TabsTrigger value="monthly">Monthly View</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Revenue Analytics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Revenue Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Essential Plans */}
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-blue-800">Essential Plans</span>
                    <Badge variant="secondary">€49/mo</Badge>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>Users: {revenueData?.tierCounts?.essential || 0}</div>
                    <div>Revenue: €{((revenueData?.tierCounts?.essential || 0) * 60.27).toFixed(0)}</div>
                  </div>
                </div>

                {/* Growth Plans */}
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-green-800">Growth Plans</span>
                    <Badge variant="secondary">€399+/mo</Badge>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>Users: {revenueData?.tierCounts?.growth || 0}</div>
                    <div>Revenue: €{((revenueData?.tierCounts?.growth || 0) * 490.77).toFixed(0)}</div>
                  </div>
                </div>

                {/* Impact Plans */}
                <div className="p-4 bg-purple-50 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-purple-800">Impact Plans</span>
                    <Badge variant="secondary">€899+/mo</Badge>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>Users: {revenueData?.tierCounts?.impact || 0}</div>
                    <div>Revenue: €{((revenueData?.tierCounts?.impact || 0) * 1105.77).toFixed(0)}</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Staff Payments Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Staff Payments & Invoices
              </CardTitle>
            </CardHeader>
            <CardContent>
              {staffInvoicesLoading ? (
                <div className="text-center py-4">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                  <span className="text-sm text-gray-600">Loading staff invoices...</span>
                </div>
              ) : !staffInvoices || staffInvoices.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <CreditCard className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p>No staff invoices submitted yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Staff Payments Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="text-sm text-blue-600">Total Pending</div>
                      <div className="text-2xl font-bold text-blue-800">
                        €{((staffInvoices?.filter(inv => inv.status === 'pending').reduce((sum, inv) => sum + inv.amountEur, 0) || 0) / 100).toFixed(2)}
                      </div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="text-sm text-green-600">This Month Paid</div>
                      <div className="text-2xl font-bold text-green-800">
                        €{((staffInvoices?.filter(inv => 
                          inv.status === 'paid' && 
                          new Date(inv.submittedAt).getMonth() === new Date().getMonth()
                        ).reduce((sum, inv) => sum + inv.amountEur, 0) || 0) / 100).toFixed(2)}
                      </div>
                    </div>
                    <div className="p-4 bg-orange-50 rounded-lg">
                      <div className="text-sm text-orange-600">Staff Members</div>
                      <div className="text-2xl font-bold text-orange-800">
                        {new Set(staffInvoices?.map(inv => inv.staffUsername)).size}
                      </div>
                    </div>
                  </div>

                  {/* Recent Staff Invoices */}
                  <div>
                    <h4 className="font-semibold mb-3">Recent Staff Invoices</h4>
                    <div className="space-y-2">
                      {staffInvoices?.slice(0, 5).map((invoice: StaffInvoice) => (
                        <div key={invoice.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div className="flex-1">
                            <div className="font-medium">{invoice.staffName}</div>
                            <div className="text-sm text-gray-600">
                              {invoice.staffRole} • {invoice.staffDepartment}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold">€{(invoice.amountEur / 100).toFixed(2)}</div>
                            <Badge 
                              variant={invoice.status === 'paid' ? 'default' : invoice.status === 'pending' ? 'secondary' : 'destructive'}
                              className="mt-1"
                            >
                              {invoice.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">Operating Expenses</h3>
              <p className="text-sm text-gray-600">Manage monthly operating costs</p>
            </div>
            <Dialog open={showAddExpense} onOpenChange={setShowAddExpense}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Add Expense
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Operating Expense</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select onValueChange={(value) => setNewExpense({...newExpense, category: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="rent">Office Rent</SelectItem>
                        <SelectItem value="software">Software & Tools</SelectItem>
                        <SelectItem value="cloud">Cloud Services</SelectItem>
                        <SelectItem value="marketing">Marketing & Ads</SelectItem>
                        <SelectItem value="utilities">Utilities</SelectItem>
                        <SelectItem value="legal">Legal & Professional</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      value={newExpense.description}
                      onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                      placeholder="Expense description"
                    />
                  </div>
                  <div>
                    <Label htmlFor="amount">Amount (€)</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      value={newExpense.amount}
                      onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <Label htmlFor="month">Month</Label>
                    <Input
                      id="month"
                      type="month"
                      value={newExpense.month}
                      onChange={(e) => setNewExpense({...newExpense, month: e.target.value})}
                    />
                  </div>
                  <div className="flex justify-between">
                    <Button variant="outline" onClick={() => setShowAddExpense(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddExpense} disabled={addExpenseMutation.isPending}>
                      {addExpenseMutation.isPending ? "Adding..." : "Add Expense"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Month Filter */}
          <div className="flex items-center gap-4">
            <Label htmlFor="month-filter">Filter by Month:</Label>
            <Input
              id="month-filter"
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-auto"
            />
          </div>

          {/* Expenses List */}
          <Card>
            <CardContent className="p-6">
              {expensesLoading ? (
                <div className="text-center py-4">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                  <span className="text-sm text-gray-600">Loading expenses...</span>
                </div>
              ) : expenses?.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Euro className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p>No expenses recorded for {selectedMonth}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {expenses?.map((expense: OperatingExpense) => (
                    <div key={expense.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <div className="font-medium">{expense.description}</div>
                        <div className="text-sm text-gray-600 capitalize">{expense.category}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">€{(expense.amount / 100).toFixed(2)}</div>
                        <div className="text-xs text-gray-500">{expense.month}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">Client Payment Due</h3>
              <p className="text-sm text-gray-600">Track and manage client payments</p>
            </div>
            <Dialog open={showAddPayment} onOpenChange={setShowAddPayment}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Add Payment Due
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Client Payment Due</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="userId">User ID</Label>
                    <Input
                      id="userId"
                      type="number"
                      value={newPaymentDue.userId}
                      onChange={(e) => setNewPaymentDue({...newPaymentDue, userId: e.target.value})}
                      placeholder="User ID"
                    />
                  </div>
                  <div>
                    <Label htmlFor="amount">Amount (€)</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      value={newPaymentDue.amount}
                      onChange={(e) => setNewPaymentDue({...newPaymentDue, amount: e.target.value})}
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <Label htmlFor="dueDate">Due Date</Label>
                    <Input
                      id="dueDate"
                      type="date"
                      value={newPaymentDue.dueDate}
                      onChange={(e) => setNewPaymentDue({...newPaymentDue, dueDate: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="invoiceNumber">Invoice Number</Label>
                    <Input
                      id="invoiceNumber"
                      value={newPaymentDue.invoiceNumber}
                      onChange={(e) => setNewPaymentDue({...newPaymentDue, invoiceNumber: e.target.value})}
                      placeholder="INV-2025-001"
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={newPaymentDue.description}
                      onChange={(e) => setNewPaymentDue({...newPaymentDue, description: e.target.value})}
                      placeholder="Payment description"
                    />
                  </div>
                  <div className="flex justify-between">
                    <Button variant="outline" onClick={() => setShowAddPayment(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddPaymentDue} disabled={addPaymentDueMutation.isPending}>
                      {addPaymentDueMutation.isPending ? "Creating..." : "Create & Send Email"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Payments List */}
          <Card>
            <CardContent className="p-6">
              {paymentsLoading ? (
                <div className="text-center py-4">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                  <span className="text-sm text-gray-600">Loading payments...</span>
                </div>
              ) : paymentsDue?.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <CreditCard className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p>No payment due records found</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {paymentsDue?.map((payment: ClientPaymentDue) => (
                    <div key={payment.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium">{payment.businessName || 'Unknown Business'}</div>
                        <div className="text-sm text-gray-600">Invoice: {payment.invoiceNumber}</div>
                        <div className="text-sm text-gray-500">Due: {new Date(payment.dueDate).toLocaleDateString()}</div>
                        {payment.emailSent && (
                          <div className="flex items-center gap-1 text-xs text-green-600 mt-1">
                            <Mail className="w-3 h-3" />
                            Email sent
                          </div>
                        )}
                      </div>
                      <div className="text-right mr-4">
                        <div className="font-bold">€{(payment.amount / 100).toFixed(2)}</div>
                        <Badge
                          variant={payment.status === 'paid' ? 'default' : payment.status === 'overdue' ? 'destructive' : 'secondary'}
                          className="mt-1"
                        >
                          {payment.status}
                        </Badge>
                      </div>
                      <div className="flex flex-col gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updatePaymentMutation.mutate({ id: payment.id, status: 'paid' })}
                          disabled={payment.status === 'paid'}
                        >
                          Mark Paid
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monthly" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Monthly Financial Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              {summariesLoading ? (
                <div className="text-center py-4">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                  <span className="text-sm text-gray-600">Loading monthly data...</span>
                </div>
              ) : (
                <div className="space-y-4">
                  {monthlySummaries?.map((summary: MonthlySummary) => (
                    <div key={summary.month} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex justify-between items-center mb-3">
                        <h3 className="font-semibold">
                          {new Date(summary.month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </h3>
                        <Badge variant={summary.netProfit >= 0 ? 'default' : 'destructive'}>
                          {summary.clientCount} clients
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-green-600">Revenue</p>
                          <p className="font-bold">€{(summary.totalRevenue / 100).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-red-600">Staff Costs</p>
                          <p className="font-bold">€{(summary.totalStaffCosts / 100).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-orange-600">Operating</p>
                          <p className="font-bold">€{(summary.totalOperatingExpenses / 100).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className={summary.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}>Net Profit</p>
                          <p className="font-bold">€{(Math.abs(summary.netProfit) / 100).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}