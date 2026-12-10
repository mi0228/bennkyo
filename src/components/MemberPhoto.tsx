/* eslint-disable @next/next/no-img-element -- 認証付きAPIから配信するため next/image は使わない */
import { photoUrl } from "@/lib/ui";

export function MemberPhoto({ photoFilename, name, className = "" }: { photoFilename: string | null; name: string; className?: string }) {
  return <img src={photoUrl(photoFilename)} alt={`${name}の顔写真`} className={`object-cover bg-slate-200 ${className}`} />;
}
