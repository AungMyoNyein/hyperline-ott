"use client";
import SeriesLibrary from "../components/series-library";
import { useStudio } from "../studio-provider";

export default function SeriesPage() {
  const { token, genres } = useStudio();
  if (!token) return null;
  return <SeriesLibrary token={token} genres={genres} />;
}
