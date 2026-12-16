import { notFound } from "next/navigation";
import { getTopic, TOPICS } from "@/lib/grammar";
import { TopicView } from "@/components/grammar/TopicView";

export function generateStaticParams() {
  return TOPICS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const topic = getTopic(slug);
  return { title: topic ? `${topic.title} — Flash English` : "Gramática" };
}

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!getTopic(slug)) notFound();
  return <TopicView slug={slug} />;
}
