import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Loader2, Plus, Trash2 } from "lucide-react";

export default function AdminManagement() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const { data: admins, isLoading, refetch } = trpc.adminAuth.list.useQuery();
  const createMutation = trpc.adminAuth.create.useMutation();
  const deactivateMutation = trpc.adminAuth.deactivate.useMutation();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Email and password are required");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    try {
      await createMutation.mutateAsync({ email, password, name });
      toast.success("Admin account created successfully");
      setEmail("");
      setPassword("");
      setName("");
      setOpen(false);
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to create admin");
    }
  };

  const handleDeactivate = async (id: number) => {
    if (!confirm("Are you sure you want to deactivate this admin?")) return;

    try {
      await deactivateMutation.mutateAsync({ id });
      toast.success("Admin deactivated");
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to deactivate admin");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Admin Management</h1>
          <p className="text-slate-600 mt-1">Create and manage admin accounts</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-orange-600 hover:bg-orange-700">
              <Plus className="w-4 h-4 mr-2" />
              Create Admin
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Admin Account</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Email
                </label>
                <Input
                  type="email"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={createMutation.isPending}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Password
                </label>
                <Input
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={createMutation.isPending}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Name (Optional)
                </label>
                <Input
                  type="text"
                  placeholder="Admin name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={createMutation.isPending}
                />
              </div>
              <Button
                type="submit"
                disabled={createMutation.isPending}
                className="w-full bg-orange-600 hover:bg-orange-700"
              >
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Admin"
                )}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <Card className="p-8 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-orange-600" />
        </Card>
      ) : !admins || admins.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-slate-600">No admin accounts found</p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {admins.map((admin) => (
            <Card key={admin.id} className="p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-900">{admin.name || "Unnamed Admin"}</p>
                <p className="text-sm text-slate-600">{admin.email}</p>
                {admin.lastLogin && (
                  <p className="text-xs text-slate-500 mt-1">
                    Last login: {new Date(admin.lastLogin).toLocaleDateString()}
                  </p>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDeactivate(admin.id)}
                disabled={deactivateMutation.isPending}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
