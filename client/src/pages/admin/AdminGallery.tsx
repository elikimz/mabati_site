import { useState } from "react";
import { useLocation } from "wouter";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { Plus, Pencil, Trash2, ArrowLeft, Image } from "lucide-react";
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
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  imageUrl: z.string().min(0),
  location: z.string().optional(),
  category: z.string().optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.number().optional(),
});

type FormData = z.infer<typeof schema>;

function GalleryForm({ item, onSuccess }: { item?: any; onSuccess: () => void }) {
  const [, navigate] = useLocation();
  const isEdit = !!item;
  const utils = trpc.useUtils();

  const upsertMutation = trpc.gallery.upsert.useMutation({
    onSuccess: () => { toast.success(isEdit ? "Item updated!" : "Item added!"); utils.gallery.list.invalidate(); onSuccess(); },
    onError: (err) => toast.error("Failed: " + err.message),
  });

  const { register, handleSubmit, control, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: item ? {
      title: item.title,
      description: item.description ?? "",
      imageUrl: item.imageUrl ?? "",
      location: item.location ?? "",
      category: item.category ?? "",
      isActive: item.isActive ?? true,
      isFeatured: item.isFeatured ?? false,
      sortOrder: item.sortOrder ?? 0,
    } : { isActive: true, isFeatured: false, sortOrder: 0 },
  });

  return (
    <form onSubmit={handleSubmit((data) => upsertMutation.mutate({ title: data.title, imageUrl: data.imageUrl ?? "", description: data.description, category: data.category, location: data.location, isFeatured: data.isFeatured, isActive: data.isActive, sortOrder: data.sortOrder, id: item?.id }))} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Title *</Label>
        <Input placeholder="e.g. Residential Roofing – Kiambu" {...register("title")} />
        {errors.title && <p className="text-xs text-red-500">{errors.title.message}</p>}
      </div>
      <div className="space-y-1.5">
        <Label>Image URL</Label>
        <Input placeholder="https://..." {...register("imageUrl")} />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Location</Label>
          <Input placeholder="e.g. Kiambu, Kenya" {...register("location")} />
        </div>
        <div className="space-y-1.5">
          <Label>Category</Label>
          <Input placeholder="e.g. Residential" {...register("category")} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Description</Label>
        <Textarea placeholder="Project description..." rows={3} {...register("description")} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[
          { name: "isActive" as const, label: "Active" },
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
        {upsertMutation.isPending ? "Saving..." : isEdit ? "Update Item" : "Add Item"}
      </Button>
    </form>
  );
}

export default function AdminGallery() {
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const utils = trpc.useUtils();

  const { data, isLoading } = trpc.gallery.list.useQuery({ limit: 50 });
  const items = data?.items ?? [];

  const deleteMutation = trpc.gallery.delete.useMutation({
    onSuccess: () => { toast.success("Item deleted"); utils.gallery.list.invalidate(); },
    onError: () => toast.error("Failed to delete"),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Project Gallery</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your portfolio of completed projects</p>
        </div>
        <Dialog open={open && !editItem} onOpenChange={(v) => { setOpen(v); if (!v) setEditItem(null); }}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditItem(null)}><Plus className="w-4 h-4 mr-2" /> Add Project</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Add Gallery Item</DialogTitle></DialogHeader>
            <GalleryForm onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-2xl" />)
          : items.length === 0 ? (
              <div className="col-span-3 py-16 text-center text-muted-foreground">
                <Image className="w-10 h-10 mx-auto mb-2 opacity-40" />
                No gallery items yet
              </div>
            )
          : items.map((item) => (
              <div key={item.id} className="bg-card border border-border rounded-2xl overflow-hidden group">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.title} className="w-full h-40 object-cover" />
                ) : (
                  <div className="w-full h-40 bg-muted flex items-center justify-center">
                    <Image className="w-8 h-8 text-muted-foreground opacity-40" />
                  </div>
                )}
                <div className="p-3">
                  <p className="font-medium text-foreground text-sm line-clamp-1">{item.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.location || item.category || "—"}</p>
                  <div className="flex items-center justify-end gap-1 mt-2">
                    <Dialog open={open && editItem?.id === item.id} onOpenChange={(v) => { setOpen(v); if (!v) setEditItem(null); }}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setEditItem(item)}>
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg">
                        <DialogHeader><DialogTitle>Edit Gallery Item</DialogTitle></DialogHeader>
                        <GalleryForm item={editItem} onSuccess={() => { setOpen(false); setEditItem(null); }} />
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
                          <AlertDialogTitle>Delete Item</AlertDialogTitle>
                          <AlertDialogDescription>Delete "{item.title}"? This cannot be undone.</AlertDialogDescription>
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
