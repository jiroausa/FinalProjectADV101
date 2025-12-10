This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
"# FinalProjectADV101" 

globals.css	@tailwind base;
@tailwind components;
@tailwind utilities;


html, body, #__next { height: 100%; }
body { @apply text-gray-800; }


The @tailwind lines load Tailwind’s base styles, components, and utilities.


The html, body, #__next line makes the page fill the full screen height.


The body { @apply text-gray-800; } line sets the default text color using Tailwind.

layout.tsx


import './globals.css';


export const metadata = {
  title: 'Book Recipe Rating',
  description: 'CRUD app for recipes and ratings',
};


export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen">{children}</body>
    </html>
  );
}



It loads global styles, sets the site’s title and description, and provides the main page layout and background for all pages.



page.tsx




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
        <Link href="/recipes/new" className="bg-indigo-600 text-white px-4 py-2 rounded">Add Recipe</Link>
      </header>


      {recipes.length === 0 ? (
        <p>No recipes yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recipes.map((r: any) => (
            <div key={r.id} className="bg-white p-4 rounded shadow">
              <h2 className="text-xl font-semibold">{r.name}</h2>
              <p className="text-sm text-gray-500 mt-2">{r.ingredients?.slice(0, 80)}</p>
              <div className="mt-3 flex space-x-2">
                <Link href={`/recipes/${r.id}`} className="text-indigo-600">View</Link>
                <Link href={`/recipes/${r.id}/edit`} className="text-gray-600">Edit</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}




This code fetches recipes from the backend and displays them on the homepage. It shows a list of recipes with “View” and “Edit” links, and includes a button to add a new recipe.

lib/dib.js


import mysql from 'mysql2/promise';


let pool;


export async function getPool() {
  if (pool) return pool;
  pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
  });
  return pool;
}


export async function query(sql, params) {
  const p = await getPool();
  const [rows] = await p.execute(sql, params);
  return rows;
}


This code creates a reusable MySQL connection pool and provides a query function so the app can easily run SQL commands on the database.

tsconfig.json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": [
      "dom",
      "dom.iterable",
      "esnext"
    ],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": [
        "./*"
      ],
      "lib/*": [
        "./lib/*"
      ]
    }
  },
  "include": [
    "next-env.d.ts",
    "**/*.ts",
    "**/*.tsx",
    ".next/types/**/*.ts",
    ".next/dev/types/**/*.ts",
    "**/*.mts",
    "lib/db.js",
    "next.config.js"
  ],
  "exclude": [
    "node_modules"
  ]
}



This is the TypeScript configuration for a Next.js project. It controls how TypeScript checks and compiles your code, which files to include, and sets paths and settings so the project runs smoothly with Next.js.


app/api/ratings/route.ts

import { NextResponse } from 'next/server';
import { query } from 'lib/db';




export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const recipe_id = url.searchParams.get('recipe_id');
    if (!recipe_id) return NextResponse.json({ error: 'recipe_id required' }, { status: 400 });




    const ratings = await query('SELECT * FROM ratings WHERE recipe_id = ? ORDER BY created_at DESC', [recipe_id]);
    const [avg] = await query('SELECT AVG(rating) AS avg_rating FROM ratings WHERE recipe_id = ?', [recipe_id]);
    return NextResponse.json({ ratings, average: avg?.avg_rating ? Number(avg.avg_rating).toFixed(2) : null });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error fetching ratings' }, { status: 500 });
  }
}




export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { recipe_id, rating, comment } = body;
    const result = await query('INSERT INTO ratings (recipe_id, rating, comment) VALUES (?, ?, ?)', [
      recipe_id,
      rating,
      comment,
    ]);
    const [row] = await query('SELECT * FROM ratings WHERE id = ?', [result.insertId]);
    return NextResponse.json({ message: 'Rating added', rating: row }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error saving rating' }, { status: 500 });
  }
}









This API code handles ratings.
GET: retrieves ratings for a recipe and calculates the average rating


POST: saves a new rating to the database and returns it




app/api/recipes/route.ts

import { NextResponse } from 'next/server';
import { query } from 'lib/db.js';




export async function GET() {
  try {
    const recipes = await query('SELECT * FROM recipes ORDER BY created_at DESC');
    return NextResponse.json(recipes);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error fetching recipes' }, { status: 500 });
  }
}








export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, ingredients, instructions } = body;
    const result = await query(
      'INSERT INTO recipes (name, ingredients, instructions) VALUES (?, ?, ?)',
      [name, ingredients, instructions]
    );
    const [recipe] = await query('SELECT * FROM recipes WHERE id = ?', [result.insertId]);
    return NextResponse.json(recipe, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error creating recipe' }, { status: 500 });
  }
}











This code defines two API routes in a Next.js application for handling recipes:
GET: Fetches all recipes from the database, ordered by creation date, and returns them as JSON.


POST: Accepts a new recipe via JSON, inserts it into the database, and returns the created recipe as JSON with a 201 status.


If there's an error, both routes return a 500 status with an error message.


app/api/recipes/[id]/route.ts
import { NextResponse } from "next/server";
import { query } from "@/lib/db";


export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const rows = await query("SELECT * FROM recipes WHERE id = ?", [id]);


    if (!rows || rows.length === 0) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }


    return NextResponse.json(rows[0], { status: 200 });
  } catch (err) {
    console.error("GET ERROR:", err);
    return NextResponse.json(
      { error: "Error fetching recipe" },
      { status: 500 }
    );
  }
}


export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await req.json();
    const { name, description, ingredients, instructions, image_url } = body;


    const result: any = await query(
  "UPDATE recipes SET name=?, description=?, ingredients=?, instructions=?, image_url=? WHERE id=?",
  [name, description, ingredients, instructions, image_url, id]
    );


    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { error: "Recipe not found" },
        { status: 404 }
      );
    }


    const rows = await query(
  "SELECT id, name, description, ingredients, instructions, image_url FROM recipes WHERE id = ?",
  [id]
);




    return NextResponse.json(rows[0], { status: 200 });


  } catch (err) {
    console.error("PUT ERROR:", err);
    return NextResponse.json(
      { error: "Error updating recipe" },
      { status: 500 }
    );
  }
}




export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;


    const result: any = await query(
      "DELETE FROM recipes WHERE id = ?",
      [id]
    );


    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { error: "Recipe not found" },
        { status: 404 }
      );
    }


    return NextResponse.json(
      { message: "Deleted successfully" },
      { status: 200 }
    );


  } catch (err) {
    console.error("DELETE ERROR:", err);
    return NextResponse.json(
      { error: "Error deleting recipe" },
      { status: 500 }
    );
  }
}










This code defines API routes for a specific recipe by its ID:
GET: Retrieves a single recipe from the database and returns it as JSON.


DELETE: Removes the recipe with that ID from the database and returns a success message.


Both routes include basic error handling and proper status codes.

app/recipes/[id]/page.tsx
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





This React client component displays a single recipe’s details, lets the user view ratings, submit a new rating, and delete the recipe. It:
Loads the recipe and its ratings from the API using the recipe ID from the URL.


Shows recipe information, average rating, and all existing ratings.


Lets users add a new rating with a score and optional comment.


Recalculates the average rating after submitting.


Allows deleting the recipe and then redirects to the homepage.


Overall, it’s the recipe detail page with rating and delete functionality.


app/recipes/[id]/edit/page.tsx
'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';


export default function EditRecipe() {
  const params = useParams();
  const id = params.id;
  const router = useRouter();
  const [name, setName] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [instructions, setInstructions] = useState('');


  useEffect(() => {
    if (!id) return;
    fetch(`/api/recipes/${id}`).then(r => r.json()).then(data => {
      setName(data.name || '');
      setIngredients(data.ingredients || '');
      setInstructions(data.instructions || '');
    });
  }, [id]);


  async function handleSave(e: any) {
    e.preventDefault();
    await fetch(`/api/recipes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, ingredients, instructions }),
    });
    router.push(`/recipes/${id}`);
  }


  return (
    <main className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Edit Recipe</h1>
      <form onSubmit={handleSave} className="space-y-3 bg-white p-4 rounded shadow">
        <input value={name} onChange={e => setName(e.target.value)} className="w-full p-2 border rounded" />
        <textarea value={ingredients} onChange={e => setIngredients(e.target.value)} className="w-full p-2 border rounded" />
        <textarea value={instructions} onChange={e => setInstructions(e.target.value)} className="w-full p-2 border rounded" />
        <div>
          <button className="px-4 py-2 bg-indigo-600 text-white rounded">Save</button>
        </div>
      </form>
    </main>
  );
}





This component is the Edit Recipe page.
It loads an existing recipe’s data using its ID, fills the form with that data, allows the user to edit the name, description, image, ingredients, and instructions, and then sends a PUT request to update the recipe. After saving, it redirects back to the recipe’s detail page.

app/recipes/new/page.tsx
import { NextResponse } from 'next/server';
import { query } from 'lib/db.js';


export async function GET() {
  try {
    const recipes = await query('SELECT * FROM recipes ORDER BY created_at DESC');
    return NextResponse.json(recipes);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error fetching recipes' }, { status: 500 });
  }
}


export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, description, ingredients, instructions, image_url } = body;


    const result = await query(
      'INSERT INTO recipes (name, description, ingredients, instructions, image_url) VALUES (?, ?, ?, ?, ?)',
      [name, description, ingredients, instructions, image_url]
    );


    const [recipe] = await query('SELECT * FROM recipes WHERE id = ?', [result.insertId]);


    return NextResponse.json(recipe, { status: 201 });


  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error creating recipe' }, { status: 500 });
  }
}





This component is the New Recipe page.
It provides a form for users to enter a recipe’s name, image, description, ingredients, and instructions. When submitted, it sends a POST request to create the recipe, shows a loading state, and then redirects the user back to the homepage.






