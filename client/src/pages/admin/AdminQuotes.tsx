import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { ArrowLeft, Phone, Mail, MapPin, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";

const STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  reviewing: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  quoted: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  accepted: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  completed: "bg-steel-100 text-steel-600 dark:bg-steel-900/30 dark:text-steel-400",
};

export function AdminQuotesList() {
  const [statusFilter, setStatusFilter] = useState("");
  const { data, isLoading } = trpc.quotes.list.useQuery({ status: statusFilter || undefined, limit: 50 });
  const quotes = data?.items ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Quote Requests</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage customer quote requests</p>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="All statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Statuses</SelectItem>
            {["new", "reviewing", "quoted", "accepted", "rejected", "completed"].map((s) => (
              <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Customer</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Product</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Ref</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Date</th>
                <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}><td colSpan={6} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td></tr>
                  ))
                : quotes.length === 0 ? (
                    <tr><td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">No quote requests found</td></tr>
                  )
                : quotes.map((quote) => (
                    <tr key={quote.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{quote.customerName}</p>
                        <p className="text-xs text-muted-foreground">{quote.customerPhone}</p>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{quote.productName || "General"}</td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{quote.refNumber}</td>
                      <td className="px-4 py-3">
                        <Badge className={cn("text-xs capitalize", STATUS_COLORS[quote.status] ?? "")}>{quote.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">
                        {new Date(quote.createdAt).toLocaleDateString("en-KE")}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link href={`/admin/quotes/${quote.id}`}>
                          <Button variant="ghost" size="sm">View</Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AdminQuoteDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [adminNotes, setAdminNotes] = useState("");
  const [quotedAmount, setQuotedAmount] = useState("");
  const [newStatus, setNewStatus] = useState("");

  const { data: quote, isLoading } = trpc.quotes.byId.useQuery({ id: parseInt(id) });
  const utils = trpc.useUtils();

  const updateMutation = trpc.quotes.updateStatus.useMutation({
    onSuccess: () => { toast.success("Quote updated!"); utils.quotes.byId.invalidate({ id: parseInt(id) }); },
    onError: () => toast.error("Failed to update"),
  });

  if (isLoading) return <Skeleton className="h-64 w-full rounded-2xl" />;
  if (!quote) return <div className="text-muted-foreground">Quote not found</div>;

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate("/admin/quotes")}>
          <ArrowLeft className="w-4 h-4 mr-1" /> Back
        </Button>
        <h1 className="font-heading text-2xl font-bold text-foreground">Quote #{quote.refNumber}</h1>
        <Badge className={cn("text-xs capitalize", STATUS_COLORS[quote.status] ?? "")}>{quote.status}</Badge>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <h3 className="font-semibold text-foreground">Customer Details</h3>
        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground"><span className="font-medium text-foreground">{quote.customerName}</span></div>
          <div className="flex items-center gap-2 text-muted-foreground"><Phone className="w-4 h-4" />{quote.customerPhone}</div>
          {quote.customerEmail && <div className="flex items-center gap-2 text-muted-foreground"><Mail className="w-4 h-4" />{quote.customerEmail}</div>}
          {quote.location && <div className="flex items-center gap-2 text-muted-foreground"><MapPin className="w-4 h-4" />{quote.location}</div>}
          <div className="flex items-center gap-2 text-muted-foreground"><Calendar className="w-4 h-4" />{new Date(quote.createdAt).toLocaleDateString("en-KE", { dateStyle: "long" })}</div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 space-y-3">
        <h3 className="font-semibold text-foreground">Request Details</h3>
        <div className="text-sm space-y-2">
          {quote.productName && <div><span className="text-muted-foreground">Product: </span><span className="text-foreground">{quote.productName}</span></div>}
          {quote.quantity && <div><span className="text-muted-foreground">Quantity: </span><span className="text-foreground">{quote.quantity}</span></div>}
          {quote.preferredContact && <div><span className="text-muted-foreground">Preferred Contact: </span><span className="text-foreground capitalize">{quote.preferredContact}</span></div>}
          {quote.projectDetails && (
            <div>
              <p className="text-muted-foreground mb-1">Project Details:</p>
              <p className="text-foreground bg-muted/50 p-3 rounded-lg">{quote.projectDetails}</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <h3 className="font-semibold text-foreground">Update Status</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Status</Label>
            <Select value={newStatus || quote.status} onValueChange={setNewStatus}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {["new", "reviewing", "quoted", "accepted", "rejected", "completed"].map((s) => (
                  <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Quoted Amount (KES)</Label>
            <Input type="number" placeholder="e.g. 45000" value={quotedAmount} onChange={(e) => setQuotedAmount(e.target.value)} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Admin Notes</Label>
          <Textarea
            placeholder="Internal notes about this quote..."
            rows={3}
            value={adminNotes || quote.adminNotes || ""}
            onChange={(e) => setAdminNotes(e.target.value)}
          />
        </div>
        <Button
          onClick={() => updateMutation.mutate({
            id: quote.id,
            status: (newStatus || quote.status) as any,
            adminNotes: adminNotes || quote.adminNotes || undefined,
            quotedAmount: quotedAmount ? parseFloat(quotedAmount) : quote.quotedAmount ?? undefined,
          })}
          disabled={updateMutation.isPending}
        >
          {updateMutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}
