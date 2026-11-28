"use client";
import HomepageEditor from "../components/homepage-editor";
import { useStudio } from "../studio-provider";

export default function HomepagePage() {
  const { token } = useStudio();
  if (!token) return null;
  return <HomepageEditor token={token} />;
}
