import Link from 'next/link';

async function getRecipes() {
  const base = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const res = await fetch(`${base}/api/recipes`, { cache: 'no-store' });
  if (!res.ok) return [];
  return res.json();
}

export default async function Home() {
  const recipes = await getRecipes();

  return (
    <main className="max-w-4xl mx-auto p-6">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Recipes</h1>
        <Link
          href="/recipes/new"
          className="bg-indigo-600 text-white px-4 py-2 rounded"
        >
          Add Recipe
        </Link>
      </header>

      {recipes.length === 0 ? (
        <p>No recipes yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recipes.map((r: any) => (
            <div key={r.id} className="bg-white p-4 rounded shadow">
              {r.image_url && (
                <img
                  src={r.image_url}
                  alt={r.name}
                  className="w-full h-48 object-cover rounded mb-3"
                />
              )}

              <h2 className="text-xl font-semibold">{r.name}</h2>
              <p className="text-sm text-gray-500 mt-2">
                {r.ingredients?.slice(0, 80)}
              </p>

              <div className="mt-3 flex space-x-2">
                <Link href={`/recipes/${r.id}`} className="text-indigo-600">
                  View
                </Link>
                <Link href={`/recipes/${r.id}/edit`} className="text-gray-600">
                  Edit
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
