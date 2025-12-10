'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function RecipeDetail() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;

  const [recipe, setRecipe] = useState<any | null>(null);
  const [ratings, setRatings] = useState<any[]>([]);
  const [average, setAverage] = useState<string | null>(null);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (!id) return;

    fetch(`/api/recipes/${id}`)
      .then((r) => r.json())
      .then(setRecipe);

    fetch(`/api/ratings?recipe_id=${id}`)
      .then((r) => r.json())
      .then((d) => {
        setRatings(d.ratings || []);
        setAverage(d.average ?? null);
      });
  }, [id]);

  async function submitRating(e: any) {
    e.preventDefault();

    const res = await fetch('/api/ratings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipe_id: id,
        rating,
        comment,
      }),
    });

    const result = await res.json();
    const added = result.rating || result;

    if (added && added.id) {
      const updatedRatings = [...ratings, added];
      setRatings(updatedRatings);

      const total = updatedRatings.reduce((s, r) => s + r.rating, 0);
      setAverage((total / updatedRatings.length).toFixed(2));

      setRating(5);
      setComment('');
    } else {
      console.error('Invalid rating returned', result);
    }
  }
  

  async function handleDelete() {
    if (!confirm('Delete this recipe?')) return;

    await fetch(`/api/recipes/${id}`, {
      method: 'DELETE',
    });

    router.push('/');
  }

  if (!recipe) {
    return <p className="p-8">Loading...</p>;
  }

  return (
    <main className="max-w-2xl mx-auto p-6">
      <div className="bg-white p-4 rounded shadow">
        <h1 className="text-2xl font-bold">{recipe.name}</h1>
        {recipe.description && (
  <p className="mt-3 text-gray-700 italic">
    {recipe.description}
  </p>
)}
        {recipe.image_url && (
  <img
    src={recipe.image_url}
    alt={recipe.name}
    className="w-full max-h-80 object-cover rounded mt-3"
  />
)}

        <p className="mt-2"><strong>Ingredients: </strong> {recipe.ingredients}</p>
        <p className="mt-2"><strong>Instructions: </strong> {recipe.instructions}</p>

        <div className="mt-4 flex space-x-2">
          <button
            onClick={() => router.push(`/recipes/${id}/edit`)}
            className="px-3 py-1 border rounded"
          >
            Edit
          </button>

          <button
            onClick={handleDelete}
            className="px-3 py-1 border rounded text-red-600"
          >
            Delete
          </button>
        </div>
      </div>

      <section className="mt-6 bg-white p-4 rounded shadow">
        <h2 className="text-lg font-semibold">
          Average: {average ?? 'N/A'}
        </h2>

        <div className="mt-3">
          {ratings.length === 0 ? (
            <p>No ratings yet.</p>
          ) : (
            ratings.map((r) => (
              <div key={r.id} className="border rounded p-2 mb-2">
                <div>⭐ {r.rating}</div>
                <div className="text-sm text-gray-700">{r.comment}</div>
              </div>
            ))
          )}
        </div>

        <form onSubmit={submitRating} className="mt-4 space-y-2">
          <label>
            Score:
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="ml-2 p-1 border rounded"
            >
              <option value={1}>1</option>
              <option value={2}>2</option>
              <option value={3}>3</option>
              <option value={4}>4</option>
              <option value={5}>5</option>
            </select>
          </label>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Comment (optional)"
            className="w-full p-2 border rounded"
          />

          <button className="px-4 py-2 bg-indigo-600 text-white rounded">
            Submit Rating
          </button>
        </form>
      </section>
    </main>
  );
}
