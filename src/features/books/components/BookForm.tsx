import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HttpError } from "@/shared/api/http";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/Field";
import { useCreateBook } from "../api/mutations";
import { BookInputSchema, GENRES, GENRE_LABELS, type Book, type BookInput } from "../api/schemas";

export function BookForm({ onCreated }: { onCreated: (book: Book) => void }) {
  const createBook = useCreateBook();
  const genreId = useId();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BookInput>({
    resolver: zodResolver(BookInputSchema),
    defaultValues: { genre: "roman" },
  });

  async function onSubmit(input: BookInput) {
    try {
      const book = await createBook.mutateAsync(input);
      onCreated(book);
    } catch (error) {
      if (error instanceof HttpError && error.code === "isbn_taken") {
        setError("isbn", { message: "Cet ISBN est déjà au catalogue" });
      } else {
        setError("root", { message: "L'enregistrement a échoué, réessayez." });
      }
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-3">
      <Field label="Titre" error={errors.title?.message} {...register("title")} />
      <Field label="Auteur" error={errors.author?.message} {...register("author")} />
      <Field label="ISBN" inputMode="numeric" error={errors.isbn?.message} {...register("isbn")} />
      <Field
        label="Année"
        type="number"
        error={errors.year?.message}
        {...register("year", { valueAsNumber: true })}
      />
      <div className="grid gap-1">
        <label htmlFor={genreId} className="text-sm font-medium">
          Genre
        </label>
        <select
          id={genreId}
          aria-invalid={errors.genre ? true : undefined}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
          {...register("genre")}
        >
          {GENRES.map((genre) => (
            <option key={genre} value={genre}>
              {GENRE_LABELS[genre]}
            </option>
          ))}
        </select>
        {errors.genre && <p className="text-sm text-destructive">{errors.genre.message}</p>}
      </div>
      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </form>
  );
}
