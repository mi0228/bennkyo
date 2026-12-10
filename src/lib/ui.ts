// 事業部ごとのチームカラー（表示順 sortOrder で割り当てるので、隣り合う事業部は必ず別の色になる）
const TEAM_COLORS = [
  { band: "from-sky-600 to-blue-800", chip: "bg-sky-100 text-sky-800" },
  { band: "from-emerald-500 to-teal-700", chip: "bg-emerald-100 text-emerald-800" },
  { band: "from-amber-500 to-orange-700", chip: "bg-amber-100 text-amber-800" },
  { band: "from-rose-500 to-red-700", chip: "bg-rose-100 text-rose-800" },
  { band: "from-violet-500 to-purple-800", chip: "bg-violet-100 text-violet-800" },
  { band: "from-cyan-500 to-cyan-800", chip: "bg-cyan-100 text-cyan-800" },
  { band: "from-lime-500 to-green-700", chip: "bg-lime-100 text-lime-800" },
  { band: "from-fuchsia-500 to-pink-700", chip: "bg-fuchsia-100 text-fuchsia-800" },
];

export function teamColor(division: { sortOrder: number }) {
  const i = ((division.sortOrder % TEAM_COLORS.length) + TEAM_COLORS.length) % TEAM_COLORS.length;
  return TEAM_COLORS[i];
}

export function photoUrl(photoFilename: string | null | undefined): string {
  return photoFilename ? `/api/uploads/${encodeURIComponent(photoFilename)}` : "/default-avatar.svg";
}
