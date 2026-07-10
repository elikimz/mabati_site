import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { ArrowLeft, Phone, Mail, Calendar, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";

const STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  read: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  replied: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  archived: "bg-muted text-muted-foreground",
};

export function AdminInquiriesList() {
  const [statusFilter, setStatusFilter] = useState("");
  const { data, isLoading } = trpc.inquiries.list.useQuery({ status: statusFilter || undefined, limit: 50 });
  const inquiries = data?.items ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Customer Inquiries</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage contact form submissions</p>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="All statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Statuses</SelectItem>
            {["new", "read", "replied", "archived"].map((s) => (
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
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">From</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Subject</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Date</th>
                <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}><td colSpan={5} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td></tr>
                  ))
                : inquiries.length === 0 ? (
                    <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">No inquiries found</td></tr>
                  )
                : inquiries.map((inquiry) => (
                    <tr key={inquiry.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{inquiry.name}</p>
                        <p className="text-xs text-muted-foreground">{inquiry.email || inquiry.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground line-clamp-1 max-w-xs">{inquiry.subject || inquiry.message}</td>
                      <td className="px-4 py-3">
                        <Badge className={cn("text-xs capitalize", STATUS_COLORS[inquiry.status] ?? "")}>{inquiry.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">
                        {new Date(inquiry.createdAt).toLocaleDateString("en-KE")}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link href={`/admin/inquiries/${inquiry.id}`}>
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

export function AdminInquiryDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [adminNotes, setAdminNotes] = useState("");
  const [newStatus, setNewStatus] = useState("");

  const { data: inquiry, isLoading } = trpc.inquiries.byId.useQuery({ id: parseInt(id) });
  const utils = trpc.useUtils();

  const updateMutation = trpc.inquiries.updateStatus.useMutation({
    onSuccess: () => { toast.success("Inquiry updated!"); utils.inquiries.byId.invalidate({ id: parseInt(id) }); },
    onError: () => toast.error("Failed to update"),
  });

  if (isLoading) return <Skeleton className="h-64 w-full rounded-2xl" />;
  if (!inquiry) return <div className="text-muted-foreground">Inquiry not found</div>;

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate("/admin/inquiries")}>
          <ArrowLeft className="w-4 h-4 mr-1" /> Back
        </Button>
        <h1 className="font-heading text-2xl font-bold text-foreground">Inquiry Details</h1>
        <Badge className={cn("text-xs capitalize", STATUS_COLORS[inquiry.status] ?? "")}>{inquiry.status}</Badge>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <h3 className="font-semibold text-foreground">Contact Information</h3>
        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          <div className="font-medium text-foreground">{inquiry.name}</div>
          {inquiry.phone && <div className="flex items-center gap-2 text-muted-foreground"><Phone className="w-4 h-4" />{inquiry.phone}</div>}
          {inquiry.email && <div className="flex items-center gap-2 text-muted-foreground"><Mail className="w-4 h-4" />{inquiry.email}</div>}
          <div className="flex items-center gap-2 text-muted-foreground"><Calendar className="w-4 h-4" />{new Date(inquiry.createdAt).toLocaleDateString("en-KE", { dateStyle: "long" })}</div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 space-y-3">
        <h3 className="font-semibold text-foreground flex items-center gap-2"><MessageSquare className="w-4 h-4 text-primary" />Message</h3>
        {inquiry.subject && <p className="text-sm font-medium text-foreground">{inquiry.subject}</p>}
        <p className="text-sm text-muted-foreground bg-muted/50 p-4 rounded-xl leading-relaxed">{inquiry.message}</p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <h3 className="font-semibold text-foreground">Update Status</h3>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select value={newStatus || inquiry.status} onValueChange={setNewStatus}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {["new", "read", "replied", "archived"].map((s) => (
                <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Admin Notes</Label>
          <Textarea
            placeholder="Internal notes..."
            rows={3}
            value={adminNotes || inquiry.adminReply || ""}
            onChange={(e) => setAdminNotes(e.target.value)}
          />
        </div>
        <Button
          onClick={() => updateMutation.mutate({
            id: inquiry.id,
            status: (newStatus || inquiry.status) as any,
            adminReply: adminNotes || inquiry.adminReply || undefined,
          })}
          disabled={updateMutation.isPending}
        >
          {updateMutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}
