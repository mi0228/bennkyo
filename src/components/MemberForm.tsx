"use client";

/* eslint-disable @next/next/no-img-element -- プレビュー(blob URL)と認証付き画像のため */
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ALLOWED_PHOTO_MIME_TYPES, memberInputSchema, type MemberInput } from "@/lib/validation/member";
import { photoUrl } from "@/lib/ui";
import { SkillToggleGroup } from "./SkillToggleGroup";
import { ErrorBox, Field, inputClass, primaryButton, secondaryButton } from "./ui";

type Option = { id: string; name: string; isActive: boolean };
type UserOption = { id: string; email: string; profile: { id: string; name: string } | null };

type Props = {
  mode: "create" | "edit";
  memberId?: string;
  defaultValues?: MemberInput & { photoFilename: string | null; ownerUserId: string | null };
  divisions: Option[];
  skills: Option[];
  /** 管理者のときだけ渡す（紐付けアカウント欄） */
  users?: UserOption[];
};

export function MemberForm({ mode, memberId, defaultValues, divisions, skills, users }: Props) {
  const router = useRouter();
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [ownerUserId, setOwnerUserId] = useState(defaultValues?.ownerUserId ?? "");
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MemberInput>({
    resolver: zodResolver(memberInputSchema),
    defaultValues: defaultValues ?? { name: "", divisionId: "", location: "", responsibilities: "", workHistory: "", hobbies: "", skillIds: [] },
  });

  // 選択した写真のプレビューURL。差し替え時・画面を離れるときに解放する
  const choosePhoto = (file: File | null) => {
    setPhoto(file);
    setPreview(file ? URL.createObjectURL(file) : null);
    setRemovePhoto(false);
  };
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const currentPhoto = preview ?? (removePhoto ? photoUrl(null) : photoUrl(defaultValues?.photoFilename));
  const hasExistingPhoto = Boolean(defaultValues?.photoFilename) && !removePhoto;

  const onSubmit = async (values: MemberInput) => {
    setServerError(null);
    const fd = new FormData();
    fd.set("name", values.name);
    fd.set("divisionId", values.divisionId);
    fd.set("location", values.location);
    fd.set("responsibilities", values.responsibilities ?? "");
    fd.set("workHistory", values.workHistory ?? "");
    fd.set("hobbies", values.hobbies ?? "");
    values.skillIds.forEach((id) => fd.append("skillIds", id));
    if (photo) fd.set("photo", photo);
    if (removePhoto && !photo) fd.set("removePhoto", "true");
    if (users) fd.set("ownerUserId", ownerUserId);

    const res = await fetch(mode === "create" ? "/api/members" : `/api/members/${memberId}`, {
      method: mode === "create" ? "POST" : "PUT",
      body: fd,
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return setServerError(body.message ?? "保存に失敗しました。");
    router.push(`/members/${body.id}`);
    router.refresh();
  };

  const label = (o: Option) => (o.isActive ? o.name : `${o.name}（無効）`);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 md:p-8">
      <ErrorBox message={serverError} />

      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <img src={currentPhoto} alt="顔写真プレビュー" className="h-32 w-32 rounded-full object-cover ring-4 ring-slate-100" />
        <div className="space-y-2">
          <p className="text-sm font-bold text-slate-700">顔写真</p>
          <input
            type="file"
            accept={ALLOWED_PHOTO_MIME_TYPES.join(",")}
            onChange={(e) => choosePhoto(e.target.files?.[0] ?? null)}
            className="block text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-medium file:text-blue-700 hover:file:bg-blue-100"
          />
          <p className="text-xs text-slate-500">jpg / png / webp、5MBまで</p>
          {mode === "edit" && hasExistingPhoto && !photo && (
            <button type="button" onClick={() => setRemovePhoto(true)} className="text-sm text-red-600 underline">
              写真を削除する
            </button>
          )}
          {removePhoto && !photo && <p className="text-sm text-amber-700">保存すると写真が削除されます。</p>}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Field label="氏名" required error={errors.name?.message}>
          <input {...register("name")} className={inputClass} />
        </Field>
        <Field label="所属事業部" required error={errors.divisionId?.message}>
          <select {...register("divisionId")} className={inputClass}>
            <option value="">選択してください</option>
            {divisions.map((d) => (
              <option key={d.id} value={d.id}>{label(d)}</option>
            ))}
          </select>
        </Field>
        <Field label="勤務地" required error={errors.location?.message}>
          <input {...register("location")} placeholder="例: 東京本社" className={inputClass} />
        </Field>
        {users && (
          <Field label="紐付けアカウント（管理者のみ）">
            <select value={ownerUserId} onChange={(e) => setOwnerUserId(e.target.value)} className={inputClass}>
              <option value="">紐付けない</option>
              {users.map((u) => (
                <option key={u.id} value={u.id} disabled={u.profile !== null && u.profile.id !== memberId}>
                  {u.email}
                  {u.profile && u.profile.id !== memberId ? `（${u.profile.name} に紐付け済み）` : ""}
                </option>
              ))}
            </select>
          </Field>
        )}
      </div>

      <Field label="所有スキル">
        <Controller
          control={control}
          name="skillIds"
          render={({ field }) => <SkillToggleGroup options={skills} selected={field.value} onChange={field.onChange} />}
        />
      </Field>

      <Field label="担当業務" error={errors.responsibilities?.message}>
        <textarea {...register("responsibilities")} rows={4} className={inputClass} />
      </Field>
      <Field label="職歴" error={errors.workHistory?.message}>
        <textarea {...register("workHistory")} rows={4} className={inputClass} />
      </Field>
      <Field label="趣味" error={errors.hobbies?.message}>
        <textarea {...register("hobbies")} rows={3} className={inputClass} />
      </Field>

      <div className="flex gap-3 border-t border-slate-100 pt-6">
        <button type="submit" disabled={isSubmitting} className={primaryButton}>
          {isSubmitting ? "送信中…" : mode === "create" ? "登録する" : "更新する"}
        </button>
        <button type="button" onClick={() => router.back()} className={secondaryButton}>キャンセル</button>
      </div>
    </form>
  );
}
