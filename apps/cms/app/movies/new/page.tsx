"use client";
import MovieEditor from "../../components/movie-editor";
import { useStudio } from "../../studio-provider";

export default function NewMoviePage() {
  const {
    token,
    draft,
    editing,
    busy,
    genres,
    fieldErrors,
    save,
    field,
    source,
    clearEditor,
  } = useStudio();

  if (!token) return null;

  return (
    <MovieEditor
      draft={draft}
      editing={editing}
      busy={busy}
      genres={genres}
      errors={fieldErrors}
      save={save}
      field={field}
      source={source}
      clear={clearEditor}
    />
  );
}
