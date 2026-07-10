import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { Plus, Pencil, Trash2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

const schema = z.object({
  customerName: z.string().min(1, "Name is required"),
  customerTitle: z.string().optional(),
  content: z.string().min(1, "Content is required"),
  rating: z.number().min(1).max(5).optional(),
  location: z.string().optional(),
  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
});

type FormData = z.infer<typeof schema>;

function TestimonialForm({ item, onSuccess }: { item?: any; onSuccess: () => void }) {
  const isEdit = !!item;
  const utils = trpc.useUtils();

  const upsertMutation = trpc.testimonials.upsert.useMutation({
    onSuccess: () => { toast.success(isEdit ? "Updated!" : "Added!"); utils.testimonials.list.invalidate(); onSuccess(); },
    onError: (err) => toast.error("Failed: " + err.message),
  });

  const { register, handleSubmit, control, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: item ? {
      customerName: item.customerName,
      customerTitle: item.customerTitle ?? "",
      content: item.content,
      rating: item.rating ?? 5,
      location: item.location ?? "",
      isPublished: item.isPublished ?? true,
      isFeatured: item.isFeatured ?? false,
    } : { isPublished: true, isFeatured: false, rating: 5 },
  });

  return (
    <form onSubmit={handleSubmit((data) => upsertMutation.mutate({ ...data, id: item?.id }))} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Customer Name *</Label>
          <Input placeholder="e.g. James Mwangi" {...register("customerName")} />
          {errors.customerName && <p className="text-xs text-red-500">{errors.customerName.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>Title / Company</Label>
          <Input placeholder="e.g. Homeowner, Nairobi" {...register("customerTitle")} />
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Location</Label>
          <Input placeholder="e.g. Kiambu" {...register("location")} />
        </div>
        <div className="space-y-1.5">
          <Label>Rating (1-5)</Label>
          <Input type="number" min={1} max={5} {...register("rating", { valueAsNumber: true })} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Testimonial *</Label>
        <Textarea placeholder="Customer's testimonial..." rows={4} {...register("content")} />
        {errors.content && <p className="text-xs text-red-500">{errors.content.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[
          { name: "isPublished" as const, label: "Published" },
          { name: "isFeatured" as const, label: "Featured" },
        ].map(({ name, label }) => (
          <div key={name} className="flex items-center justify-between p-3 rounded-xl border border-border">
            <Label>{label}</Label>
            <Controller name={name} control={control} render={({ field }) => (
              <Switch checked={!!field.value} onCheckedChange={field.onChange} />
            )} />
          </div>
        ))}
      </div>
      <Button type="submit" disabled={upsertMutation.isPending} className="w-full">
        {upsertMutation.isPending ? "Saving..." : isEdit ? "Update" : "Add Testimonial"}
      </Button>
    </form>
  );
}

export default function AdminTestimonials() {
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const utils = trpc.useUtils();

  const { data, isLoading } = trpc.testimonials.list.useQuery({});
  const items = data ?? [];

  const deleteMutation = trpc.testimonials.delete.useMutation({
    onSuccess: () => { toast.success("Deleted"); utils.testimonials.list.invalidate(); },
    onError: () => toast.error("Failed to delete"),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Testimonials</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage customer reviews and testimonials</p>
        </div>
        <Dialog open={open && !editItem} onOpenChange={(v) => { setOpen(v); if (!v) setEditItem(null); }}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditItem(null)}><Plus className="w-4 h-4 mr-2" /> Add Testimonial</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Add Testimonial</DialogTitle></DialogHeader>
            <TestimonialForm onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)
          : items.length === 0 ? (
              <div className="py-16 text-center text-muted-foreground">
                <Star className="w-10 h-10 mx-auto mb-2 opacity-40" />
                No testimonials yet
              </div>
            )
          : items.map((item: any) => (
              <div key={item.id} className="bg-card border border-border rounded-2xl p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-foreground text-sm">{item.customerName}</p>
                      {item.customerTitle && <span className="text-xs text-muted-foreground">· {item.customerTitle}</span>}
                      <div className="flex items-center gap-0.5 ml-auto">
                        {Array.from({ length: item.rating ?? 5 }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{item.content}</p>
                  </div>
                  <div className="flex items-center gap-1 ml-3">
                    <Dialog open={open && editItem?.id === item.id} onOpenChange={(v) => { setOpen(v); if (!v) setEditItem(null); }}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setEditItem(item)}>
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg">
                        <DialogHeader><DialogTitle>Edit Testimonial</DialogTitle></DialogHeader>
                        <TestimonialForm item={editItem} onSuccess={() => { setOpen(false); setEditItem(null); }} />
                      </DialogContent>
                    </Dialog>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-red-500 hover:text-red-600 hover:bg-red-50">
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Testimonial</AlertDialogTitle>
                          <AlertDialogDescription>Delete this testimonial? This cannot be undone.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteMutation.mutate({ id: item.id })} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </div>
            ))}
      </div>
    </div>
  );
}
