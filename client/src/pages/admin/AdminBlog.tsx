import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { Plus, Pencil, Trash2, Search, FileText, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Controller } from "react-hook-form";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  excerpt: z.string().optional(),
  content: z.string().optional(),
  authorName: z.string().optional(),
  category: z.string().optional(),
  status: z.enum(["draft", "published"]).optional(),
  isFeatured: z.boolean().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export function AdminBlogList() {
  const [search, setSearch] = useState("");
  const utils = trpc.useUtils();
  const { data, isLoading } = trpc.blog.list.useQuery({ search: search || undefined, limit: 50 });
  const posts = data?.items ?? [];

  const deleteMutation = trpc.blog.delete.useMutation({
    onSuccess: () => { toast.success("Post deleted"); utils.blog.list.invalidate(); },
    onError: () => toast.error("Failed to delete post"),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Blog Posts</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your blog content</p>
        </div>
        <Link href="/admin/blog/new"><Button><Plus className="w-4 h-4 mr-2" /> New Post</Button></Link>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search posts..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Title</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Category</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Author</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Status</th>
                <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i}><td colSpan={5} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td></tr>
                  ))
                : posts.length === 0 ? (
                    <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">No posts found</td></tr>
                  )
                : posts.map((post) => (
                    <tr key={post.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground line-clamp-1">{post.title}</p>
                        <p className="text-xs text-muted-foreground">{post.slug}</p>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{post.category || "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground">{post.authorName || "—"}</td>
                      <td className="px-4 py-3">
                        <Badge className={post.status === "published" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-xs" : "bg-amber-100 text-amber-700 text-xs"}>
                          {post.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/admin/blog/${post.id}/edit`}>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0"><Pencil className="w-3.5 h-3.5" /></Button>
                          </Link>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50">
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Post</AlertDialogTitle>
                                <AlertDialogDescription>Delete "{post.title}"? This cannot be undone.</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => deleteMutation.mutate({ id: post.id })} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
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

export function AdminBlogForm({ id }: { id?: string }) {
  const [, navigate] = useLocation();
  const isEdit = !!id && id !== "new";
  const postId = isEdit ? parseInt(id) : undefined;

  const { data: post, isLoading } = trpc.blog.byId.useQuery({ id: postId! }, { enabled: isEdit });
  const utils = trpc.useUtils();

  const upsertMutation = trpc.blog.upsert.useMutation({
    onSuccess: () => { toast.success(isEdit ? "Post updated!" : "Post created!"); utils.blog.list.invalidate(); navigate("/admin/blog"); },
    onError: (err) => toast.error("Failed: " + err.message),
  });

  const { register, handleSubmit, setValue, watch, control, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: "draft", isFeatured: false },
  });

  const nameValue = watch("title");
  if (!isEdit && nameValue) {
    const slug = nameValue.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    setValue("slug", slug);
  }

  if (isEdit && isLoading) return <Skeleton className="h-64 w-full rounded-2xl" />;

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate("/admin/blog")}>
          <ArrowLeft className="w-4 h-4 mr-1" /> Back
        </Button>
        <h1 className="font-heading text-2xl font-bold text-foreground">{isEdit ? "Edit Post" : "New Blog Post"}</h1>
      </div>

      <form onSubmit={handleSubmit((data) => upsertMutation.mutate({ ...data, id: postId }))} className="space-y-6">
        <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
          <div className="space-y-1.5">
            <Label>Title *</Label>
            <Input placeholder="Post title" {...register("title")} />
            {errors.title && <p className="text-xs text-red-500">{errors.title.message}</p>}
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <Label>Slug *</Label>
              <Input placeholder="post-slug" {...register("slug")} />
            </div>
            <div className="space-y-1.5">
              <Label>Author</Label>
              <Input placeholder="Author name" {...register("authorName")} />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Input placeholder="e.g. Buying Guide" {...register("category")} />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Controller name="status" control={control} render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                  </SelectContent>
                </Select>
              )} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Excerpt</Label>
            <Textarea placeholder="Short summary..." rows={2} {...register("excerpt")} />
          </div>
          <div className="space-y-1.5">
            <Label>Content</Label>
            <Textarea placeholder="Full article content (supports Markdown headings with ##)..." rows={10} {...register("content")} />
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl border border-border">
            <Label>Featured Post</Label>
            <Controller name="isFeatured" control={control} render={({ field }) => (
              <Switch checked={!!field.value} onCheckedChange={field.onChange} />
            )} />
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
          <h3 className="font-semibold text-foreground">SEO</h3>
          <div className="space-y-1.5"><Label>Meta Title</Label><Input {...register("metaTitle")} /></div>
          <div className="space-y-1.5"><Label>Meta Description</Label><Textarea rows={2} {...register("metaDescription")} /></div>
        </div>

        <div className="flex gap-3">
          <Button type="submit" disabled={upsertMutation.isPending}>{upsertMutation.isPending ? "Saving..." : isEdit ? "Update Post" : "Create Post"}</Button>
          <Button type="button" variant="outline" onClick={() => navigate("/admin/blog")}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
