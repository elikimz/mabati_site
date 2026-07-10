import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { ArrowLeft, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

const schema = z.object({
  categoryId: z.number({ error: "Category is required" }),
  name: z.string().min(1, "Name is required"),
  slug: z.string().min(1, "Slug is required"),
  shortDescription: z.string().optional(),
  description: z.string().optional(),
  pricePerSheet: z.number().optional(),
  pricePerMetre: z.number().optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
  inStock: z.boolean().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function AdminProductForm({ id: propId }: { id?: string } = {}) {
  const params = useParams<{ id: string }>();
  const id = propId ?? params.id;
  const [, navigate] = useLocation();
  const isEdit = !!id && id !== "new";
  const productId = isEdit ? parseInt(id) : undefined;

  const [colors, setColors] = useState<string[]>([]);
  const [gauges, setGauges] = useState<string[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const [features, setFeatures] = useState<string[]>([]);
  const [colorInput, setColorInput] = useState("");
  const [gaugeInput, setGaugeInput] = useState("");
  const [sizeInput, setSizeInput] = useState("");
  const [featureInput, setFeatureInput] = useState("");

  const { data: categories } = trpc.categories.list.useQuery();
  const { data: product, isLoading: loadingProduct } = trpc.products.byId.useQuery(
    { id: productId! },
    { enabled: isEdit }
  );
  const utils = trpc.useUtils();

  const upsertMutation = trpc.products.upsert.useMutation({
    onSuccess: () => {
      toast.success(isEdit ? "Product updated!" : "Product created!");
      utils.products.list.invalidate();
      navigate("/admin/products");
    },
    onError: (err) => toast.error("Failed to save product: " + err.message),
  });

  const { register, handleSubmit, setValue, watch, control, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { isActive: true, inStock: true, isFeatured: false },
  });

  useEffect(() => {
    if (product) {
      reset({
        categoryId: product.categoryId,
        name: product.name,
        slug: product.slug,
        shortDescription: product.shortDescription ?? "",
        description: product.description ?? "",
        pricePerSheet: product.pricePerSheet ?? undefined,
        pricePerMetre: product.pricePerMetre ?? undefined,
        isFeatured: product.isFeatured ?? false,
        isActive: product.isActive ?? true,
        inStock: product.inStock ?? true,
        metaTitle: product.metaTitle ?? "",
        metaDescription: product.metaDescription ?? "",
      });
      setColors((product.availableColors as string[]) ?? []);
      setGauges((product.availableGauges as string[]) ?? []);
      setSizes((product.availableSizes as string[]) ?? []);
      setFeatures((product.features as string[]) ?? []);
    }
  }, [product, reset]);

  const nameValue = watch("name");
  useEffect(() => {
    if (!isEdit && nameValue) {
      setValue("slug", nameValue.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
    }
  }, [nameValue, isEdit, setValue]);

  const onSubmit = (data: FormData) => {
    upsertMutation.mutate({
      ...data,
      id: productId,
      availableColors: colors,
      availableGauges: gauges,
      availableSizes: sizes,
      features,
    });
  };

  const addTag = (list: string[], setList: (v: string[]) => void, input: string, setInput: (v: string) => void) => {
    if (input.trim() && !list.includes(input.trim())) {
      setList([...list, input.trim()]);
      setInput("");
    }
  };

  const removeTag = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.filter((i) => i !== item));
  };

  if (isEdit && loadingProduct) {
    return (
      <div className="space-y-4 max-w-2xl">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate("/admin/products")}>
          <ArrowLeft className="w-4 h-4 mr-1" /> Back
        </Button>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          {isEdit ? "Edit Product" : "Add New Product"}
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
          <h3 className="font-semibold text-foreground">Basic Information</h3>

          <div className="grid sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <Label>Category *</Label>
              <Controller
                name="categoryId"
                control={control}
                render={({ field }) => (
                  <Select value={field.value?.toString()} onValueChange={(v) => field.onChange(parseInt(v))}>
                    <SelectTrigger><SelectValue placeholder="Select category..." /></SelectTrigger>
                    <SelectContent>
                      {categories?.map((c) => <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.categoryId && <p className="text-xs text-red-500">{errors.categoryId.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Product Name *</Label>
              <Input placeholder="e.g. Box Profile Gauge 30" {...register("name")} />
              {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Slug *</Label>
            <Input placeholder="e.g. box-profile-gauge-30" {...register("slug")} />
            {errors.slug && <p className="text-xs text-red-500">{errors.slug.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Short Description</Label>
            <Input placeholder="Brief one-line description" {...register("shortDescription")} />
          </div>

          <div className="space-y-1.5">
            <Label>Full Description</Label>
            <Textarea placeholder="Detailed product description..." rows={4} {...register("description")} />
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
          <h3 className="font-semibold text-foreground">Pricing</h3>
          <div className="grid sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <Label>Price per Sheet (KES)</Label>
              <Input type="number" placeholder="e.g. 850" {...register("pricePerSheet", { valueAsNumber: true })} />
            </div>
            <div className="space-y-1.5">
              <Label>Price per Metre (KES)</Label>
              <Input type="number" placeholder="e.g. 280" {...register("pricePerMetre", { valueAsNumber: true })} />
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
          <h3 className="font-semibold text-foreground">Options & Variants</h3>

          {[
            { label: "Available Colours", list: colors, setList: setColors, input: colorInput, setInput: setColorInput, placeholder: "e.g. Tile Red" },
            { label: "Available Gauges", list: gauges, setList: setGauges, input: gaugeInput, setInput: setGaugeInput, placeholder: "e.g. Gauge 28" },
            { label: "Available Lengths", list: sizes, setList: setSizes, input: sizeInput, setInput: setSizeInput, placeholder: "e.g. 3m" },
            { label: "Key Features", list: features, setList: setFeatures, input: featureInput, setInput: setFeatureInput, placeholder: "e.g. Anti-corrosion coating" },
          ].map(({ label, list, setList, input, setInput, placeholder }) => (
            <div key={label} className="space-y-2">
              <Label>{label}</Label>
              <div className="flex gap-2">
                <Input
                  placeholder={placeholder}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(list, setList, input, setInput); } }}
                />
                <Button type="button" variant="outline" size="sm" onClick={() => addTag(list, setList, input, setInput)}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {list.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {list.map((item) => (
                    <span key={item} className="flex items-center gap-1 bg-muted px-2.5 py-1 rounded-full text-xs font-medium text-foreground">
                      {item}
                      <button type="button" onClick={() => removeTag(list, setList, item)} className="text-muted-foreground hover:text-foreground">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <h3 className="font-semibold text-foreground">Visibility & Status</h3>
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { name: "isActive" as const, label: "Active" },
              { name: "inStock" as const, label: "In Stock" },
              { name: "isFeatured" as const, label: "Featured" },
            ].map(({ name, label }) => (
              <div key={name} className="flex items-center justify-between p-3 rounded-xl border border-border">
                <Label className="cursor-pointer">{label}</Label>
                <Controller
                  name={name}
                  control={control}
                  render={({ field }) => (
                    <Switch checked={!!field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
          <h3 className="font-semibold text-foreground">SEO</h3>
          <div className="space-y-1.5">
            <Label>Meta Title</Label>
            <Input placeholder="SEO title" {...register("metaTitle")} />
          </div>
          <div className="space-y-1.5">
            <Label>Meta Description</Label>
            <Textarea placeholder="SEO description" rows={2} {...register("metaDescription")} />
          </div>
        </div>

        <div className="flex gap-3">
          <Button type="submit" disabled={upsertMutation.isPending}>
            {upsertMutation.isPending ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate("/admin/products")}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
