"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ExternalLink, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@lib/auth-client";
import { uploadImageFile } from "@lib/client-upload";
import { toast } from "sonner";

export default function SettingsPage() {
  const { data: session, refetch } = useSession();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/user/profile");
      if (!res.ok) return;
      const profile = await res.json();
      setName(profile.name || "");
      setUsername(profile.username || "");
      setBio(profile.bio || "");
      setAvatarUrl(profile.image || "");
    };
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, bio }),
      });
      if (!res.ok) throw new Error("Failed to save profile");
      const updated = await res.json();
      setUsername(updated.username || "");
      await refetch?.();
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const uploaded = await uploadImageFile(file, "avatar");
      const response = await fetch("/api/user/avatar", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: uploaded.url }),
      });
      if (!response.ok) throw new Error("Failed to update avatar");
      setAvatarUrl(uploaded.url);
      await refetch?.();
      toast.success("Avatar updated");
    } catch (error) {
      toast.error(error.message || "Avatar update failed");
    } finally {
      setUploadingAvatar(false);
      e.target.value = "";
    }
  };

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Profile & settings</h2>
          <p className="text-sm text-muted-foreground">
            Update how you appear on Quote-Me posters and your public creator
            profile.
          </p>
        </div>
        {username ? (
          <Button asChild variant="outline" size="sm">
            <Link href={`/u/${encodeURIComponent(username)}`}>
              <ExternalLink className="size-3.5" />
              View /u/{username}
            </Link>
          </Button>
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Avatar</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-4">
          {avatarUrl || session?.user?.image ? (
            <Image
              src={avatarUrl || session.user.image}
              alt="Avatar"
              width={64}
              height={64}
              className="size-16 rounded-full object-cover ring-1 ring-border"
            />
          ) : (
            <div className="flex size-16 items-center justify-center rounded-full bg-muted text-lg font-semibold">
              {(name || "Q").slice(0, 1).toUpperCase()}
            </div>
          )}
          <label>
            <Button
              asChild
              variant="outline"
              size="sm"
              disabled={uploadingAvatar}
            >
              <span>{uploadingAvatar ? "Uploading…" : "Upload new photo"}</span>
            </Button>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Public profile</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Display name</Label>
              <Input
                id="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="username">Username handle</Label>
              <Input
                id="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="yourhandle"
              />
              <p className="text-xs text-muted-foreground">
                Your public creator page lives at /u/{username || "yourhandle"}.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell readers what you write about…"
                maxLength={280}
              />
            </div>

            <div>
              <Button type="submit" disabled={saving}>
                <Save className="size-4" />
                {saving ? "Saving…" : "Save profile"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
