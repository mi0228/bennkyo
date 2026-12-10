"use client";

type Option = { id: string; name: string; isActive?: boolean };

/** スキルの複数選択ボタン群（クリックで選択/解除をトグル） */
export function SkillToggleGroup({ options, selected, onChange }: { options: Option[]; selected: string[]; onChange: (ids: string[]) => void }) {
  const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = selected.includes(o.id);
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => toggle(o.id)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
              on ? "bg-blue-700 text-white shadow" : "bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
            }`}
          >
            {on && "✓ "}
            {o.name}
            {o.isActive === false && "（無効）"}
          </button>
        );
      })}
    </div>
  );
}
