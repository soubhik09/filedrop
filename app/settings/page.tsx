"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase-client";
import { toast } from "sonner";
import { AlertCircle } from "lucide-react";

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ email?: string; user_metadata?: { name?: string } } | null>(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => { setUser(data.user); setName(data.user?.user_metadata?.name || ""); });
  }, []);

  const handleUpdateName = async () => {
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ data: { name } });
    if (error) toast.error("Failed to update name"); else toast.success("Name updated");
    setSaving(false);
  };

  const handleChangePassword = async () => {
    if (!user?.email) return;
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(user.email, { redirectTo: `${window.location.origin}/login` });
    if (error) toast.error("Failed to send reset email"); else toast.success("Password reset email sent");
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try { toast.success("Account deletion requested. Contact support to complete."); setDeleteDialog(false); }
    finally { setDeleting(false); }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 pb-20 md:pb-0">
          <div className="mx-auto max-w-lg px-6 py-6">
            <h1 className="mb-1 text-lg font-semibold">Settings</h1>
            <p className="mb-6 text-xs text-muted-foreground">Manage your account</p>

            <Card className="mb-4">
              <CardHeader className="pb-3"><CardTitle className="text-sm">Profile</CardTitle><CardDescription className="text-xs">Update your personal info</CardDescription></CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1.5"><Label htmlFor="email" className="text-xs">Email</Label><Input id="email" value={user?.email || ""} disabled className="h-9 text-sm opacity-50" /></div>
                <div className="space-y-1.5"><Label htmlFor="name" className="text-xs">Display Name</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="h-9 text-sm" /></div>
                <Button onClick={handleUpdateName} disabled={saving} size="sm" className="rounded-full text-xs">{saving ? "Saving..." : "Save Changes"}</Button>
              </CardContent>
            </Card>

            <Card className="mb-4">
              <CardHeader className="pb-3"><CardTitle className="text-sm">Password</CardTitle><CardDescription className="text-xs">Send a password reset link</CardDescription></CardHeader>
              <CardContent><Button variant="outline" size="sm" onClick={handleChangePassword} className="text-xs">Send Reset Link</Button></CardContent>
            </Card>

            <Separator className="my-6" />

            <Card className="border-destructive/20">
              <CardHeader className="pb-3"><CardTitle className="text-sm text-destructive">Danger Zone</CardTitle><CardDescription className="text-xs">Permanently delete your account</CardDescription></CardHeader>
              <CardContent><Button variant="destructive" size="sm" onClick={() => setDeleteDialog(true)} className="text-xs">Delete Account</Button></CardContent>
            </Card>
          </div>
        </main>
      </div>
      <MobileNav />

      <Dialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-sm"><AlertCircle className="h-4 w-4 text-destructive" />Delete Account</DialogTitle>
            <DialogDescription className="text-xs">This cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setDeleteDialog(false)} disabled={deleting}>Cancel</Button>
            <Button variant="destructive" size="sm" onClick={handleDeleteAccount} disabled={deleting}>{deleting ? "Deleting..." : "Delete Account"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
