"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toSearchQuery } from "@/lib/search";
import { SkillToggleGroup } from "./SkillToggleGroup";
import { Field, inputClass, primaryButton, secondaryButton } from "./ui";

type Option = { id: string; name: string };
type Props = {
  divisions: Option[];
  skills: Option[];
  initial: { divisionId?: string; keyword?: string; skillIds: string[] };
};

export function SearchForm({ divisions, skills, initial }: Props) {
  const router = useRouter();
  const [divisionId, setDivisionId] = useState(initial.divisionId ?? "");
  const [keyword, setKeyword] = useState(initial.keyword ?? "");
  const [skillIds, setSkillIds] = useState<string[]>(initial.skillIds);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    router.push(`/search${toSearchQuery({ divisionId, keyword: keyword.trim(), skillIds, page: 1 })}`);
  };
  const onClear = () => {
    setDivisionId("");
    setKeyword("");
    setSkillIds([]);
    router.push("/search");
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="所属事業部">
          <select value={divisionId} onChange={(e) => setDivisionId(e.target.value)} className={inputClass}>
            <option value="">指定しない</option>
            {divisions.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </Field>
        <Field label="担当業務キーワード">
          <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="例: マーケティング" className={inputClass} />
        </Field>
      </div>
      <Field label="所有スキル（いずれかを持つ人）">
        <SkillToggleGroup options={skills} selected={skillIds} onChange={setSkillIds} />
      </Field>
      <div className="flex gap-3">
        <button type="submit" className={primaryButton}>🔍 検索</button>
        <button type="button" onClick={onClear} className={secondaryButton}>条件をクリア</button>
      </div>
    </form>
  );
}
