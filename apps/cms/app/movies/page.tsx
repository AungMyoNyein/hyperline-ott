"use client";
import MovieLibrary from "../components/movie-library";
import { useStudio } from "../studio-provider";

export default function MoviesPage() {
  const {
    token,
    movies,
    genres,
    loading,
    busy,
    page,
    last,
    setPage,
    edit,
    mutate,
    filters,
    filter,
    applyFilters,
  } = useStudio();

  if (!token) return null;

  return (
    <MovieLibrary
      movies={movies}
      genres={genres}
      loading={loading}
      busy={busy}
      page={page}
      last={last}
      setPage={setPage}
      edit={edit}
      mutate={mutate}
      filters={filters}
      filter={filter}
      apply={applyFilters}
    />
  );
}
