import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { seedDivisions } from "./seedData/divisions";
import { seedSkills } from "./seedData/skills";

const prisma = new PrismaClient();

async function main() {
  // 事業部・スキル（upsert）
  for (const [i, name] of seedDivisions.entries()) {
    await prisma.division.upsert({ where: { name }, update: {}, create: { name, sortOrder: i + 1 } });
  }
  for (const [i, name] of seedSkills.entries()) {
    await prisma.skill.upsert({ where: { name }, update: {}, create: { name, sortOrder: i + 1 } });
  }

  // 初期管理者（環境変数が設定されている場合のみ）
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  let adminId: string | null = null;
  if (email && password) {
    const passwordHash = await bcrypt.hash(password, 10);
    const admin = await prisma.user.upsert({
      where: { email },
      update: { role: "admin" },
      create: { email, passwordHash, role: "admin" },
    });
    adminId = admin.id;
  } else {
    console.warn("SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD が未設定のため、初期管理者の作成をスキップしました。");
  }

  // サンプルプロフィール（0件の場合のみ。本番投入前に削除する前提）
  if ((await prisma.profile.count()) === 0) {
    const div = async (name: string) => (await prisma.division.findUniqueOrThrow({ where: { name } })).id;
    const skills = async (names: string[]) =>
      (await prisma.skill.findMany({ where: { name: { in: names } } })).map((s) => ({ id: s.id }));

    await prisma.profile.create({
      data: {
        name: "山田 太郎（ダミー）",
        divisionId: await div("開発事業部"),
        location: "東京本社",
        responsibilities: "社内向け業務システムの設計・開発を担当。\nフロントエンドからインフラまで幅広く対応しています。",
        workHistory: "2015年 入社（開発事業部）\n2019年 業務システム刷新プロジェクト リーダー\n2023年 開発チーム マネージャー",
        hobbies: "週末のキャンプと写真撮影。最近はコーヒーの焙煎にも挑戦中です。",
        ownerUserId: adminId,
        skills: { connect: await skills(["TypeScript", "React", "Next.js", "AWS", "プロジェクトマネジメント"]) },
      },
    });
    await prisma.profile.create({
      data: {
        name: "佐藤 花子（ダミー）",
        divisionId: await div("マーケティング事業部"),
        location: "大阪支社",
        responsibilities: "Webマーケティングとデータ分析を担当。\nキャンペーンの効果測定やレポート作成を行っています。",
        workHistory: "2018年 入社（営業事業部）\n2021年 マーケティング事業部へ異動",
        hobbies: "ヨガ、カフェ巡り",
        skills: { connect: await skills(["データ分析", "Python", "UI/UXデザイン"]) },
      },
    });
    await prisma.profile.create({
      data: {
        name: "鈴木 一郎（ダミー）",
        divisionId: await div("営業事業部"),
        location: "名古屋営業所",
        responsibilities: "中部エリアの法人営業を担当。新規開拓と既存顧客フォローが中心です。",
        workHistory: "2012年 入社\n2020年 名古屋営業所 所長",
        hobbies: "草野球（ポジションはキャッチャー）",
        skills: { connect: await skills(["営業企画"]) },
      },
    });
  }
}

main()
  .then(() => console.log("シード投入が完了しました。"))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
