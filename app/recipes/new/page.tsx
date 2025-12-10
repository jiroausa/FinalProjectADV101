'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NewRecipe() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [description, setDescription] = useState(''); 
  const [ingredients, setIngredients] = useState('');
  const [instructions, setInstructions] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    let image_url = '';

    if (image) {
      const data = new FormData();
      data.append('image', image);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: data,
      });

      const json = await res.json();
      image_url = json.image_url;
    }

    await fetch('/api/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        description, 
        ingredients,
        instructions,
        image_url,
      }),
    });

    setLoading(false);
    router.push('/');
  }

  return (
    <main className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Add Recipe</h1>

      <form className="space-y-3 bg-white p-4 rounded shadow" onSubmit={handleSubmit}>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          className="w-full p-2 border rounded"
        />

        {}
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description"
          className="w-full p-2 border rounded"
        />

        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files?.[0] || null)}
          className="w-full"
        />

        <textarea
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
          placeholder="Ingredients"
          className="w-full p-2 border rounded"
        />

        <textarea
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          placeholder="Instructions"
          className="w-full p-2 border rounded"
        />

        <button
          disabled={loading}
          className="px-4 py-2 bg-indigo-600 text-white rounded"
        >
          {loading ? 'Saving...' : 'Save'}
        </button>
      </form>
    </main>
  );
}
