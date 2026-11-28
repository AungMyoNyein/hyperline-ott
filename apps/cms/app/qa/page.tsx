"use client";
import ContentTools from "../components/content-tools";
import { useStudio } from "../studio-provider";

export default function QaPage() {
  const { token, edit } = useStudio();
  if (!token) return null;
  return <ContentTools token={token} mode="qa" edit={edit} />;
}
