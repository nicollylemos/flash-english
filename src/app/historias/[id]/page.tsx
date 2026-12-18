import { notFound } from "next/navigation";
import { getStory, STORIES } from "@/lib/stories";
import { StoryReader } from "@/components/StoryReader";

export function generateStaticParams() {
  return STORIES.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const story = getStory(id);
  return { title: story ? `${story.title} — Flash English` : "Histórias" };
}

export default async function StoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!getStory(id)) notFound();
  return <StoryReader id={id} />;
}
