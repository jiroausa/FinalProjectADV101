'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function EditRecipe({ params }: { params: { id: string } }) {
  const router = useRouter();

  const [name, setName] = useState('');
  const [description, setDescription] = useState(''); // ✅ NEW
  const [ingredients, setIngredients] = useState('');
  const [instructions, setInstructions] = useState('');
  const [currentImage, setCurrentImage] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/recipes/${params.id}`)
      .then(res => res.json())
      .then(data => {
        setName(data.name || '');
        setDescription(data.description || ''); // ✅ LOAD
        setIngredients(data.ingredients || '');
        setInstructions(data.instructions || '');
        setCurrentImage(data.image_url || '');
      });
  }, [params.id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      let image_url = currentImage;

      if (image) {
        const formData = new FormData();
        formData.append('image', image);

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        const json = await res.json();
        image_url = json.image_url;
      }

      await fetch(`/api/recipes/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description, // ✅ SAVE
          ingredients,
          instructions,
          image_url,
        }),
      });

      router.push('/');
    } catch (err) {
      console.error(err);
      alert('Failed to update recipe');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Edit Recipe</h1>

      <form onSubmit={handleSubmit} className="space-y-3 bg-white p-4 rounded shadow">

        <input
          value={name}
          onChange={e => setName(e.target.value)}
          className="w-full p-2 border rounded"
          placeholder="Name"
        />

        {/* ✅ DESCRIPTION */}
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          className="w-full p-2 border rounded"
          placeholder="Short description"
        />

        {currentImage && (
          <img
            src={currentImage}
            alt="Current"
            className="w-full h-48 object-cover rounded"
          />
        )}

        <input
          type="file"
          accept="image/*"
          onChange={e => setImage(e.target.files?.[0] || null)}
        />

        <textarea
          value={ingredients}
          onChange={e => setIngredients(e.target.value)}
          className="w-full p-2 border rounded"
          placeholder="Ingredients"
        />

        <textarea
          value={instructions}
          onChange={e => setInstructions(e.target.value)}
          className="w-full p-2 border rounded"
          placeholder="Instructions"
        />

        <button
          disabled={loading}
          className="px-4 py-2 bg-indigo-600 text-white rounded"
        >
          {loading ? 'Saving...' : 'Update'}
        </button>
      </form>
    </main>
  );
}
