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


