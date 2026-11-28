"use client";
import GenreManager from "../components/genre-manager";
import { useStudio } from "../studio-provider";

export default function GenresPage() {
  const { token, refresh } = useStudio();
  if (!token) return null;
  return <GenreManager token={token} changed={refresh} />;
}
