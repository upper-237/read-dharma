import { allPosts } from "../lib/posts";

export async function GET() {
  const posts = await allPosts();
  return Response.json(Object.fromEntries(posts.map((p) => [p.id, p.search])));
}
