/** Simple Icons CDN slugs + brand colors for the sign-in hero. */
export const SIGN_IN_TECH_STACK = [
  { name: "Node.js", slug: "nodedotjs", color: "5FA04E" },
  { name: "React", slug: "react", color: "61DAFB" },
  { name: "Next.js", slug: "nextdotjs", color: "FFFFFF" },
  { name: "TypeScript", slug: "typescript", color: "3178C6" },
  { name: "Flutter", slug: "flutter", color: "02569B" },
  { name: "PostgreSQL", slug: "postgresql", color: "4169E1" },
  { name: "Prisma", slug: "prisma", color: "C5D3E8" },
  { name: "AWS", slug: "amazonaws", color: "FF9900" },
] as const;

export function techIconUrl(slug: string, color: string) {
  return `https://cdn.simpleicons.org/${slug}/${color}`;
}